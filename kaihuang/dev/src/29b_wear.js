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

  /* —— 配色跟背包里的图标一套（抄自 33_icon.js 的 MAT / BLADE，那套图标玩家点过头；那边改了这里要跟着改，figcheck 会对）——
     MAT：[主色, 亮面, 暗面, 边饰]；第 0 套白装，1–5 五个档次，6–8 给更高的档次轮着用。 */
  const IMAT = {
    cloth: [['#9a8c74', '#b4a68c', '#746852', '#5e5444'], ['#b09a72', '#c8b48c', '#8a7654', '#6e5c40'], ['#d8ceb4', '#ece4cc', '#aca088', '#7a8ca0'], ['#5f84b8', '#80a2d0', '#43628e', '#e8dcb8'], ['#a83a48', '#c85c64', '#7a2632', '#f0c860'], ['#3c3f8c', '#5a5eb0', '#282a66', '#b4ecff'], ['#3f8a6e', '#5cac8c', '#2a6450', '#f0d880'], ['#7a4aa8', '#9a6cc8', '#56307e', '#f2c452'], ['#c8ccd8', '#e8ecf4', '#989eb0', '#6fa8f0'], ['#b8d4e4', '#dceaf2', '#7e9cb4', '#f4f8ff'], ['#2a2c3e', '#44485e', '#16182a', '#c8d0e0'], ['#eef0f2', '#ffffff', '#c4c8cc', '#6fa8e0'], ['#3e4a6e', '#5a6890', '#262e4a', '#8ef0d8'], ['#1e3a6a', '#30548e', '#12244a', '#f4e8b0'], ['#5a7a5e', '#7a9a7a', '#3e5642', '#d8a850'], ['#9a4a2a', '#b8664a', '#6e3018', '#f0c870'], ['#26221e', '#3e3830', '#141210', '#f2c452'], ['#5a8a9a', '#7eaab8', '#3e6270', '#f4ecd8'], ['#b0281e', '#d04a3a', '#7a1812', '#ffd870']],
    leather: [['#84664a', '#9c7e60', '#624a34', '#4e3a28'], ['#c09a6a', '#d8b486', '#96744a', '#7a5a38'], ['#9a6a3a', '#b88850', '#744c26', '#3e2c1c'], ['#a04e30', '#c06c48', '#78361e', '#e8c88a'], ['#7c7a78', '#a09e9a', '#565452', '#e8e0d0'], ['#3e3550', '#5c5270', '#28223a', '#b08cf0'], ['#4a6a48', '#688a62', '#324c32', '#e8c070'], ['#5a2c28', '#7c4640', '#3c1a18', '#f09050'], ['#b8c4c8', '#dce6ea', '#8a989e', '#5a9ee0'], ['#d8d0c4', '#ece6dc', '#a89e8e', '#8a6a4a'], ['#2e2a26', '#4a443e', '#1a1714', '#d8a84a'], ['#7aa8b8', '#a0c8d4', '#527a8a', '#e8f4f8'], ['#3a3048', '#56486a', '#221c2e', '#7ae0c8'], ['#24406a', '#38608e', '#162a48', '#f0e0a0'], ['#6a5a3a', '#8a7a56', '#4a3e26', '#c8a050'], ['#8a3a22', '#a85a3e', '#5e2414', '#e8c080'], ['#2a2420', '#443a32', '#16120e', '#e8b840'], ['#4a6a6e', '#6a8a8e', '#324a4e', '#e8dcc0'], ['#9a2a1e', '#bc4a3a', '#6a1810', '#f8d070']],
    plate: [['#858b92', '#a0a6ac', '#62686e', '#4c5258'], ['#7e7a78', '#9a9692', '#5c5856', '#4a4644'], ['#5e646e', '#7a828e', '#424852', '#9aa4b0'], ['#9aa8b6', '#bccad6', '#70808e', '#56646e'], ['#c0ccd8', '#e4ecf4', '#8c9aac', '#e0b860'], ['#8ea6d8', '#bcd0f4', '#5e78b0', '#b4ecff'], ['#b89858', '#dcc080', '#8a6c34', '#fff0c0'], ['#3c3a48', '#5a5868', '#26242e', '#e05a4a'], ['#7ab0a0', '#a4d4c4', '#4e8474', '#f2c452'], ['#a8b8c8', '#ccd8e4', '#7a8a9c', '#e8f2ff'], ['#3a4048', '#566070', '#22262c', '#d8b860'], ['#c4e4f0', '#e4f6fc', '#8cb8cc', '#5aa8e0'], ['#4a4660', '#686284', '#2e2a40', '#7ae8d0'], ['#3c5a8c', '#5a7cb4', '#243c64', '#f4f0c0'], ['#8a7a4a', '#b0a070', '#5e5230', '#5a8a6e'], ['#7a5a4a', '#9a7a6a', '#54382c', '#d8452e'], ['#3a3632', '#58524a', '#221e1a', '#f2c452'], ['#7a9aa0', '#a0bcc0', '#52707a', '#f4f0e0'], ['#c8a040', '#e8c870', '#8a6a20', '#c8281e']],
  };
  const IBLADE = [['#a8aeb4', '#7c848c'], ['#e4eaf0', '#98a6b6'], ['#f2f8ff', '#a8c0e0'], ['#bcd0f4', '#6e88c0'], ['#e8d8a8', '#b09858'], ['#5a5868', '#3a3846'], ['#a4d4c4', '#5e9484'], ['#d4e4f0', '#8aa4bc'], ['#3e4c60', '#222a38'], ['#f4f8fc', '#b8c8d8'], ['#9a7ad8', '#5a4290'], ['#b4d8ff', '#5a88d0'], ['#c8a868', '#8a6a30'], ['#e8d8c8', '#a87a6a'], ['#4a4440', '#24201c'], ['#bfe0e0', '#6a9aa0'], ['#ffd870', '#c88a20']];
  const IWOOD = { sword: ['#6a4424', '#3e2c1c', '#5a2a2a', '#2a3a5a', '#4a3a7a'], dagger: ['#4a3226', '#6a2a22', '#2a2a32', '#3e2c1c', '#3a2a5a'], bow: ['#9a6a3c', '#7a4a26', '#a05a2c', '#5e4a3a', '#4a5a9a'], staff: ['#9a6a3c', '#7a5230', '#6a5a4a', '#4a3a6a', '#3a4a8a'], mace: ['#9a6a3c', '#9a6a3c', '#9a6a3c', '#9a6a3c', '#3a4a7a'] };
  /* 图标那边怎么挑的，这里一样挑（33_icon.js 的 gen）：pi 第几套配色，Lv 讲究到几档，alt 换一种形状，sh 武器的样子，bi 刃的配色 */
  function iconOf(it) {
    const h = hash(it.id), old = it.q <= 0, byT = !old && (it.tier !== undefined || it.q === 1), t = old ? -1 : it.tier !== undefined ? it.tier : Math.max(0, Math.round((it.il || 2) / 2) - 1), known = byT && t < 5, hi = byT ? (t - 5) % 3 : 0;
    const pm = (v, n) => ((v % n) + n) % n;      // h >> 3 可能是负数（图标那边有几件蓝武器因此取不到刃的配色，见汇报），这里取正的余数
    return { h, old, t, known, Lv: old ? 0 : byT ? Math.min(5, 1 + t) : 3 + pm(h >> 5, 3), alt: old ? 0 : byT ? t % 2 : pm(h >> 3, 2), pi: old ? 0 : known ? t + 1 : byT ? (t >= 15 ? 14 + (t - 15) % 5 : t >= 10 ? 9 + (t - 10) % 5 : 6 + hi) : 1 + h % 8, sh: old ? 0 : byT ? t % 5 : h % 5, bi: old ? 0 : known ? [1, 1, 1, 2, 3][t] : byT ? (t >= 15 ? 12 + (t - 15) % 5 : t >= 10 ? 7 + (t - 10) % 5 : 4 + hi) : 1 + pm(h >> 3, 6) };      /* 十档起一档一套新配色（卯，2026-12-15） */
  }
  /* 首领 / 精英的味道：没单独设计的蓝装，底子走通用画法，再按出处添这只妖物的东西（羽毛、火、水、角） */
  const THEME = { bifang: { a: '#2f9a8e', b: '#e0452e', g: '255,140,60' }, qinpi: { a: '#2a2630', b: '#e8b83a', g: '255,210,90' }, jiuying: { a: '#3f8ad8', b: '#e8552e', g: '120,200,255' }, baisuo: { a: '#f2ecdc', b: '#b8a888', g: '255,244,220' } }, TH_PRE = { b_m9_: 'baisuo' };
  /* —— 单独设计：按装备 id 查。加一件新的：这里加一行，UNQ 里加一个同名画法 —— */
  const WEAR_U = {
    /* 精英任务的蓝武器（灰鬃是头老狼）。配色 pal = [c1, c2, c3, c4]，每件怎么用看它的画法 */
    b_q5_staff: { u: 'wolfstaff', pal: ['#f2e8d2', '#6a5a4a', RED, '#9a9aa0'] }, b_q5_bow: { u: 'sinewbow', pal: ['#a05a2c', '#f0dcae', RED, '#9a9aa0'] }, b_q5_dagger: { u: 'fang', pal: ['#f6eedc', '#4a3226', '#8a2a20', '#9a9aa0'] },
    b_q5_sword: { u: 'riftsword', pal: ['#e4eaf0', '#4a3226', '#8a96a4', '#9a9aa0'] }, b_q5_mace: { u: 'wolfmace', pal: ['#9a9aa0', '#6e6e74', '#ffd060', '#9a9aa0'] },
    /* 星陨遗迹 · 朱厌（白头红脚的凶猿） */
    d1_hands: { u: 'scav', pal: ['#8a7a5c', '#665a42', '#6a5c48', '#e8e0cc'] }, d1_feet: { u: 'earth', pal: ['#7a5236', '#4a3a2a', '#c8a070', '#7a6248'] }, d1_legs: { u: 'zhuyan', pal: ['#4a342c', '#30201a', '#efe6d3', '#b3392b'] },
    d1_feet2: { u: 'nest', pal: ['#b8a888', '#8e8064', '#efe6d3', '#b3392b'] }, d1_hands2: { u: 'ape', pal: ['#4a342c', '#30201a', '#f2e8d2', '#efe6d3'] }, d1_feet3: { u: 'irontoe', pal: ['#8c949e', '#646c76', '#3c424c', '#b3392b'] },
    /* 星陨遗迹 · 诸怀（四只角的凶牛，身上一道道红纹）；这一关满地晶尘 */
    d2_legs: { u: 'dust', pal: ['#566ab0', '#3c4c88', '#b4ecff', '#7a8cd0'] }, d2_chest: { u: 'zhuhuai', pal: ['#4a2c26', '#301a16', '#f2e8d2', '#2a1c18'] }, d2_hands: { u: 'fourhorn', pal: ['#9aa8b6', '#70808e', '#f2e8d2', '#e0b860'] },
    d2_chest2: { u: 'dust', pal: ['#566ab0', '#3c4c88', '#b4ecff', '#3c4c88'] }, d2_legs2: { u: 'mane', pal: ['#5e4636', '#3e2c20', '#b3392b', '#2a1c18'] }, d2_chest3: { u: 'shell', pal: ['#7a86b8', '#525c8c', '#b4ecff', '#39466a'] },
    /* 星陨遗迹 · 碎星巨像 */
    d3_staff: { u: 'starstaff', pal: ['#3a4a8a', '#6a80c8', '#b4ecff', GOLD] }, d3_bow: { u: 'starbow', pal: ['#a05a2c', '#4e3a28', '#b4ecff', GOLD] }, d3_dagger: { u: 'stardagger', pal: ['#d6f6ff', '#3a2a5a', '#7ab0f0', GOLD] },
    d3_sword: { u: 'golemblade', pal: ['#63616f', '#413f4c', '#b4ecff', GOLD] }, d3_mace: { u: 'sealmace', pal: ['#c0ccd8', '#8c9aac', GOLD, '#b3392b'] },
    d3_head: { u: 'starhood', pal: ['#3c3f8c', '#282a66', '#f0d070', '#5aa8f6'] }, d3_head2: { u: 'gazer', pal: ['#6a4a34', '#3a2a1e', GOLD, '#9fe0ff'] }, d3_head3: { u: 'golem', pal: ['#63616f', '#413f4c', '#b4ecff', '#8c8a98'] },
    /* 青岚泽 · 白蓑（一身白长毛的独角兽，任务给一把它的角做的兵器） */
    b_m9_staff: { u: 'hornstaff', th: 'baisuo' }, b_m9_bow: { u: 'hornbow', th: 'baisuo' }, b_m9_dagger: { u: 'twinhorn', th: 'baisuo' }, b_m9_sword: { u: 'hornblade', th: 'baisuo' }, b_m9_mace: { u: 'hornmace', th: 'baisuo' },
    /* 凶水泽 · 九婴（九个头，一半吐水一半吐火） */
    e3_staff: { u: 'hydrastaff', th: 'jiuying' }, e3_bow: { u: 'floodbow', th: 'jiuying' }, e3_dagger: { u: 'twindagger', th: 'jiuying' }, e3_sword: { u: 'ninesword', th: 'jiuying' }, e3_mace: { u: 'floodmace', th: 'jiuying' },
    e3_head: { u: 'cryhood', th: 'jiuying' }, e3_head2: { u: 'marshcap', th: 'jiuying' }, e3_head3: { u: 'ninehelm', th: 'jiuying' },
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
    const I = idiom(cls, fac), U = it.look || WEAR_U[id] || null, v = hash(id), slot = it.slot, IK = iconOf(it);
    /* 精致程度：白装 0；绿装 1–5（五档以上都是 5，靠配色和 alt 分开）；蓝装 6，紫装 7 */
    const e = U && U.e !== undefined ? U.e : it.q <= 0 ? 0 : it.q === 1 ? Math.min(5, 1 + IK.t) : it.q === 2 ? 6 : 7;
    const M = slot === 'weapon' ? null : IMAT[IMAT[it.at] ? it.at : MAT[I.O.body] || 'plate'][IK.pi], acc = palAt(I, e).c4;
    let p = slot === 'weapon' ? { c1: IBLADE[IK.bi][0], c2: IBLADE[IK.bi][1], c3: IK.Lv >= 4 || it.q >= 2 ? '#f2c452' : IK.Lv >= 2 ? '#8a96a4' : '#6a6258', c4: acc } : { c1: M[0], c2: M[2], c3: M[3], c4: acc };
    { const hr = it.q === 1 ? (IK.t >= 8 && IK.t < 10 ? 24 : IK.t >= 20 ? 36 * Math.floor((IK.t - 15) / 5) : 0) : 0; if (M && hr) { p.c1 = hueRot(p.c1, hr); p.c2 = hueRot(p.c2, hr) } }      /* 八、九档偏一点色相（戊）；二十档以后五档一轮、再转一点（卯） */      // 八档以上的绿装，图标跟五、六档是同一套配色（三套轮着用）；身上把色相偏一点，免得两档穿起来一个样
    if (U && U.pal) p = { c1: U.pal[0], c2: U.pal[1], c3: U.pal[2], c4: U.pal[3] || p.c4 };
    const thk = (U && U.th && THEME[U.th] ? U.th : null) || (it.from && THEME[it.from] ? it.from : null) || Object.keys(TH_PRE).reduce((a, k) => a || (id.indexOf(k) === 0 ? TH_PRE[k] : null), null);
    const s = { id, slot, e, hi: e >= 5 ? 2 : e >= 3 ? 1 : 0, v, u: U && U.u || null, q: it.q, c1: p.c1, c2: p.c2, c3: p.c3, c4: p.c4, acc, E: I.E, fl: I.fl, fx: U && U.fx || null, mat: it.at || null, alt: IK.alt, th: thk ? THEME[thk] : null, thk };
    if (slot === 'weapon') { const wk = IWOOD[it.wt] ? it.wt : 'sword'; s.se = IK.old ? 0 : IK.sh + 1; s.wd = IK.old ? '#7a6248' : IWOOD[wk][IK.sh]; s.bi = IK.bi; s.rich = it.q >= 2 || IK.t > 4 }
    if (slot === 'weapon') { const wt = it.wt, own = typeof CLS !== 'undefined' && CLS[cls] && CLS[cls].wt === wt, k0 = I.O.wp === 'yue' ? 'gua' : I.O.wp; s.k = own || !WKIND[wt] ? k0 : WKIND[wt][I.E]; s.off = own || !WKIND[wt] ? I.O.off || null : (WOFF[wt] || [])[I.E] || null }
    else if (slot === 'head') { s.k = I.O.helm; headMeta(s) }
    else { const own = !it.at || MAT[I.O.body] === it.at; s.k = own ? I.O.body : BODY[it.at][I.E]; s.mat = it.at || MAT[I.O.body] }
    s.c1f = dk(s.c1, .8);
    if (slot === 'hands' || slot === 'feet') { s.ca = s.c1; s.caf = s.c1f }
    if (slot === 'legs') { s.pants = s.k === 'lamellar' ? '#2a2420' : s.k === 'plate' ? s.c2 : s.k === 'robe' || s.k === 'hanfu' ? dk(s.c1, .6) : s.u ? s.c1 : dk(s.c1, .86); s.pantsF = dk(s.pants, .8) }
    s.dk = U && U.dk || (it.q === 1 && IK.t >= 15 ? 'gz' : it.q === 1 && IK.t >= 10 ? 'gh' : null); s.gt = IK.t;      /* 装饰（卯）：蓝装按 id 叠一层自己的东西，十档以上的绿装叠一层按档次的（DECO） */
    if (U && U.x) Object.assign(s, typeof U.x === 'function' ? U.x(s) : U.x);      /* 团本紫装（卯）：单独设计自己定披风、披风色等 */
    return SC[key] = s;
  }
  /* 头上这件盖不盖头发（cover，跟原来 O.helm 的几种叫法一致）、头顶要留多高（top，按头的半径算） */
  function headMeta(s) {
    const e = s.e, k = s.k, u = s.u;
    if (u && UHM[u]) { s.cover = UHM[u][0]; s.top = UHM[u][1]; return }      /* 团本紫装（卯）：盖不盖头发、头顶留多高 */
    if (u) { s.cover = u === 'starhood' || u === 'cryhood' ? 'hood' : 'helm'; s.top = u === 'golem' ? 2.2 : u === 'ninehelm' || u === 'cryhood' ? 2.3 : u === 'marshcap' ? 2 : u === 'starhood' ? 1.75 : 1.6; return }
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
      cape: ch.cape !== undefined ? ch.cape : CAPE_E[I.key] === undefined || !g.chest ? 0 : ch.e < CAPE_E[I.key] ? 0 : ch.e <= 1 ? 1 : ch.e <= 3 ? 2 : 3, capeCol: ch.acc || ch.c4,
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
    if ((lv || 1) >= 8 || hint > 1) { const blues = Object.keys(ITEM).filter(id => { const it = ITEM[id]; return it.q === 2 && VIS[it.slot] && !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt) && it.il <= (lv || 1) + 4 && it.il >= (lv || 1) - 2 }).sort(); const n = blues.length ? ((lv || 1) >= 10 || hint > 1 ? 2 : 1) : 0; for (let i = 0; i < n; i++) { const id = blues[(h >>> (8 + i * 5)) % blues.length]; eq[ITEM[id].slot] = id } }
    return eq;
  }
  /* 一整套：q = 0 白装；1 绿装第 t 档；2 蓝装——装等不超过 t 的里头每个部位挑最好的，没有蓝的部位穿差不多装等的绿装（样板、建角色页的预览用） */
  function setEq(cls, q, t) {
    if (typeof ITEM === 'undefined' || !CLS[cls]) return {}; const C = CLS[cls], eq = {};
    for (const s in VIS) eq[s] = q <= 0 ? (s === 'weapon' ? 'w_' + C.wt : ITEM['w_' + C.at + '_' + s] ? 'w_' + C.at + '_' + s : null) : (s === 'weapon' ? 'g_' + C.wt + '_' + t : 'g_' + C.at + '_' + s + '_' + t);
    if (q >= 2) { const cap = t || 999, gt = cl(Math.round(Math.min(cap, 24) / 2) - 2, 0, 9); for (const s in VIS) { let k = gt; const gid = n => s === 'weapon' ? 'g_' + C.wt + '_' + n : 'g_' + C.at + '_' + s + '_' + n; while (k > 0 && !ITEM[gid(k)]) k--; eq[s] = ITEM[gid(k)] ? gid(k) : null } for (const id of Object.keys(ITEM).sort()) { const it = ITEM[id]; if (it.q === 2 && it.il <= cap && VIS[it.slot] && !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt) && (!ITEM[eq[it.slot]] || ITEM[eq[it.slot]].q < 2 || it.il > ITEM[eq[it.slot]].il)) eq[it.slot] = id } }
    return eq;
  }
  /* ================= 身后：披风、飘带、箭袋 ================= */
  function back(K) {
    const { G, t, mv, flut, sw, hw, hipY, shY, leg } = K, ch = G.chest, cp = G.cape;
    if (cp && UCAPE[ch.u]) UCAPE[ch.u](ch, K, cp);      /* 团本紫装（卯）：自己的披风 */
    else if (cp) {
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
    if (UBACK[ch.u]) UBACK[ch.u](ch, K);      /* 团本紫装（卯）：远侧肩上的、身后的 */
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
  function cuffBand(A, k, w, col, lw) { const [x, y] = along(A, k), dx = A[4] - A[2], dy = A[5] - A[3], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round' }
  function arm(K, A, far) {
    const { G, lim, flut, t } = K, ch = G.chest, body = G.body, e = ch.e, col = G.sleeve;
    limb(A, (far ? 4.3 : 4.6) * lim, far ? sh(col, .8) : col);
    if (body === 'robe' || body === 'hanfu') sleeveCuff(A, lim, body, far ? sh(ch.c1, .78) : ch.c1, e <= 1 ? sh(ch.c1, .7) : ch.c3, flut, t);
    else if (body === 'plate' && e >= 2) { ell(A[2], A[3], 2.5 * lim, 2.5 * lim, far ? ch.c1f : ch.c1, 1); if (e >= 4) ell(A[2], A[3], .9, .9, ch.c3, 0) }
    else if ((body === 'leather' || body === 'duanda') && e >= 3 && !G.hands) { cuffBand(A, .45, 2.4 * lim, ch.c3, 1.2); cuffBand(A, .7, 2.4 * lim, ch.c3, 1.2) }
    else if (body === 'lamellar' && e >= 4) cuffBand(A, .12, 2.5 * lim, ch.c3, 1.2);
    if (UARM[ch.u]) UARM[ch.u](ch, K, A, far);      /* 团本紫装（卯）：袖口、护臂 */
    deco(ch, 'arm', ch, K, A, far);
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
    if (!only && hs.th && !hs.u) { const dx = A[2] - hx, dy = A[3] - hy, l = Math.hypot(dx, dy) || 1, ang = Math.atan2(dx, -dy), T_ = hs.th; if (m === 'plate') { for (const k of [-1, 0, 1]) { const ux = -dx / l, uy = -dy / l, nx = -uy, ny = ux, bx = hx + ux * 1.6 * lim + nx * k * 1.9, by = hy + uy * 1.6 * lim + ny * k * 1.9; poly([bx - nx, by - ny, bx + ux * 5 + nx * k * .9 + nx * 1.2, by + uy * 5 + ny * k * .9 + ny * 1.2, bx + nx, by + ny], T_.a, .8) } cuffBand(A, k0 + .06, 3 * lim, T_.b, 1.4) } else { feather(q[0], q[1], ang - .5, 7.5, 1.7, T_.a, T_.b); feather(q[0], q[1], ang + .35, 6.5, 1.6, hs.thk === 'qinpi' ? T_.b : T_.a, hs.thk === 'qinpi' ? null : T_.b) } }
    if (hs.u === 'scav') { ell(hx, hy, r, r, far ? sh(B.skin, .82) : B.skin, 1.1); c.strokeStyle = ca; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx - r * .7, hy - r * .5); c.lineTo(hx + r * .5, hy + r * .7); c.stroke(); return }
    ell(hx, hy, r + (m === 'plate' ? .3 : 0), r + (m === 'plate' ? .3 : 0), m === 'plate' ? (far ? sh(hs.c1, .66) : sh(hs.c1, .84)) : ca, 1.1);
    if (m === 'plate') { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(hx - r * .25, hy - r * .3, r * .32, 0, TAU); c.fill() }
    if (e >= 5 && !far && !hs.u) { ell(hx, hy, 1, 1, m === 'plate' ? '#7fd0ff' : hs.c3, .5) }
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
    limb(P, 4.5 * lim, far ? lg.pantsF : lg.pants);
    if (!long) {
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
    if (UBOOT[ft.u]) { UBOOT[ft.u](ft, K, P, far, { toe, shaft, ring, sole }); return }      /* 团本紫装（卯） */
    if (ft.th && !ft.u && ft.thk === 'bifang') { const ax = fx - 2.6 * L, ay = fy - 2.4, w = Math.sin(K.t * 7 + fx) * .7; for (const [dx, h, col] of [[-1.6, 6.6, ft.th.b], [-.4, 4.4, '#ffb040']]) { c.beginPath(); c.moveTo(ax + dx + 1.8, ay + 1.6); c.quadraticCurveTo(ax + dx - 2.6, ay - h * .4, ax + dx - .6 + w, ay - h); c.quadraticCurveTo(ax + dx + .2, ay - h * .4, ax + dx + 2.4, ay - h * .3); c.closePath(); fs(col, col === ft.th.b ? .9 : 0) } if (!far) glow(ax - 1, ay - 2, 6, 'rgba(255,140,60,.8)', .45) }
    else if (ft.th && !ft.u && ft.thk === 'qinpi') { const x = lerp(kx, fx, .6), y = lerp(ky, fy, .6); feather(x - 2 * L, y, PI + .9, 6, 1.5, ft.th.a, ft.th.b) }
    if (ft.u === 'earth') { /* 踏土皮靴：厚底、翻毛口，靴面沾着土 */ shaft(.42, .8, 5, ca); toe(ca, .5); c.beginPath(); c.moveTo(fx - 3 * L, fy - 1.3); c.lineTo(fx + 6.6 * L, fy - 1.3); c.lineTo(fx + 6.6 * L, fy + .6); c.lineTo(fx - 3 * L, fy + .6); c.closePath(); fs(far ? sh(ft.c2, .8) : ft.c2, 1); shaft(.42, .54, 5.5, far ? sh(c3, .8) : c3); for (const [dx, dy] of [[-1.4, -.2], [2.2, 0], [5.2, -.3], [3.6, -2.6]]) ell(fx + dx * L, fy + dy, 1.3, .8, ft.c4, 0); return }
    if (ft.u === 'nest') { /* 猿巢布鞋：草编的鞋面，脚腕一撮红毛 */ toe(ca, 0, E); c.save(); toe(null, 0, E); c.clip(); c.strokeStyle = sh(ft.c2, 1); c.lineWidth = .7; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(fx - 3 * L + i * 2.2, fy); c.lineTo(fx - 1 * L + i * 2.2, fy - 4); c.moveTo(fx - 1 * L + i * 2.2, fy); c.lineTo(fx - 3 * L + i * 2.2, fy - 4); c.stroke() } c.restore(); const x = lerp(kx, fx, .8), y = lerp(ky, fy, .8) - 1.4; fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 2.6, far ? sh(c3, .8) : c3, 0, 1, .9); fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 1.8, far ? sh(c3, .8) : c3, 0, -1, .9); return }
    if (ft.u === 'irontoe') { /* 铁头战靴：一个大圆铁头，两颗铆钉 */ shaft(0, .75, 4.9, ca); ring(.12, 2.5, ft.c4, 1.3); toe(ca, 0); ell(fx + 3.9 * L, fy - 2.4, 3.5 * L, 2.8, far ? sh(c3, .8) : c3, 1.2); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(fx + 3.2 * L, fy - 3.7, 1.3 * L, .6, -.2, 0, TAU); c.fill(); for (const [dx, dy] of [[2.4, -2.6], [4.4, -1.4], [2.8, -.9]]) ell(fx + dx * L, fy + dy, .6, .6, '#f4f8fc', 0); return }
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
    deco(ft, 'boot', ft, K, P, far, { toe, shaft, ring, sole });      /* 装饰（卯） */
  }

  /* ================= 躯干、下摆 ================= */
  function torso(K) {
    const { G, hipY, shY, sw, hw } = K, ch = G.chest, body = G.body, wy = hipY - 1, long = body === 'robe' || body === 'hanfu';
    const shape = () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1.5); c.quadraticCurveTo(-sw * .2, shY - 1.2, sw * .66, shY + 1.2); c.quadraticCurveTo(sw * .82, (shY + wy) / 2, hw * .82, wy); c.lineTo(-hw * .86, wy); c.quadraticCurveTo(-sw * .96, (shY + wy) / 2, -sw * .82, shY + 1.5); c.closePath() };
    if (long) skirt(K, wy);
    shape(); fs(ch.c1, 1.3); c.save(); shape(); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-sw * 1.2, shY - 2, sw * .75, 60);
    fr(0, shY, sw, wy - shY); (CHEST[body] || CHEST.tunic)(ch, K, wy); if (ch.u && UCH[ch.u]) UCH[ch.u](ch, K, wy, 0); deco(ch, 'chest', ch, K, wy, 0);
    c.restore(); shape(); fs(null, 1.3);
    belt(K, wy); if (!long) flaps(K, wy); over(K, wy); if (ch.u && UCH[ch.u]) UCH[ch.u](ch, K, wy, 1); fr(0, shY, sw, wy - shY); deco(ch, 'chest', ch, K, wy, 1);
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
    if (USKIRT[ch.u]) USKIRT[ch.u](ch, K, hem, sway, fl, hemY, wy);      /* 团本紫装（卯）：袍子下摆的纹 */
    deco(ch, 'skirt', ch, K, hem, sway, fl, hemY, wy);
    /* 前襟里的下裳 */
    if (lg && lg !== PLAIN.legs) {
      const le = lg.e, x0 = -hw * .28, x1 = hw * .64, b0 = -hw * .56 + sway * .8, b1 = hw * 1.14 + sway + fl * .6, pan = () => { c.beginPath(); c.moveTo(x0, wy - 2); c.lineTo(x1, wy - 2); c.lineTo(b1, 4); c.lineTo(b0, 4); c.closePath() };
      pan(); c.fillStyle = lg.c1; c.fill(); c.save(); pan(); c.clip();
      const px = (u, v) => lerp(lerp(x0, x1, u), lerp(b0, b1, u), v), py = v => lerp(wy, hemY + 1, v);
      if (UPAN[lg.u]) UPAN[lg.u](lg, K, px, py, wy, hemY);      /* 团本紫装（卯） */
      else if (lg.u === 'dust') dustSpark(K, b0, b1, wy + 2, hemY, 0, 8, 1);
      else if (lg.th) { legTheme(K, lg, lerp(x0, b0, .1), lerp(x1, b1, .1), wy + 1, hemY - 3) }
      else {
        if (le <= 0) { poly([px(.2, .5), py(.5), px(.62, .48), py(.48), px(.64, .72), py(.72), px(.2, .74), py(.74)], lt(lg.c1, .14), .7) }
        if (le >= 4) { c.strokeStyle = le >= 5 ? 'rgba(255,230,150,.4)' : 'rgba(255,236,190,.26)'; c.lineWidth = .7; for (let i = -3; i < 7; i++) { c.beginPath(); c.moveTo(px(i * .22, 0), py(0)); c.lineTo(px(i * .22 + .5, 1), py(1)); c.moveTo(px(i * .22 + .5, 0), py(0)); c.lineTo(px(i * .22, 1), py(1)); c.stroke() } }
        if (le >= 3) lineC(px(.5, .06), py(.06), px(.5, .86), py(.86), lg.c3, le >= 5 ? 1.6 : 1.1);
        if (le >= 5) { if (E) for (const v of [.3, .6]) { c.strokeStyle = GOLD; c.lineWidth = .8; c.beginPath(); c.arc(px(.5, v), py(v), 1.7, 0, PI * 1.5); c.stroke() } else for (const [u, v] of [[.22, .34], [.78, .52], [.3, .74]]) spark(px(u, v), py(v), 1.6, '#f0d070') }
      }
      deco(lg, 'pan', lg, K, px, py, wy, hemY);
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
    if (UFLAP[lg.u]) { UFLAP[lg.u](lg, K, wy); return }      /* 团本紫装（卯） */
    if (lg.u === 'mane') { /* 鬃毛皮裤：腰下三层鬃毛 */ for (let j = 1; j >= 0; j--) fur(-hw * 1.02, wy + .6 + j * 2.8, hw * 1.02, wy + .6 + j * 2.8, 6, 3.8, j ? dk(lg.c4, 1.5) : lg.c4, 0, 1, 1); return }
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
    const { G, lim, t } = K, ch = G.chest, body = G.body, e = ch.e, c1 = ch.c1, c3 = ch.c3, px = SH[0] - 2.2, py = SH[1] + 1.6;
    const cap = (rx, ry, col, rim) => { ell(px, py, rx * lim, ry * lim, col, 1.2); if (rim) { c.beginPath(); c.ellipse(px, py, rx * lim - 1.1, ry * lim - 1.1, 0, PI, TAU); c.strokeStyle = rim; c.lineWidth = 1; c.stroke() } };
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
  /* ================= 头上戴的 =================
     框：原点是头的中心，一格 = 头的半径。眉在 -.25，头顶 -1.1，下巴 1。 */
  function feather(x, y, ang, l, w, col, tip) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-w, -l * .55, 0, -l); c.quadraticCurveTo(w, -l * .5, 0, 0); c.closePath(); fs(col, 1); if (tip) { c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(-w * .62, -l * .8, 0, -l * .64); c.quadraticCurveTo(w * .62, -l * .78, 0, -l); c.fillStyle = tip; c.fill() } c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -l * .92); c.stroke(); c.restore() }
  const DOME = 'M-1.04 .34C-1.2 -1.36 1.16 -1.36 1.04 -.16L.52 -.44 .4 -.12 .26 -.46 -.56 -.4 -.5 .5Z', DOMERIM = 'M-.56 -.4L.26 -.46 .4 -.12 .52 -.44 1.04 -.16';
  const HOOD = 'M-1.12 .9C-1.4 -1.5 1.3 -1.5 1.08 -.1Q.5 -.78 -.26 -.5Q-.62 .1 -.5 .96Z', HOODRIM = 'M1.08 -.1Q.5 -.78 -.26 -.5Q-.62 .1 -.5 .96';
  const CAP = 'M-1.05 -.1C-1.2 -1.34 1.14 -1.36 1.05 -.24Q.3 -.62 -.3 -.5Q-.7 -.4 -1.05 -.1Z';
  const ZHOU = 'M-1.08 .5C-1.2 -1.3 1.16 -1.34 1.06 -.26L-.5 -.42 -.52 .62Z';
  const fringe = B => { P('M-.26 -.5L-.1 -.2 .2 -.56 .5 -.34 .7 -.66Z'); c.fillStyle = B.hair; c.fill() };
  function head(s, B, hx, hy, r, t) { fr(hx, hy, r); (s.u && UHEAD[s.u] || HEADP[s.k] || HEADP.band)(s, t, B, r); deco(s, 'head', s, t, B, r) }
  const HEADP = {
    /* 西陆战士：铁盔。铁片拼的 → 带护鼻 → 加护颊短缨 → 长缨镶金 → 星钢带角 */
    helm(s, t) {
      const e = s.e, c1 = s.c1, c3 = s.c3;
      if (e >= 3) sway(-.1, -1.1, Math.sin(t * 2.6) * .05, () => S(e >= 5 ? 'M-.1 -1.12C-.3 -2.5 -1.7 -2.25 -1.62 -.3C-1.1 -1.2 -.7 -1.3 .16 -1.1Z' : e === 4 ? 'M-.1 -1.12C-.3 -1.95 -1.5 -1.75 -1.5 -.5C-1.1 -1.2 -.7 -1.3 .16 -1.1Z' : 'M.2 -1.08C.05 -1.62 -1 -1.56 -1.24 -.74C-.9 -1.14 -.5 -1.2 .2 -1.04Z', s.c4, 1.2));
      if (e >= 5 && s.alt) S('M-.3 -1C-.7 -1.8 -1.3 -2.2 -2 -2.3C-1.8 -1.8 -1.6 -1.2 -1 -.7Z', '#f4ecd8', 1.1);
      S(DOME, c1, 1.3);
      inside(DOME, () => { dark(-1.3, -1.4, .62, 2.2, .18); if (e <= 1) { T('M-.5 -1.1L-.3 -.42M.25 -1.2L.3 -.46', 'rgba(0,0,0,.4)', .9); for (const [x, y] of [[-.42, -.62], [-.1, -.58], [.2, -.62], [.7, -.5]]) dot(x, y, .6, 'rgba(0,0,0,.55)', 0) } });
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
      if (e >= 5) S(s.alt ? 'M.02 -.74L.2 -1.3 .4 -.8 .6 -1.3 .8 -.62Z' : 'M.02 -.74L.14 -1.12 .3 -.78 .42 -1.24 .56 -.76 .72 -1.02 .8 -.62Z', band, 1);
      if (e >= 2) gem(X(.4), Y(-.6), e >= 4 ? 2 : 1.7, e >= 4 ? 2.7 : 2.2, e >= 5 ? '#7fd0ff' : e === 4 ? c3 : e === 3 ? '#f4ecd8' : lt(band, .3), .8);
    },
    /* 兜帽：猎人（插羽毛）、刺客（压得低）、牧师（白的，带日徽）。最低一档只是贴头的皮帽 / 头巾 / 小帽 */
    hood(s, t, B, r) {
      const e = s.e, fl = s.fl, c4 = s.c1, c3 = s.c3, w = Math.sin(t * 2.6) * 1.5;
      if (e <= 1) {
        const col = c4;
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
      const cone = e <= 1 ? 'M-.92 -.5Q-.86 -1.45 -1.5 -1.8Q-.1 -1.86 .92 -.56Z' : e === 2 ? 'M-.9 -.5Q-.56 -1.7 -1 -2.36Q.14 -1.74 .92 -.58Z' : e === 3 || (s.alt && e >= 5) ? 'M-.9 -.5Q-.5 -2 -.9 -2.9Q.2 -2 .92 -.58Z' : 'M-.9 -.5Q-.44 -2 -.62 -2.62Q-.9 -3.02 -1.5 -2.72Q-.7 -3.4 -.12 -2.6Q.3 -1.9 .92 -.58Z', tx = s.alt ? -.9 : -1.5, ty = s.alt ? -2.96 : -2.72;
      S(cone, c1, 1.3); inside(cone, () => { dark(-1.6, -3.5, .9, 3.2, .16); if (e <= 1) poly([X(-.2), Y(-1.2), X(.2), Y(-1.26), X(.24), Y(-.9), X(-.18), Y(-.86)], lt(c1, .16), .6) });
      if (e >= 5) for (const [sx, sy] of [[-.3, -1.1], [.2, -1.5], [-.5, -1.9]]) spark(X(sx), Y(sy), 1.7, '#f0d070');
      c.beginPath(); c.ellipse(X(.04), Y(-.56), KX * brim, KX * (e <= 1 ? .28 : .34), -.06, 0, TAU); fs(sh(c1, .86), 1.3);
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
      inside(ZHOU, () => { dark(-1.3, -1.4, .6, 2.2, .16); if (e >= 2) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; for (const k of [-.7, -.2, .3, .75]) { c.beginPath(); c.moveTo(X(k), Y(-.3)); c.lineTo(X(k * .6), Y(-1.05)); c.stroke() } } else T('M-.3 -1.2L-.2 -.4', 'rgba(0,0,0,.3)', .8); if (e >= 4) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.3; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.5); c.stroke() } });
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
      if (e >= 2) T('M-.98 -.52Q0 -.82 1 -.48', e >= 4 ? '#f4dc8c' : s.c3, .7);
      for (const k of e <= 1 ? [0] : [0, 1]) limb([X(-.96), Y(-.42), X(-1.5) - w - k * 2, Y(.1 + k * .5)], e <= 1 ? 1.2 : 1.6, col);
      if (e === 3 || e === 4) S('M.2 -.86L.62 -.8 .6 -.4 .2 -.46Z', e >= 4 ? '#e8c060' : '#b8a070', .8);
      if (e >= 5) { ell(X(.4), Y(-.6), r * .2, r * .2, '#8fe0c0', .9); glow(X(.4), Y(-.6), 4.5, 'rgba(140,230,190,.8)', .5) }
      if (B.style === 'knot' || B.style === 'short') ell(X(-.5), Y(-1.1), r * .3, r * .28, B.hair, 1.2);
    },
    /* 东土游侠：斗笠。破草帽 → 竹斗笠 → 系带压边 → 漆笠垂纱 → 黑漆金边挂符 */
    douli(s, t) {
      const e = s.e, c3 = s.c3, col = s.c1;
      if (e >= 4) { const w = Math.sin(t * 2) * .04; c.save(); c.globalAlpha *= .72; sway(-1.5, -.5, w, () => S('M-1.74 -.52L-.9 -.62 -.86 .5Q-1.3 .7 -1.66 .46Z', '#1c1a22', 1)); c.restore() }
      const D = e <= 1 ? 'M.04 -1.5Q.9 -1.05 1.5 -.5Q.6 -.7 .2 -.66L.1 -.8 -.1 -.64Q-.8 -.62 -1.45 -.52Q-.8 -1.1 .04 -1.5Z' : 'M.04 -1.66Q1.1 -1.1 1.86 -.44Q.1 -.78 -1.8 -.5Q-1 -1.16 .04 -1.66Z';
      S(D, col, 1.3); c.strokeStyle = e >= 4 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.28)'; c.lineWidth = .8; const k0 = e <= 1 ? .8 : 1; for (const k of [-1.3, -.7, -.1, .6, 1.3]) { c.beginPath(); c.moveTo(X(.04), Y(-1.6 * (e <= 1 ? .9 : 1))); c.lineTo(X(k * k0), Y(-(.56 + Math.abs(k) * .02))); c.stroke() }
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
      if (e >= 2) for (const u of [-.5, 0, .5]) ell(X(u), Y(-(.7 - Math.abs(u) * .12)), 1.3, 1.3, e >= 5 ? '#8fe0c0' : '#f4ecd8', .7);
      if (e >= 3) limb([X(.44), Y(.5), X(.78), Y(.42)], 1.2, RED);
      if (e >= 4) for (const sg of [-1, 1]) { const x = X(sg > 0 ? .96 : -.92), w = Math.sin(t * 2.6 + sg) * .8; limb([x, Y(-.44), x + w * .5, Y(.1)], .8, RED); ell(x + w * .5, Y(.2), 1.3, 1.3, e >= 5 ? '#f0d070' : '#f4ecd8', .7); ell(x + w * .2, Y(-.16), 1, 1, '#8fe0c0', .5) }
      if (e >= 5) glow(X(.06), Y(-2), 8, 'rgba(255,220,130,.7)', .4);
    },
    /* 东土方士：冠。布巾包髻 → 小冠木簪 → 高一截带短飘带 → 高冠玉簪长飘带 → 金莲冠 */
    guan(s, t, B, r) {
      const e = s.e, c3 = s.c3, c2 = s.c2;
      if (e <= 1) { S('M-.56 -1.02Q-.6 -1.66 -.14 -1.68Q.34 -1.66 .3 -1.04Z', s.c1, 1.2); T('M-.5 -1.2Q-.1 -1.1 .28 -1.22', 'rgba(0,0,0,.3)', .8); limb([X(-.78), Y(-1.34), X(.5), Y(-1.34)], 1.2, '#8a6a44'); return }
      const h = e === 2 ? 1.74 : e === 3 ? 1.9 : 2.05, top = h + .22;
      if (e >= 3) for (const sg of [-1, 1]) { const w = Math.sin(t * 2.2 + sg) * 1.2, l = e >= 4 ? -.2 : -.74; limb([X(-.14 + sg * .46), Y(-1.36), X(-.3 + sg * .5) - 3 - w, Y(l)], 1.2, e >= 5 ? GOLD : RED) }
      if (e >= 5) { for (const [dx, a] of s.alt ? [[-.14, 0]] : [[-.5, -.5], [.22, .5]]) { c.save(); c.translate(X(-.14 + dx), Y(-1.2)); c.rotate(a); poly([-2.4, 0, -1.6, -8, 0, -11, 1.6, -8, 2.4, 0], lt(s.c1, .25), 1); c.restore() } }
      S('M-.52 -1.04L-.44 ' + (-h) + 'Q-.14 ' + (-top) + ' .16 ' + (-h) + 'L.24 -1.04Z', s.c1, 1.2); if (e >= 4) T('M-.5 -1.12L.22 -1.12', e >= 5 ? GOLD : c3, 1.3);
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
      ell(X(-.22), Y(-.84), r2(.3), r2(.28), s.c3, 1.1); ell(X(-.22), Y(-.84), r2(.19), r2(.17), s.c4, .7); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(X(-.27), Y(-.89), r2(.06), 0, TAU); c.fill();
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

  Object.assign(UHEAD, {
    /* 婴啼兜帽：兜帽顶上探出三只小蛇头，帽沿一半水蓝一半火红 */
    cryhood(s, t, B) {
      const A = s.th.a, Bc = s.th.b, w = Math.sin(t * 2.4) * .1; c.save(); c.translate(X(-.1), Y(-1.08)); snake(-.75 + w, 5.4, A, '#eafcff'); snake(.6 - w, 5.4, Bc, '#ffe9a0'); snake(-.06 + w * .5, 7.6, Bc, '#ffe9a0'); c.restore(); fr(X(0), Y(0), KX);
      S('M-1 -.66L-1.4 -1.2 -.62 -1Z', s.c1, 1.2); S(HOOD, s.c1, 1.3); inside(HOOD, () => dark(-1.5, -1.5, .7, 2.6, .16)); T('M1.08 -.1Q.5 -.78 -.26 -.5', Bc, 1.6); T('M-.26 -.5Q-.62 .1 -.5 .96', A, 1.6); gem(X(.4), Y(-.82), 1.5, 2, '#7fd0ff', .6); fringe(B);
    },
    /* 凶泽皮盔：鱼鳞纹的皮盔，顶上一道水青的鳍 */
    marshcap(s, t) {
      const A = s.th.a; S('M-.9 -.9Q-.7 -1.9 .1 -1.86Q.2 -1.5 .5 -1.5Q.5 -1.2 .8 -1.1L.6 -.8Z', mix(A, '#ffffff', .2), 1.1); T('M-.5 -1.1L-.3 -1.7M0 -1.1L.1 -1.6M.4 -1L.46 -1.4', dk(A, .7), .8);
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .18); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.14 + j * .26), KX * .17, .15, PI - .15); c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c2, 1.6); gem(X(.4), Y(-.64), 1.6, 2.1, '#7fd0ff', .6); ell(X(-.78), Y(.14), 1.3, 1.3, s.th.b, .7);
    },
    /* 九首头盔：盔顶昂着三只蛇头（另外六只你得自己想），眉沿一道朱红 */
    ninehelm(s, t) {
      const A = s.th.a, Bc = s.th.b, w = Math.sin(t * 2.4) * .08; c.save(); c.translate(X(-.1), Y(-1.1)); snake(-.8 + w, 6.4, A, '#eafcff'); snake(.72 - w, 6.4, Bc, '#ffe9a0'); snake(-.04 + w * .5, 9.4, mix(A, '#ffffff', .2), '#ffe9a0'); c.restore(); fr(X(0), Y(0), KX);
      S(DOME, s.c1, 1.3); inside(DOME, () => { dark(-1.3, -1.4, .62, 2.2, .18); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.56); c.stroke() });
      T(DOMERIM, INK, 2.8); T(DOMERIM, Bc, 1.4); S('M-.56 -.4L-.22 -.42 -.26 .26 -.5 .5Z', sh(s.c1, .9), 1); gem(X(.4), Y(-.66), 1.5, 2, '#7fd0ff', .6);
    },
  });
  /* ================= 兵器（画在手上，尖朝上；g：劈的时候是刀光，施法的时候是蓄的光，弓是拉开了多少） ================= */
  const GLOWC = ['120,200,255', '255,200,110', '200,140,255', '140,230,170'];
  const wglow = s => s.bi === 4 ? GLOWC[1] : s.bi === 5 ? GLOWC[2] : s.bi === 6 ? GLOWC[3] : GLOWC[0];
  /* 通用兵器。样子 e（0 旧的，1–5 跟五个档次的名字对着：铁剑 / 阔剑 / 骑士剑 / 钢剑 / 星纹剑……，更高的档次轮着用这五种样子）；
     刃的颜色 c1 / c2、护手和箍 c3、柄 wd 都跟图标一套；rich = 蓝装或五档以上的绿装：多一粒星骸、带光 */
  const WP = {
    sword(s, t, g) {
      const e = s.se, c3 = s.c3, tip = [-22.5, -26, -25.5, -31, -29.5, -31][e], hw = [1.5, 1.7, 2.8, 1.8, 2.4, 2.1][e];
      if (e <= 0) { poly([-1.5, -3, -1.5, -19, -.3, tip, 1.5, -19.5, 1.5, -13, .5, -12, 1.5, -11, 1.5, -3], '#a8a59c', 1.1); ell(-.5, -8, .9, 1.3, 'rgba(130,74,34,.55)', 0) }
      else { poly([-hw, -3, -hw, tip + 4.5, 0, tip, hw, tip + 4.5, hw, -3], s.c1, 0); poly([0, -3, 0, tip, hw, tip + 4.5, hw, -3], s.c2, 0); poly([-hw, -3, -hw, tip + 4.5, 0, tip, hw, tip + 4.5, hw, -3], null, 1.1) }
      if (e === 2) { lineC(-1.1, -4.5, -1.1, tip + 6, 'rgba(0,0,0,.4)', .6); lineC(1.1, -4.5, 1.1, tip + 6, 'rgba(0,0,0,.4)', .6) } else if (e >= 3) lineC(0, -4.5, 0, tip + 5, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(0,0,0,.45)', e >= 5 ? 1.1 : .6);
      if (e >= 5) { spark(0, -11, 1.9, '#eafcff'); spark(0, -20, 1.5, '#eafcff') }
      if (e <= 0) poly([-3.2, -3.6, 3.2, -3.6, 3, -1.6, -3, -1.6], '#6a5a48', 1); else if (e === 3 || e === 5) poly([-7, -2.4, -6.3, -4.3, 6.3, -4.3, 7, -2.4, 4.4, -1.3, -4.4, -1.3], c3, 1.1); else if (e === 4) poly([-6.4, -5.4, -3.4, -4.2, 3.4, -4.2, 6.4, -5.4, 4.8, -1.2, -4.8, -1.2], c3, 1.1); else poly([-4.6 - e * .5, -3.7, 4.6 + e * .5, -3.7, 4 + e * .3, -1.3, -4 - e * .3, -1.3], c3, 1.1);
      limb([0, -1, 0, 4.5], 2, s.wd); if (e >= 1) ell(0, 5.6, 1.9, 1.9, c3, 1);
      if (s.rich) gem(0, -2.7, 1.3, 1.6, '#7fd0ff', .5);
      if (e >= 5 || s.rich) glow(0, -17, 12, 'rgba(' + wglow(s) + ',.6)', (e >= 5 ? .45 : .2) + g * .5);
    },
    dao(s, t, g) {
      const e = s.se, c3 = s.c3, k = [.78, .88, .92, 1.04, .98, 1.04][e], wd = e === 2 ? 1.55 : e === 4 ? 1.25 : 1;
      c.beginPath(); c.moveTo(-1.6, -3); c.lineTo(-1.6, -22 * k); c.quadraticCurveTo(-1, -29 * k, 3.8 * wd, -30 * k); c.quadraticCurveTo(2.6 * wd, -22 * k, 2.4 * wd, -3); c.closePath(); fs(e <= 0 ? '#a8a59c' : s.c1, 1.1);
      if (e <= 0) { ell(.4, -9, 1, 1.4, 'rgba(130,74,34,.55)', 0); poly([2.4, -14, 1.5, -13, 2.4, -12], INK, 0) }
      else { c.beginPath(); c.moveTo(.9 * wd, -4); c.quadraticCurveTo(1.2 * wd, -20 * k, 3.4 * wd, -29 * k); c.strokeStyle = s.c2; c.lineWidth = 1.5; c.stroke(); lineC(-.5, -4, -.3, -23 * k, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(0,0,0,.4)', e >= 5 ? 1.1 : .6) }
      if (e >= 5) { spark(.4, -11, 1.9, '#eafcff'); spark(.8, -20, 1.5, '#eafcff') }
      poly(e >= 3 ? [-4.4, -3.8, 5, -3.8, 4.4, -1.4, -3.8, -1.4] : [-3.6, -3.6, 4.2, -3.6, 4.2, -1.6, -3.6, -1.6], e <= 0 ? '#6a5a48' : c3, 1);
      limb([0, -1.4, 0, 4.4], 2, e <= 0 ? '#6a5a44' : s.wd);
      if (e >= 3) { c.beginPath(); c.arc(0, 7, 2.3, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.2; c.stroke(); limb([0, 9, -1.5 + Math.sin(t * 3) * 1.2, e >= 4 ? 16 : 14], 1.4, RED) } else if (e >= 1) ell(0, 5.4, 1.7, 1.7, c3, .9);
      if (s.rich) gem(.3, -2.6, 1.3, 1.6, '#7fd0ff', .5);
      if (e >= 5 || s.rich) glow(1, -18, 12, 'rgba(' + wglow(s) + ',.6)', (e >= 5 ? .45 : .2) + g * .5);
    },
    /* 西陆的槌：旧木槌 → 木槌 → 铁槌 → 战槌（一头带喙）→ 钉槌（一颗带钉的球）→ 星纹槌 */
    hammer(s, t, g) {
      const e = s.se, c3 = s.c3, gold = s.e >= 4;
      limb([0, 7, 0, -21], 2, e <= 0 ? '#7a6248' : s.wd);
      if (e <= 1) { poly([-5.6, -28.4, 5.6, -28.4, 5.6, -20.5, -5.6, -20.5], e ? '#9a7a54' : '#8a6e50', 1.2); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, -27.8, 5, 6.8); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; for (const y of [-26, -23.4]) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y); c.stroke() } if (e) for (const x of [-3.4, 3.4]) lineC(x, -28.4, x, -20.5, INK, .9); else poly([1.5, -28.4, 3.2, -26.6, 2.4, -28.4], INK, 0) }
      else if (e === 4) { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, cx = Math.cos(a) * 4.6, cy = -25 + Math.sin(a) * 4.6; poly([cx - Math.sin(a) * 1.4, cy + Math.cos(a) * 1.4, cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, cx + Math.sin(a) * 1.4, cy - Math.cos(a) * 1.4], s.c1, .9) } ell(0, -25, 5.2, 5.2, mix(s.c1, s.c2, .6), 1.2); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(-1.5, -26.6, 1.8, 0, TAU); c.fill(); if (gold) { c.beginPath(); c.arc(0, -25, 3, 0, TAU); c.strokeStyle = c3; c.lineWidth = 1; c.stroke() } }
      else {
        if (e === 3) poly([6.4, -27.2, 11, -24.8, 6.4, -22.4], s.c1, 1.1);
        poly([-6.4, -29, 6.4, -29, 6.4, -20.5, -6.4, -20.5], s.c1, 0); c.fillStyle = s.c2; c.fillRect(0, -29, 6.4, 8.5); poly([-6.4, -29, 6.4, -29, 6.4, -20.5, -6.4, -20.5], null, 1.2);
        lineC(-3.6, -29, -3.6, -20.5, INK, .8); if (e !== 3) lineC(3.6, -29, 3.6, -20.5, INK, .8); for (const x of [-5, 0]) ell(x, -24.8, .7, .7, '#f4f8fc', 0);
        if (gold) lineC(-6.4, -24.8, e === 3 ? 6.4 : 6.4, -24.8, c3, 1.3);
        if (e >= 5) { spark(0, -24.8, 3.2, '#eafcff'); glow(0, -24.8, 13, 'rgba(' + wglow(s) + ',.7)', .5 + g * .5) }
      }
      if (s.rich) { gem(0, -24.8, 1.9, 2.5, '#7fd0ff', .6); if (e < 5) glow(0, -24.8, 11, 'rgba(' + wglow(s) + ',.7)', .3 + g * .5) }
      poly([-1.6, -18.6, 1.6, -18.6, 1.6, -17, -1.6, -17], gold ? c3 : '#4e3a28', .8); ell(0, 8.4, 1.8, 1.8, gold ? c3 : '#4e3a28', .9);
    },
    /* 东土的槌：瓜锤。木疙瘩 → 箍铁 → 铁瓜 → 挂穗带尖 → 狼牙钉 → 星纹 */
    gua(s, t, g) {
      const e = s.se, c3 = s.c3, gold = s.e >= 4, col = e <= 1 ? (e ? '#9a7a54' : '#8a6e50') : s.c1;
      limb([0, 9, 0, -20], 2, e <= 1 ? '#7a6248' : e >= 5 ? s.wd : '#7a2018');
      if (e >= 3) limb([0, -18.6, -2 + Math.sin(t * 3) * 1.2, -11.5], 1.5, RED);
      if (e >= 3) poly([-1.3, -30.4, 0, -34.5, 1.3, -30.4], s.c1, .9);
      if (e === 4) for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .62, cx = Math.cos(a) * 5.2, cy = -25 + Math.sin(a) * 5.8; if (Math.abs(i - 2.5) < .6) continue; poly([cx - Math.sin(a) * 1.3, cy + Math.cos(a) * 1.3, cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.sin(a) * 1.3, cy - Math.cos(a) * 1.3], s.c1, .8) }
      ell(0, -25, e <= 1 ? 4.6 : 5.2, e <= 1 ? 4.8 : 5.8, e === 4 ? mix(s.c1, s.c2, .6) : col, 1.2);
      if (e <= 1) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .7; c.beginPath(); c.arc(-1, -25, 2.2, 0, PI * 1.4); c.stroke(); if (e) lineC(-4.4, -24.4, 4.4, -24.4, INK, 1) }
      else { c.strokeStyle = 'rgba(0,0,0,.32)'; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(0, -25, 3, 5.6, 0, k < 0 ? PI * .5 : -PI * .5, k < 0 ? PI * 1.5 : PI * .5); c.stroke() } lineC(0, -30.6, 0, -19.4, 'rgba(0,0,0,.32)', .8); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-2, -27.4, 1.4, 2, -.4, 0, TAU); c.fill(); lineC(-3.4, -19.6, 3.4, -19.6, gold ? c3 : '#4e3a28', 1.4) }
      if (e >= 5) { spark(0, -25, 3, '#eafcff'); glow(0, -25, 13, 'rgba(' + wglow(s) + ',.7)', .5 + g * .5) }
      if (s.rich) { gem(0, -25, 1.9, 2.5, '#7fd0ff', .6); if (e < 5) glow(0, -25, 11, 'rgba(' + wglow(s) + ',.7)', .3 + g * .5) }
      ell(0, 10.2, 1.7, 1.7, gold ? c3 : '#4e3a28', .9);
    },
    /* 西陆法师的杖：旧木棍 → 木杖（卷头带片叶）→ 橡木杖（一个木瘤）→ 骨杖 → 符文杖（金环里一粒紫晶）→ 星纹杖（金托上悬一颗星） */
    staff(s, t, g) {
      const e = s.se, gold = s.e >= 4, gd = gold ? '#f2c452' : '#8a96a4', gc = e === 4 ? 'rgba(190,140,250,.9)' : 'rgba(120,200,255,.9)';
      if (e <= 0) { c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(1.4, 0, -.4, -12); c.quadraticCurveTo(-1, -20, 1.6, -25); c.quadraticCurveTo(4.6, -27.6, 3.4, -23.4); c.strokeStyle = INK; c.lineWidth = 4.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#7a6248'; c.lineWidth = 2; c.stroke(); ell(.4, -6, 1.1, .9, '#5a4632', .6); if (g > 0) glow(2, -25, 5 + g * 8, gc, g * .8); return }
      limb([0, 15, 0, -21], 2, s.wd); if (s.e >= 3) poly([-1.7, -3, 1.7, -3, 1.7, -1.2, -1.7, -1.2], gold ? '#f2c452' : '#4e3a28', .8);
      if (e === 1) { c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(-.6, -27.6, 3.4, -28); c.quadraticCurveTo(7, -27.4, 5.8, -23.6); c.quadraticCurveTo(4.6, -21.6, 2.8, -23.4); c.strokeStyle = INK; c.lineWidth = 4.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = s.wd; c.lineWidth = 2; c.stroke(); poly([-1, -17.6, -4.6, -19.4, -2.8, -15.8], '#6fae4a', .7); if (g > 0) glow(3, -25, 5 + g * 9, gc, g * .8) }
      else if (e === 2) { poly([1.6, -27.6, 5.6, -30.4, 4, -26], '#6fae4a', .7); poly([-1.6, -27.6, -5.6, -30.4, -4, -26], '#5a9a3e', .7); ell(0, -24.4, 4.2, 3.8, s.wd, 1.2); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-1.3, -25.6, 1.5, 1.2, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .7; c.beginPath(); c.arc(.4, -24, 1.8, .2, PI * 1.3); c.stroke(); if (g > 0) glow(0, -24.4, 6 + g * 9, gc, g * .8) }
      else if (e === 3) { for (const y of [-6, 4]) ell(0, y, 1.7, 1.1, BONE, .8); fr(0, -24, 1); S('M-4.2 0C-5.6 -1.2 -4.2 -3.2 -2.9 -2.3C-3.2 -4 -1 -4.5 -.7 -2.8L.7 -2.8C1 -4.5 3.2 -4 2.9 -2.3C4.2 -3.2 5.6 -1.2 4.2 0C5.6 1.2 4.2 3.2 2.9 2.3L-2.9 2.3C-4.2 3.2 -5.6 1.2 -4.2 0Z', BONE, 1.1); lineC(-1.4, -25.2, -1.4, -22.6, 'rgba(0,0,0,.4)', .7); lineC(1.4, -25.2, 1.4, -22.6, 'rgba(0,0,0,.4)', .7); glow(0, -24, 5 + g * 9, gc, .2 + g * .7) }
      else if (e === 4) { poly([-3, -21, 3, -21, 3, -19.4, -3, -19.4], gd, .8); glow(0, -26, 8 + g * 9, gc, .5 + g * .5); c.beginPath(); c.arc(0, -26, 4.7, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = gd; c.lineWidth = 1.6; c.stroke(); gem(0, -26, 2, 3, '#c09af8', .8); lineC(-.5, -27.6, -.5, -25, 'rgba(255,255,255,.7)', .6); for (const y of [-14, -8]) lineC(-.9, y - .9, .9, y + .9, '#c09af8', .9) }
      else { poly([-3.6, -19.6, -5, -25.4, 0, -22.6, 5, -25.4, 3.6, -19.6], gd, 1); const by = -29.6 + Math.sin(t * 2.4) * .8; glow(0, by, 10 + g * 10, gc, .5 + g * .5); poly([0, by - 5.6, 1.5, by - 1.5, 5.6, by, 1.5, by + 1.5, 0, by + 5.6, -1.5, by + 1.5, -5.6, by, -1.5, by - 1.5], '#b4ecff', 1); spark(0, by, 2.6, '#f4fcff'); for (let i = 0; i < 2; i++) { const a = t * 2 + i * PI; ell(Math.cos(a) * 7.5, by + Math.sin(a) * 2.4, 1, 1, '#fff', .4) } }
      if (s.rich && e < 5) { gem(0, -10, 1.4, 1.9, '#7fd0ff', .5); if (e !== 4) glow(0, e === 1 ? -25 : -24.4, 9, gc, .3) }
    },
    /* 西陆牧师的日轮杖：木十字 → 木轮 → 铜轮短芒 → 骨白八芒 → 金日轮 → 双环长芒 */
    sunstaff(s, t, g) {
      const e = s.se, gold = s.e >= 4;
      limb([0, 15, 0, -21], 2, e <= 0 ? '#7a6248' : s.wd); if (s.e >= 3) poly([-1.7, -3, 1.7, -3, 1.7, -1.2, -1.7, -1.2], gold ? '#f2c452' : '#4e3a28', .8);
      if (e <= 0) { limb([-3.6, -22, 3.6, -22], 1.8, '#7a6248'); limb([0, -21, 0, -27], 1.8, '#7a6248'); if (g > 0) glow(0, -23, 5 + g * 8, 'rgba(255,220,130,.9)', g * .8); return }
      const n = e === 1 ? 0 : e === 2 ? 4 : 8, r0 = e >= 4 ? 5.4 : 4.6, r1 = e >= 5 ? 9.4 : e === 4 ? 7.4 : 6.5;
      if (e >= 5) { c.beginPath(); c.arc(0, -26, 7.4, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#ffd870'; c.lineWidth = 1.1; c.stroke() }
      for (let i = 0; i < n; i++) { const a = i * TAU / n + t * .5; limb([Math.cos(a) * r0, -26 + Math.sin(a) * r0, Math.cos(a) * r1, -26 + Math.sin(a) * r1], 1.1, e >= 4 ? '#ffd870' : e === 3 ? BONE : '#c8a04a') }
      if (e === 1) { ell(0, -26, 4.4, 4.4, s.wd, 1.1); ell(0, -26, 2.2, 2.2, dk(s.wd, .7), .8) }
      else { ell(0, -26, e >= 4 ? 4.4 : 3.8, e >= 4 ? 4.4 : 3.8, e >= 4 ? '#fff2c0' : e === 3 ? BONE : '#d8b060', 1.1); if (e === 4) gem(0, -26, 1.5, 2.1, '#c09af8', .6); else if (e >= 5) spark(0, -26, 2.8, '#b4ecff') }
      if (s.rich && e < 5) gem(0, -10, 1.4, 1.9, '#7fd0ff', .5);
      if (e >= 2) glow(0, -26, (e >= 4 ? 9 : 6) + g * 10, 'rgba(255,220,130,.9)', (e >= 4 ? .45 : .25) + g * .55); else if (g > 0) glow(0, -26, 5 + g * 8, 'rgba(255,220,130,.9)', g * .8);
    },
    /* 东土巫祝的铃杖：棍头拴一只铃 → 小环两铃 → 铜环三铃 → 骨环缀珠 → 朱白飘带嵌紫晶 → 金环悬星 */
    bell(s, t, g) {
      const e = s.se, ring = e >= 4 ? '#f2c452' : e === 3 ? BONE : e >= 2 ? '#c8a04a' : '#a08a5a';
      limb([0, 14, 0, -20], 1.8, e <= 0 ? '#7a6248' : s.wd);
      if (e <= 0) { const w = Math.sin(t * 5) * .6; limb([0, -20, 2.4 + w, -17], .8, RED); ell(2.6 + w, -15.4, 1.7, 2, '#c8a04a', .8); if (g > 0) glow(0, -20, 5 + g * 8, 'rgba(255,170,90,.9)', g); return }
      if (e >= 4) for (const sg of [-1, 1]) { const w = Math.sin(t * 2.4 + sg) * 1.2; c.beginPath(); c.moveTo(0, -29.6); c.quadraticCurveTo(sg * 4 + w, -36, sg * 2 + w, -40); c.quadraticCurveTo(sg * 1 + w, -35, 0, -29.6); c.closePath(); fs(sg < 0 ? '#c8321f' : '#f4ecd8', .9) }
      const R = e === 1 ? 3.4 : 4.6; c.beginPath(); c.arc(0, -25 + (4.6 - R), R, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = ring; c.lineWidth = 1.5; c.stroke();
      for (const [bx, by] of e === 1 ? [[-3.4, -22.6], [3.4, -22.6]] : [[-4.6, -23], [4.6, -23], [0, -20.2]]) { const w = Math.sin(t * 5 + bx) * .6; ell(bx + w, by + 1.4, 1.5, 1.8, e >= 4 ? '#ffe070' : '#e0b030', .8) }
      if (e === 3) for (const a of [-2.4, -1.57, -.74]) ell(Math.cos(a) * 4.6, -25 + Math.sin(a) * 4.6, 1.1, 1.1, '#f4ecd8', .6);
      if (e === 4) gem(0, -25, 1.6, 2.3, '#c09af8', .7); else if (e >= 5) spark(0, -25, 3, '#b4ecff');
      if (s.rich && e < 5) gem(0, -10, 1.4, 1.9, '#7fd0ff', .5);
      if (e >= 4) glow(0, -25, 7 + g * 9, e >= 5 ? 'rgba(140,210,255,.9)' : 'rgba(255,190,100,.9)', .4 + g * .6); else if (g > 0) glow(0, -25, 7 + g * 9, 'rgba(255,170,90,.9)', g);
    },
    /* 东土方士的拂尘：稀稀几根 → 短柄 → 青钮七缕 → 骨柄套环 → 紫晶钮长缕挂穗 → 金柄流光 */
    fuchen(s, t, g) {
      const e = s.se, n = e <= 0 ? 4 : e === 1 ? 5 : e >= 5 ? 9 : 7, L = e >= 4 ? 1.22 : e <= 1 ? .8 : 1;
      limb([0, 13, 0, -20], 1.7, e <= 0 ? '#7a6248' : e === 3 ? BONE : s.wd);
      if (e >= 4) limb([0, 13, -1.4 + Math.sin(t * 3), 19], 1.3, RED);
      if (e === 3) for (const y of [-12, -5]) ell(0, y, 1.6, 1, BONE, .8);
      ell(0, -21, 2.2, 2.2, e >= 5 ? '#b4ecff' : e === 4 ? '#c09af8' : e >= 2 ? '#7fb8a8' : '#8a7a5e', 1); c.lineCap = 'round';
      for (let i = 0; i < n; i++) { const a = -1.9 + i * .22 * 7 / n + Math.sin(t * 2.2 + i) * .08; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(Math.cos(a) * 9 - 2, -26 + Math.sin(a) * 4, (-6 - i * .9 * 7 / n) * L + Math.sin(t * 2.4 + i * .7) * 1.4, -22 + (11 + i * .5) * L); c.strokeStyle = e <= 0 ? (i % 2 ? '#b8b0a0' : '#9a9282') : e >= 5 ? (i % 2 ? '#f4fcff' : '#b4ecff') : i % 2 ? '#f4f0e6' : '#d8d2c2'; c.lineWidth = 1; c.stroke() }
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
      if (e >= 5) { lineC(0, -4, 0, -13, 'rgba(' + wglow(s) + ',.95)', .9); spark(0, -9, 1.6, '#eafcff') }
      poly(e === 3 ? [-2.6, -3, 2.6, -3, 2.4, -1.4, -2.4, -1.4] : e <= 0 ? [-2.4, -3, 2.4, -3, 2.2, -1.6, -2.2, -1.6] : [-3.7, -3.2, 3.7, -3.2, 3.2, -1.3, -3.2, -1.3], e <= 0 ? '#6a6258' : c3, .9);
      limb([0, -1, 0, 3], 1.8, s.wd);
      if (s.E && e >= 3) { c.beginPath(); c.arc(0, 4.8, 1.5, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.strokeStyle = c3; c.lineWidth = .9; c.stroke() } else if (e >= 1) ell(0, 3.8, 1.2, 1.2, c3, .7);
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
    if (e === 4) for (const sg of [-1, 1]) lineC(tx + (E ? 0 : .2), sg * h, tx + (E ? 1.2 : 1.6), sg * (h - 3.6), BONE, 2.4);       // 角弓：弓梢包骨
    if (E) { if (e >= 1) for (const y of e >= 2 ? [-9 * k, 0, 9 * k] : [0]) limb([3 + (y ? -.4 : .4), y - 1.4, 3 + (y ? -.4 : .4), y + 1.4], 2.2, gold && !y ? '#f2c452' : '#b8321f') }
    else { if (e >= 1) limb([4, -2, 4, 2], 2.4, gold ? '#f2c452' : '#4e3a28'); if (s.e >= 3) for (const sg of [-1, 1]) lineC(5 * k, sg * 8 * k - 1, 6.2 * k, sg * 8 * k + .6, '#f0dcae', 1.1) }
    if (e >= 5) for (const sg of [-1, 1]) spark((E ? 4.6 : 5.6) * k, sg * 7.6 * k, 1.9, '#eafcff');
    if (s.rich) { gem(E ? 3.6 : 4.2, 0, 1.3, 1.8, '#7fd0ff', .5); glow(E ? 3.6 : 4.2, 0, 6, 'rgba(' + wglow(s) + ',.8)', .5) }
    bowString(tx, h, d, e >= 5 || s.rich ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(240,236,220,.9)', e >= 5 ? '#eafcff' : '#cfd4d6');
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
      { const w = Math.sin(t * 2.4) * 1.2; c.beginPath(); c.moveTo(-1.4, h - 1); c.quadraticCurveTo(-4.4 + w, h + 5, -2.6 + w * 1.4, h + 11); c.quadraticCurveTo(1 + w, h + 6, .8, h - 1); c.closePath(); fs(s.c4, 1); c.beginPath(); c.moveTo(-3.2 + w * 1.2, h + 8.4); c.lineTo(-2.6 + w * 1.4, h + 11); c.lineTo(-.6 + w * 1.2, h + 8.4); c.closePath(); c.fillStyle = '#f4f0e8'; c.fill() }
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
      fur(-5.4, -2.6, 5.4, -2.6, 6, 3, s.c4, 0, -1, .9); poly([-5.6, -3.8, 5.6, -3.8, 4.6, -1.2, -4.6, -1.2], s.c2, 1.1);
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
      limb([0, 15, 0, -19], 2.2, s.c1); c.strokeStyle = s.c2; c.lineWidth = .8; c.beginPath(); c.moveTo(-.4, 12); c.lineTo(.5, 5); c.lineTo(-.5, -2); c.lineTo(.4, -9); c.lineTo(-.3, -17); c.stroke();
      for (const sg of [-1, 1]) poly([sg * 1, -18, sg * 5.4, -22.5, sg * 4.4, -27, sg * 2.6, -23], s.c4, 1); poly([-1.7, -3, 1.7, -3, 1.7, -1.2, -1.7, -1.2], s.c4, .8);
      const by = -29 + Math.sin(t * 2.2) * 1; glow(0, by, 11 + g * 11, 'rgba(120,220,255,.9)', .5 + g * .5);
      poly([0, by - 7, 1.9, by - 1.9, 6.4, by, 1.9, by + 1.9, 0, by + 7, -1.9, by + 1.9, -6.4, by, -1.9, by - 1.9], s.c3, 1.1); spark(0, by, 3.2, '#f4fcff');
      for (let i = 0; i < 2; i++) { const a = t * 1.8 + i * PI, x = Math.cos(a) * 7.6, y = by + Math.sin(a) * 2.6; poly([x, y - 2.4, x + 1.1, y, x, y + 2.4, x - 1.1, y], Math.sin(a) > 0 ? '#dff8ff' : s.c3, .6) }
    },
    /* 碎星长弓：比人还高的暗铁长弓，弓臂上嵌着碎晶，弦是一道青光 */
    starbow(s, t, d) {
      const h = 22, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, -h - 2); c.quadraticCurveTo(-2.4, -h - 1, -1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.quadraticCurveTo(-2.4, h + 1, 1, h + 2); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke();
      for (const sg of [-1, 1]) for (const [x, y, a, l] of [[.4, h + 1, -.5, 6.5], [4.6, 14.6, 1, 4]]) { c.save(); c.translate(x, sg * y); c.rotate(sg > 0 ? PI - a : a); shard(0, 0, 1.5, l, s.c3); c.restore() }
      limb([4, -2.6, 4, 2.6], 2.6, s.c4); gem(4.2, 0, 1.6, 2.2, '#7fd0ff', .6); glow(4, 0, 9, 'rgba(120,220,255,.8)', .4);
      c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(120,220,255,.5)'; c.lineWidth = 2.2; c.stroke(); bowString(-1.5, h, d, '#dff8ff', s.c3);
    },
    /* 星屑双匕：两片削出来的青晶，握在暗石柄上 */
    stardagger(s, t, g) {
      glow(0, -9, 8, 'rgba(120,220,255,.8)', .45 + g * .5); poly([-1.7, -2.4, -2.5, -8, -.4, -18.5, 2.3, -9.5, 1.7, -2.4], s.c1, 1); poly([-.4, -18.5, 2.3, -9.5, 1.7, -2.4, .2, -2.4], s.c3, 0); poly([-1.7, -2.4, -2.5, -8, -.4, -18.5, 2.3, -9.5, 1.7, -2.4], null, 1);
      poly([-3.6, -3.2, 3.6, -3.2, 2.6, -1.2, -2.6, -1.2], s.c4, .9); spark(-.6, -7, 1.3, '#fff'); limb([0, -1, 0, 3], 1.8, s.c2); spark(1.8 + Math.sin(t * 3) * 1.2, -13 - Math.cos(t * 2.3) * 3, 1.2, '#fff');
    },
    /* 巨像之刃：从巨像身上劈下来的一条石刃，裂缝里透青光，刃口是晶 */
    golemblade(s, t, g) {
      poly([-3.2, -3, -3.6, -14, -3, -24, -.6, -31, 2.6, -25, 3.4, -13, 3, -3], s.c1, 1.2);
      c.save(); poly([-3.2, -3, -3.6, -14, -3, -24, -.6, -31, 2.6, -25, 3.4, -13, 3, -3], null, 0); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-4, -32, 2.6, 30); c.fillStyle = s.c3; c.globalAlpha *= .9; c.fillRect(2, -32, 2, 30); c.restore();
      c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-1.6, -5); c.lineTo(.2, -10); c.lineTo(-1.2, -15); c.lineTo(.6, -20); c.lineTo(-.4, -26); c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1; c.stroke(); glow(0, -16, 11, 'rgba(120,220,255,.8)', .35 + g * .5);
      poly([-6.4, -4, 6.4, -4, 6.4, -1.2, -6.4, -1.2], s.c4, 1.1); limb([0, -1, 0, 4.8], 2.2, '#b3392b'); ell(0, 6, 2, 2, s.c4, 1);
    },
    /* 封星战槌：象牙白的槌头箍着金，正中封着一颗星 */
    sealmace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#4a3a2a'); poly([-1.7, -18.6, 1.7, -18.6, 1.7, -17, -1.7, -17], s.c3, .8);
      poly([-7, -30, 7, -30, 7, -20, -7, -20], s.c1, 0); c.fillStyle = s.c2; c.fillRect(0, -30, 7, 10); poly([-7, -30, 7, -30, 7, -20, -7, -20], null, 1.2);
      for (const x of [-7.9, 5.5]) poly([x, -31, x + 2.4, -31, x + 2.4, -19, x, -19], s.c3, .9);
      glow(0, -25, 9 + g * 9, 'rgba(255,220,130,.9)', .25 + g * .6);
      const w = Math.sin(t * 2.6) * .8; poly([-2, -32, 2, -32, 2, -18.4, w, -15.6, -2, -18.4], s.c4, 1); for (const y of [-29.4, -26.8, -24.2, -21.6]) lineC(-1, y, 1, y, s.c3, .8);
      ell(0, 9.4, 1.9, 1.9, s.c3, .9);
    },
    /* —— 青岚泽 · 白蓑的角做的五把兵器：带棱的白角，根上一圈白长毛 —— */
    hornstaff(s, t, g) { limb([0, 15, 0, -19], 2, '#7a5230'); c.save(); c.translate(0, -18.6); c.rotate(.1); horn(13.5, 2.7, 5.4, s.th.a); c.restore(); fur(-3.6, -18.2, 3.6, -18.2, 5, 3.4, s.th.a, 0, 1, .9); lineC(-1.6, -13.6, 1.6, -13, RED, 1.2); if (g > 0) glow(4, -30, 5 + g * 9, 'rgba(255,244,220,.9)', g * .8) },
    hornbow(s, t, d) {
      const h = 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8, -8, 4, 0); c.quadraticCurveTo(8, 8, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#7a4a26'; c.lineWidth = 2.2; c.stroke();
      for (const sg of [-1, 1]) { c.save(); c.translate(-.6, sg * (h - 2.4)); c.rotate(sg < 0 ? -.5 : PI + .5); horn(8, 1.9, sg < 0 ? -2.6 : 2.6, s.th.a); c.restore() }
      fur(4.2, -3.4, 4.2, 3.4, 4, 2.6, s.th.a, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.th.a); lineC(2.8, 0, 5.2, .6, RED, 1); bowString(-1.5, h + 3, d, 'rgba(240,236,220,.95)', s.th.a);
    },
    twinhorn(s, t, g) { c.save(); c.translate(0, -2.2); horn(15.5, 2.3, 3.6, s.th.a); c.restore(); poly([1.6, -13.6, 3.6, -17.7, 3, -12.6], s.th.b, 0); fur(-2.8, -2.2, 2.8, -2.2, 4, 2.4, s.th.a, 0, -1, .8); limb([0, -1, 0, 3], 1.8, '#4a3226'); lineC(-1, .4, 1, 1, RED, .9) },
    hornblade(s, t, g) { c.save(); c.translate(0, -3); horn(28, 3.2, 5.4, s.th.a); c.restore(); c.beginPath(); c.moveTo(2.6, -5); c.quadraticCurveTo(3.4, -18, 5.2, -29.6); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .9; c.stroke(); fur(-5.2, -2.6, 5.2, -2.6, 6, 3.2, s.th.a, 0, -1, .9); poly([-5.2, -3.6, 5.2, -3.6, 4.4, -1.2, -4.4, -1.2], s.th.b, 1.1); limb([0, -1, 0, 4.5], 2, '#4a3226'); ell(0, 5.8, 1.9, 1.9, s.th.b, 1) },
    hornmace(s, t, g) { limb([0, 8, 0, -19], 2, '#7a5230'); c.save(); c.translate(1, -19.6); c.rotate(.5); horn(14, 4.4, 4, s.th.a); c.restore(); c.save(); c.translate(-1.4, -19.6); c.rotate(-.5); horn(9, 3.6, -2, dk(s.th.a, .9)); c.restore(); fur(-4.6, -19, 4.6, -19, 6, 3.4, s.th.a, 0, 1, .9); lineC(-1.8, -14.4, 1.8, -13.8, RED, 1.3); ell(0, 9.4, 1.8, 1.8, s.th.b, .9) },
    /* —— 凶水泽 · 九婴：九个头，一半吐水一半吐火 —— */
    hydrastaff(s, t, g) { const A = s.th.a, B = s.th.b, w = Math.sin(t * 2.2) * .08; limb([0, 15, 0, -18], 2.2, '#2a4a5a'); c.save(); c.translate(0, -18); snake(-.7 + w, 8.6, A, '#eafcff'); snake(.7 - w, 8.6, B, '#ffe9a0'); snake(w * .6, 11.6, mix(A, '#ffffff', .25), '#ffe9a0'); c.restore(); poly([-2.8, -19.6, 2.8, -19.6, 2.2, -16.6, -2.2, -16.6], '#f2c452', .9); glow(0, -30, 7 + g * 10, 'rgba(' + s.th.g + ',.9)', .3 + g * .6) },
    floodbow(s, t, d) {
      const h = 21, k = h / 17.5, A = s.th.a, B = s.th.b; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = dk(A, .72); c.lineWidth = 2.6; c.stroke();
      c.strokeStyle = '#dff4ff'; c.lineWidth = .9; for (const y of [-13, -7, 7, 13]) { c.beginPath(); c.arc(4.6 + (Math.abs(y) < 10 ? .9 : -.5), y, 1.5, PI * .9, PI * 1.9); c.stroke() }
      c.beginPath(); c.moveTo(-3, -h + 1); c.quadraticCurveTo(-4.4, -h - 3, -1, -h - 7); c.quadraticCurveTo(-.6, -h - 3.4, 1.4, -h - 2.6); c.quadraticCurveTo(1, -h, -.6, -h + 1.4); c.closePath(); fs(B, 1); poly([-1.4, -h - 1, -.8, -h - 4, .2, -h - 1.4], '#ffd870', 0);
      c.beginPath(); c.moveTo(-1.5, h - .6); c.quadraticCurveTo(-4.2, h + 3.4, -1.5, h + 5.6); c.quadraticCurveTo(1.2, h + 3.4, -1.5, h - .6); c.closePath(); fs(mix(A, '#ffffff', .35), 1);
      limb([4, -2.6, 4, 2.6], 2.6, '#f2c452'); c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(' + s.th.g + ',.5)'; c.lineWidth = 2.2; c.stroke(); bowString(-1.5, h, d, '#dff8ff', A);
    },
    twindagger(s, t, g, off) { const col = off ? s.th.a : s.th.b, core = off ? '#dff4ff' : '#ffd870'; glow(0, -9, 8, off ? 'rgba(120,200,255,.8)' : 'rgba(255,140,60,.8)', .45 + g * .5); c.beginPath(); c.moveTo(-1.6, -2.4); c.quadraticCurveTo(-3.6, -7, -1.2, -10.5); c.quadraticCurveTo(-2.6, -14, .6, -18.5); c.quadraticCurveTo(1, -14, 2.6, -11); c.quadraticCurveTo(2.8, -6, 1.6, -2.4); c.closePath(); fs(col, 1); c.beginPath(); c.moveTo(-.4, -3.4); c.quadraticCurveTo(-1.2, -8, .2, -13); c.quadraticCurveTo(1.2, -8, .6, -3.4); c.closePath(); c.fillStyle = core; c.fill(); poly([-3.6, -3.2, 3.6, -3.2, 2.8, -1.2, -2.8, -1.2], '#f2c452', .9); limb([0, -1, 0, 3], 1.8, off ? '#22364e' : '#4e2222') },
    ninesword(s, t, g) {
      const A = s.th.a, B = s.th.b; poly([-2.6, -3, -2.6, -24, 0, -31, 0, -3], A, 0); poly([0, -3, 0, -31, 2.6, -24, 2.6, -3], B, 0); poly([-2.6, -3, -2.6, -24, 0, -31, 2.6, -24, 2.6, -3], null, 1.1); lineC(0, -4, 0, -27, '#fff6e0', .9);
      c.save(); c.translate(0, -2.6); for (const sg of [-1, 1]) { c.save(); c.scale(sg, 1); c.beginPath(); c.moveTo(1, 0); c.quadraticCurveTo(5, .6, 6.6, -3); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = sg < 0 ? A : B; c.lineWidth = 1.8; c.stroke(); poly([5, -3.4, 6.4, -6.6, 8.4, -3.4, 6.8, -1.8], sg < 0 ? A : B, .9); ell(6.7, -4, .6, .6, '#ffe9a0', 0); c.restore() } c.restore();
      limb([0, -1, 0, 4.6], 2, '#2a3a4a'); ell(0, 5.8, 2, 2, '#f2c452', 1); glow(0, -17, 12, 'rgba(' + s.th.g + ',.6)', .3 + g * .5);
    },
    floodmace(s, t, g) {
      const A = s.th.a; limb([0, 8, 0, -20], 2.1, '#2a3a4a'); poly([-1.7, -18.6, 1.7, -18.6, 1.7, -17, -1.7, -17], '#f2c452', .8);
      poly([-7, -30.4, 7, -30.4, 7, -19.6, -7, -19.6], dk(A, .62), 0); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, -30.4, 7, 10.8); poly([-7, -30.4, 7, -30.4, 7, -19.6, -7, -19.6], null, 1.2);
      c.strokeStyle = '#dff4ff'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6.4, -23); c.quadraticCurveTo(-4.4, -25.6, -2.4, -23); c.quadraticCurveTo(-.4, -20.6, 1.6, -23); c.quadraticCurveTo(3.6, -25.6, 6.4, -23); c.stroke();
      for (const y of [-30.4, -19.6]) lineC(-7, y, 7, y, '#f2c452', 1.4); poly([-2.2, -29.4, 2.2, -29.4, 2.2, -25.6, -2.2, -25.6], '#f2c452', .8); lineC(-1, -28.2, 1, -28.2, INK, .7); lineC(0, -28.6, 0, -26.4, INK, .7);
      const y = -17 + ((t * 1.3) % 1) * 5; c.globalAlpha *= .8; ell(4.6, y, .9, 1.3, '#bfe8ff', .4); c.globalAlpha /= .8; glow(0, -25, 10 + g * 9, 'rgba(' + s.th.g + ',.9)', .3 + g * .5); ell(0, 9.4, 1.9, 1.9, '#f2c452', .9);
    },
  };
  function weapon(s, t, g, off) { (s.u && UWP[s.u] || WP[s.k] || WP.sword)(s, t, g, off); deco(s, 'wp', s, t, g, off) }
  /* 一只带棱的角：根在原点，朝上长 l，往 bend 那边弯 */
  function horn(l, w, bend, col) { c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(-w * .9 + bend * .3, -l * .6, bend, -l); c.quadraticCurveTo(w * .7 + bend * .5, -l * .5, w, 0); c.closePath(); fs(col, 1.1); c.strokeStyle = 'rgba(90,70,40,.45)'; c.lineWidth = .7; for (const k of [.18, .38, .58, .76]) { c.beginPath(); c.moveTo(-w * (1 - k) + bend * k * k, -l * k); c.lineTo(w * (1 - k) + bend * k * k * 1.1, -l * k - .6); c.stroke() } }
  /* 一条蛇颈一只头：从原点朝 ang 伸出 l */
  function snake(ang, l, col, eye) { c.save(); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-2.2, -l * .5, 0, -l); c.strokeStyle = INK; c.lineWidth = 3.6; c.lineCap = 'round'; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.9; c.stroke(); poly([-2.1, -l + .6, -1.7, -l - 2.2, 0, -l - 4.2, 1.7, -l - 2.2, 2.1, -l + .6], col, 1); ell(0, -l - 1.5, .7, .7, eye, 0); c.restore() }
  /* 盾跟着手里那件兵器走（剑和盾、槌和盾是一件装备） */
  function shield(s, t) {
    const e = s.se, k = s.off, c3 = s.c3, u = s.u;
    const kite = () => { c.beginPath(); c.moveTo(-6.4, -8.5); c.quadraticCurveTo(0, -10.5, 6.4, -8.5); c.quadraticCurveTo(7, 2, 0, 10.5); c.quadraticCurveTo(-7, 2, -6.4, -8.5); c.closePath() };
    if (USHD[u]) { USHD[u](s, t); return }      /* 团本紫装（卯）：兽面盾 */
    if (u === 'golemblade') { /* 一块石板，中间嵌着青晶 */ poly([-6.6, -8, -1, -10.4, 6.4, -8.4, 7.4, .6, 2, 10.4, -5.4, 6.4, -7.4, -1], s.c1, 1.3); T('M-6.6 -8L-2 -3 -5.4 6.4M6.4 -8.4L3 -3 7.4 .6', 'rgba(0,0,0,.4)', .9); fr(0, 0, 1); gem(.4, .4, 2.6, 3.6, s.c3, .8); glow(.4, .4, 8, 'rgba(120,220,255,.8)', .5 + .15 * Math.sin(t * 2.2)); return }
    if (u === 'riftsword' || u === 'wolfmace') { /* 蒙着灰狼皮的圆盾，三道爪痕 */ fr(0, 0, 1); ell(0, 0, 8.4, 9.4, s.c4, 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = u === 'wolfmace' ? s.c3 : '#5a5f66'; c.lineWidth = 1.2; c.stroke(); for (const dx of [-2.6, 0, 2.6]) { T('M' + (dx - 1) + ' -4.6Q' + (dx + .6) + ' 0 ' + (dx + 1) + ' 4.6', INK, 2.2); T('M' + (dx - 1) + ' -4.6Q' + (dx + .6) + ' 0 ' + (dx + 1) + ' 4.6', u === 'wolfmace' ? '#ffe070' : '#e8e0d0', .9) } return }
    if (u === 'sealmace') { ell(0, 0, 8.4, 9.4, s.c1, 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = s.c3; c.lineWidth = 1.3; c.stroke(); poly([-1.9, -8.6, 1.9, -8.6, 1.9, 8.6, -1.9, 8.6], s.c4, .9); for (const y of [-5.4, -2.7, 0, 2.7, 5.4]) lineC(-1, y, 1, y, s.c3, .8); return }
    if (s.th && (u || s.q >= 2)) { /* 首领味道的盾：底色和纹用它的两种颜色 */ const A = s.th.a, B = s.th.b; ell(0, 0, 8.4, 9.4, s.thk === 'baisuo' ? '#7a5230' : dk(A, .7), 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = '#f2c452'; c.lineWidth = 1.2; c.stroke(); if (s.thk === 'baisuo') { c.save(); c.translate(-1.6, 5); c.rotate(.2); horn(10.5, 2.2, 3.4, A); c.restore() } else { c.save(); c.beginPath(); c.ellipse(0, 0, 6.4, 7.4, 0, -PI / 2, PI / 2); c.closePath(); c.fillStyle = B; c.fill(); c.restore(); lineC(0, -7.4, 0, 7.4, '#fff6e0', .9); ell(-2.8, 0, 1.2, 1.2, '#dff4ff', .5); ell(2.8, 0, 1.2, 1.2, '#ffd870', .5) } return }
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
    if (wp && wp.off === 'dagger') { c.save(); c.translate(H2[0], H2[1]); c.rotate(.9); weapon(wp, t, 0, 1); c.restore(); hand(K, A2, 1, 1) }
    else if (wp && wp.off) { c.save(); c.translate(H2[0] + 3.5, H2[1] - 1); fr(0, 0, 1); shield(wp, t); fr(0, 0, 1); deco(wp, 'shd', wp, t); c.restore() }
    if (isBow) { c.save(); c.translate(H2[0], H2[1]); c.rotate(lerp(.32, 0, bowK)); weapon(wp, t, draw_); c.restore(); hand(K, A2, 1, 1) }
    arm(K, A1, 0); pauldron(K, SH1); deco(G.chest, 'paul', G.chest, K, SH1[0] - 2.2, SH1[1] + 1.6);
    if (wp && !isBow) { c.save(); c.translate(H1[0], H1[1]); c.rotate(wa); weapon(wp, t, gk); c.restore() }
    hand(K, A1, 0);
  }
  /* ================= 团本紫装（帮手「卯」，2026-12-15） =================
     幽都狱四凶（梼杌、穷奇、浑沌、饕餮）掉的紫装，一件一种画法（画法名 u 就写装备 id）。样子照 15_raid.js 里每件的 d 和 RAID_THEME（主题色、标志物）；
     背包图标在 33_icon.js 的 ITEM_ART 末尾「团本紫装」一段，两处一套颜色、一套标志物。
     比蓝装华丽一档：轮廓更大（獠牙、兽角、小翼、大披风、飘带）、层次更多（叠片、描金、回纹）、带一点会动的光（刃上走过一道流光、紫晶一明一暗、飘带和羽毛飘）。
     穿齐了是一套：每件都有「幽都」的两样东西——一道描金、一粒会呼吸的紫晶（ygem）；不管四凶哪一只掉的，凑一身都对得上。
     东土的人穿：剑是青铜大刀、盾是圆的，胸甲是札甲，袍子是交领、肩上是云肩（s.E 为 1）。
     挂进旧流程的地方都是单独一行（搜「团本紫装（卯）」）：spec、headMeta、hand、leg、boot、flaps、skirt（下裳、下摆）、back（披风、远侧肩）、arm、pauldron、shield。
     给以后的团本紫装加设计：WEAR_U 加一行 id: { u: id, pal: [主, 暗, 饰, 第四色], x: {盖掉算出来的几项，比如 cape 披风、acc 披风色} }，再按部位往下面同名的表里加画法：
       头 UHEAD + UHM（盖不盖头发、头顶留多高）｜胸 UCH（ph 0 胸口、1 外面）+ UPAUL 肩 + UBACK 远侧肩 + UCAPE 披风 + UARM 袖口 + USKIRT 袍子下摆
       手 UHAND（小臂）+ UHAND2（拳头上面）｜腿 ULEG（腿）+ UFLAP（腰下的裙甲）+ UPAN（长袍里的下裳）｜鞋 UBOOT｜兵器 UWP + USHD（盾） */
  const YG = '#f2c452', YGD = '#a8782a', VIO = '#c58cff';
  const TWC = { iron: '#5d636b', ironD: '#3b4047', rust: '#a8442a', tusk: '#ecdcae', tuskD: '#bba070', link: '#4a4f57', linkF: '#2a2d32', hide: '#b0652e', hideD: '#6e3a1a', stripe: '#1c1816', hemp: '#8e887c', hempD: '#5e5950', ochre: '#7a4628', fur: '#ecd6a4' };      // 梼杌：铁灰、锈红；獠牙、虎足、断开的狱门铁链
  const QQC = { bk: '#263644', bkD: '#151f29', bkL: '#4a6880', wh: '#eef4f4', teal: '#58a0b0' };                                                                       // 穷奇：青黑、风白；翼羽、硬毛、旋风纹
  const HDC = { red: '#d03a24', redD: '#82180f', redL: '#ff8a50', ink: '#18151c', inkL: '#3a3542' };                                                                   // 浑沌：丹红、墨黑；无面的圆团、四只小翼、飘带
  const TTC = { horn: '#6a9878', brz: '#4f7d62', brzD: '#2c4a3a', brzL: '#86b894', blood: '#b01c1c', bloodL: '#e2452e', gilt: '#c09a50', giltL: '#ecd08a', tooth: '#f4ecd8', hide: '#2f4a38' };      // 饕餮：青铜绿、血红；兽面纹、巨口獠牙、鼎
  Object.assign(WEAR_U, {
    r1_hands: { u: 'r1_hands', pal: [TWC.hemp, TWC.hempD, YG, TWC.rust] }, r1_hands2: { u: 'r1_hands2', pal: [TWC.hide, TWC.hideD, YG, TWC.rust] }, r1_hands3: { u: 'r1_hands3', pal: [TWC.iron, TWC.ironD, YG, TWC.rust] },
    r1_feet: { u: 'r1_feet', pal: [TWC.ochre, '#4a2a16', YG, TWC.rust] }, r1_feet2: { u: 'r1_feet2', pal: [TWC.hide, TWC.hideD, YG, TWC.rust] }, r1_feet3: { u: 'r1_feet3', pal: [TWC.iron, TWC.ironD, YG, TWC.rust] },
    r2_legs: { u: 'r2_legs', pal: [QQC.bk, QQC.bkD, QQC.wh, QQC.teal] }, r2_legs2: { u: 'r2_legs2', pal: [QQC.bk, QQC.bkD, QQC.wh, QQC.teal] }, r2_legs3: { u: 'r2_legs3', pal: [QQC.bk, QQC.bkD, QQC.wh, YG], x: { pants: QQC.bkD, pantsF: '#10171e' } },
    r2_bow: { u: 'r2_bow', pal: [QQC.bk, QQC.bkD, QQC.wh, YG] }, r2_dagger: { u: 'r2_dagger', pal: ['#3c5062', QQC.bkD, QQC.wh, QQC.teal] },
    r3_head: { u: 'r3_head', pal: [HDC.red, HDC.redD, YG, HDC.ink] }, r3_head2: { u: 'r3_head2', pal: [HDC.red, HDC.redD, YG, HDC.ink] }, r3_head3: { u: 'r3_head3', pal: [HDC.ink, HDC.inkL, HDC.red, YG] },
    r3_staff: { u: 'r3_staff', pal: [HDC.red, HDC.redD, YG, HDC.ink] },
    r4_chest: { u: 'r4_chest', pal: [TTC.brz, TTC.brzD, TTC.blood, TTC.gilt], x: s => ({ cape: s.E ? 0 : 3, acc: TTC.blood }) },
    r4_chest2: { u: 'r4_chest2', pal: [TTC.hide, '#1a2c20', TTC.gilt, TTC.blood], x: { acc: TTC.blood } },
    r4_chest3: { u: 'r4_chest3', pal: [TTC.brz, TTC.brzD, TTC.gilt, TTC.blood], x: { cape: 3, acc: TTC.blood } },
    r4_sword: { u: 'r4_sword', pal: [TTC.brz, TTC.brzD, TTC.gilt, TTC.blood] }, r4_mace: { u: 'r4_mace', pal: [TTC.brz, TTC.brzD, TTC.gilt, TTC.blood] },
  });

  /* —— 紫装用的小零件 —— */
  const frac = v => v - Math.floor(v);
  const dirA = A => { const dx = A[4] - A[2], dy = A[5] - A[3], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; return { ux, uy, nx: -uy, ny: ux, a: Math.atan2(uy, ux) } };
  /* 幽都紫晶：每件团本紫装都嵌一粒，一明一暗地呼吸 */
  function ygem(x, y, r, t, far) { const b = .5 + .5 * Math.sin(t * 2.3 + x * .21 + y * .13); if (!far) glow(x, y, r * 3.4, 'rgba(190,120,255,.9)', .22 + .3 * b); poly([x, y - r * 1.35, x + r, y, x, y + r * 1.35, x - r, y], far ? '#7a52a8' : VIO, .7); if (!far) poly([x, y - r * 1.35, x + r * .45, y - r * .35, x, y - r * .1, x - r * .45, y - r * .3], 'rgba(255,255,255,' + (.45 + .35 * b).toFixed(2) + ')', 0) }
  /* 走过刃面的一道流光：path() 描出刃的形状，斜斜的一道光从 y0 走到 y1，两秒多一趟 */
  function sheen(path, y0, y1, t, rgb, w) { const k = frac(t * .38 + .2) * 1.6; if (k > 1) return; const y = lerp(y0, y1, k), a = Math.sin(k * PI); c.save(); path(); c.clip(); c.transform(1, -.32, 0, 1, 0, 0); const g = c.createLinearGradient(0, y - w, 0, y + w); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(.5, 'rgba(' + rgb + ',' + (.85 * a).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-40, y - w, 80, w * 2); c.restore() }
  /* 一节一节的铁链：从 (x,y) 朝 ang 排 n 节；broken：最后一节崩断，断口锈红、冒一点火星 */
  function chainL(x, y, ang, n, col, rust, broken, far, t, k) {
    k = k || 1; const ux = Math.cos(ang), uy = Math.sin(ang), st = 2.45 * k; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const cx = x + ux * st * (i + .5), cy = y + uy * st * (i + .5), last = broken && i === n - 1;
      c.save(); c.translate(cx, cy); c.rotate(ang); c.scale(k, k);
      if (i % 2 && !last) { c.beginPath(); c.moveTo(-1.8, 0); c.lineTo(1.8, 0); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.2; c.stroke() }
      else { c.beginPath(); c.ellipse(0, 0, 1.9, 1.3, 0, last ? .8 : 0, last ? TAU - .25 : TAU); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.05; c.stroke(); if (!far && !last) { c.fillStyle = rust; c.beginPath(); c.arc(-.9, .7, .55, 0, TAU); c.fill() } }
      if (last) { c.fillStyle = rust; c.beginPath(); c.arc(1.5, .85, .85, 0, TAU); c.fill(); if (!far) glow(1.6, .9, 3.4, 'rgba(255,110,50,.9)', .3 + .25 * Math.sin(t * 5 + x)) }
      c.restore();
    }
  }
  /* 一颗弯獠牙：根在 (x,y)，朝 ang 长 l，根宽 w；bend 1 往（朝 ang 看的）左手边弯，-1 往右 */
  function tuskP(x, y, ang, l, w, col, colD, bend) {
    const b = bend === undefined ? 1 : bend, out = () => { c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(l * .6, -w * .8 - b * l * .1, l, -b * l * .3); c.quadraticCurveTo(l * .5, w * .6 - b * l * .06, 0, w); c.closePath() };
    c.save(); c.translate(x, y); c.rotate(ang); out(); c.fillStyle = col; c.fill();
    if (colD) { c.beginPath(); c.moveTo(0, w * .2); c.quadraticCurveTo(l * .55, w * .3 - b * l * .08, l * .96, -b * l * .29); c.quadraticCurveTo(l * .5, w * .6 - b * l * .06, 0, w); c.closePath(); c.fillStyle = colD; c.fill() }
    out(); fs(null, .85); c.restore();
  }
  /* 一只弯爪：根在 (x,y)，朝 ang，爪尖往下勾 */
  function clawP(x, y, ang, l, col, w) { w = w || 1.1; c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -w); c.quadraticCurveTo(l * .75, -w * 1.1, l, l * .38); c.quadraticCurveTo(l * .55, w * .3, 0, w); c.closePath(); fs(col, .8); c.restore() }
  /* 一根硬毛：根在 (x,y)，朝 ang 长 l */
  function quillP(x, y, ang, l, col, w) { w = w || .75; const ux = Math.cos(ang), uy = Math.sin(ang); poly([x - uy * w, y + ux * w, x + ux * l, y + uy * l, x + uy * w, y - ux * w], col, .6) }
  /* 一只小翼：几片羽从 (x,y) 呈扇形朝 ang 展开，长 l；flap 让它扇 */
  function wingP(x, y, ang, l, col, edge, n, t, flap) {
    n = n || 3; c.save(); c.translate(x, y); c.rotate(ang + (flap ? Math.sin(t * 5.2 + x * .3) * .13 : 0));
    for (let i = n - 1; i >= 0; i--) { const m = (n - 1) * .5, a = (i - m) * .36, ll = l * (1 - Math.abs(i - m) * .2); c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, -1.3); c.quadraticCurveTo(ll * .55, -ll * .24, ll, 0); c.quadraticCurveTo(ll * .6, ll * .14, 0, 1.3); c.closePath(); fs(i % 2 ? dk(col, .78) : col, .85); if (edge) { c.beginPath(); c.moveTo(ll * .42, -ll * .15); c.quadraticCurveTo(ll * .8, -ll * .08, ll, 0); c.strokeStyle = edge; c.lineWidth = .8; c.stroke() } c.restore() }
    c.restore();
  }
  /* 旋风纹：一个往里收的小涡卷 */
  function swirlP(x, y, r, col, lw, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i * .42, rr = r * (1 - i / 24); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) } c.strokeStyle = col; c.lineWidth = lw || .8; c.lineCap = 'round'; c.stroke(); c.restore() }
  /* 飘带：根在 (x,y)，往后（-x，转 ang）飘出 l，宽 w；ph 错开相位，droop 往下垂多少。返回带尾的位置 */
  function ribbonP(x, y, l, w, t, col, edge, ph, droop, ang) {
    const n = 9, Q = [], dr = droop === undefined ? .45 : droop, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0);
    for (let i = 0; i <= n; i++) { const k = i / n, lx = -l * k, ly = dr * l * k * k + Math.sin(t * 3.1 - k * 4.4 + (ph || 0)) * 2.4 * k; Q.push([x + lx * ca - ly * sa, y + lx * sa + ly * ca]) }
    const W = i => w * (1 - i / n * .35) / 2, N = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l2 = Math.hypot(dx, dy) || 1; return [-dy / l2, dx / l2] };
    c.beginPath(); for (let i = 0; i <= n; i++) { const [nx, ny] = N(i), h = W(i); i ? c.lineTo(Q[i][0] + nx * h, Q[i][1] + ny * h) : c.moveTo(Q[i][0] + nx * h, Q[i][1] + ny * h) } for (let i = n; i >= 0; i--) { const [nx, ny] = N(i), h = W(i); c.lineTo(Q[i][0] - nx * h, Q[i][1] - ny * h) } c.closePath(); fs(col, .9);
    if (edge) { c.beginPath(); Q.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.strokeStyle = edge; c.lineWidth = .7; c.stroke() }
    return Q[n];
  }
  /* 一根两头粗细不同的弯东西（兽角）：沿三次曲线 p = [x0,y0, c1x,c1y, c2x,c2y, x1,y1] 从 w0 收到 w1；rings 在哪几处描一道箍 */
  function taper(p, w0, w1, col, lw, rings, rcol, tip) {
    const n = 16, L = [], R = [];
    for (let i = 0; i <= n; i++) { const k = i / n, a = 1 - k, x = a * a * a * p[0] + 3 * a * a * k * p[2] + 3 * a * k * k * p[4] + k * k * k * p[6], y = a * a * a * p[1] + 3 * a * a * k * p[3] + 3 * a * k * k * p[5] + k * k * k * p[7], dx = 3 * a * a * (p[2] - p[0]) + 6 * a * k * (p[4] - p[2]) + 3 * k * k * (p[6] - p[4]), dy = 3 * a * a * (p[3] - p[1]) + 6 * a * k * (p[5] - p[3]) + 3 * k * k * (p[7] - p[5]), l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, k); L.push([x - dy / l * w, y + dx / l * w]); R.push([x + dy / l * w, y - dx / l * w]) }
    const out = () => { c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath() };
    out(); c.fillStyle = col; c.fill();
    if (tip) { const i0 = Math.round(n * .68); c.beginPath(); for (let i = i0; i <= n; i++) i > i0 ? c.lineTo(L[i][0], L[i][1]) : c.moveTo(L[i][0], L[i][1]); for (let i = n; i >= i0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fillStyle = tip; c.fill() }
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = .8; c.beginPath(); for (let i = 1; i < n - 2; i++) { const mx = L[i][0] * .7 + R[i][0] * .3, my = L[i][1] * .7 + R[i][1] * .3; i > 1 ? c.lineTo(mx, my) : c.moveTo(mx, my) } c.stroke();
    if (rings) for (const k of rings) { const i = Math.round(k * n); lineC(L[i][0], L[i][1], R[i][0], R[i][1], rcol || 'rgba(0,0,0,.35)', .9) }
    out(); fs(null, lw === undefined ? 1.1 : lw);
  }
  /* 一排回纹（云雷纹）：从 x0 到 x1、在 y 上，每格 h */
  function leiwen(x0, x1, y, h, col, lw) { c.strokeStyle = col; c.lineWidth = lw || .7; c.lineCap = 'butt'; for (let x = x0; x + h <= x1 + .01; x += h) { const q = h * .38, m = x + h * .5; c.beginPath(); c.moveTo(m - q, y + q); c.lineTo(m - q, y - q); c.lineTo(m + q, y - q); c.lineTo(m + q, y + q * .35); c.lineTo(m - q * .15, y + q * .35); c.lineTo(m - q * .15, y - q * .1); c.stroke() } c.lineCap = 'round' }
  /* 盘成一圈的兽角（像羊角那样卷）：圈心 (x,y)、外圈半径 R、根宽 w0；从后下方起，翻过顶、在前面往里卷；rcol 一道道角棱 */
  function coilHorn(x, y, R, w0, col, rcol) {
    const n = 30, L = [], Q = [];
    for (let i = 0; i <= n; i++) { const k = i / n, a = PI * .8 + k * PI * 1.75, rr = R * (1 - k * .6), w = w0 * (1 - k * .8); L.push([x + Math.cos(a) * (rr + w), y + Math.sin(a) * (rr + w)]); Q.push([x + Math.cos(a) * (rr - w), y + Math.sin(a) * (rr - w)]) }
    c.beginPath(); L.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = n; i >= 0; i--) c.lineTo(Q[i][0], Q[i][1]); c.closePath(); fs(col, 1.2);
    c.strokeStyle = rcol; c.lineWidth = .8; for (let i = 3; i < n - 2; i += 3) { c.beginPath(); c.moveTo(L[i][0], L[i][1]); c.lineTo(Q[i][0], Q[i][1]); c.stroke() }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .9; c.beginPath(); for (let i = 2; i < n * .6; i++) { const mx = L[i][0] * .68 + Q[i][0] * .32, my = L[i][1] * .68 + Q[i][1] * .32; i > 2 ? c.lineTo(mx, my) : c.moveTo(mx, my) } c.stroke();
  }
  /* 饕餮面：正面的兽面纹，中心 (x,y)、k 倍（宽约 ±6.6k、高约 -5.6k～6k）。o：base 底、line 卷角和鼻梁、eye 眼、pupil 眼珠、open 张着嘴（口里一线血红 red、两排牙 tooth） */
  function ttMask(x, y, k, o, t) {
    c.save(); c.translate(x, y); c.scale(k, k); const lw = 1 / k;
    if (o.base) { c.beginPath(); c.moveTo(-6.2, -3.4); c.quadraticCurveTo(0, -5.8, 6.2, -3.4); c.quadraticCurveTo(7, 1.4, 4.6, 4.8); c.quadraticCurveTo(0, 7.4, -4.6, 4.8); c.quadraticCurveTo(-7, 1.4, -6.2, -3.4); c.closePath(); fs(o.base, 1.1 * lw) }
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .9, -2.8); c.bezierCurveTo(sg * 2.6, -5.8, sg * 6.8, -5.6, sg * 6.5, -2.4); c.bezierCurveTo(sg * 6.3, -.3, sg * 3.7, -.7, sg * 4.1, -2.4); c.bezierCurveTo(sg * 4.4, -3.4, sg * 5.6, -3.1, sg * 5.3, -2.2); c.strokeStyle = INK; c.lineWidth = 2.7 * lw; c.lineCap = 'round'; c.stroke(); c.strokeStyle = o.line; c.lineWidth = 1.3 * lw; c.stroke() }
    for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1.1, -.7); c.quadraticCurveTo(sg * 2.5, -2.3, sg * 3.9, -.5); c.quadraticCurveTo(sg * 2.5, .5, sg * 1.1, -.7); c.closePath(); fs(o.eye, .9 * lw); ell(sg * 2.55, -.8, .62, .78, o.pupil || INK, 0); ell(sg * 2.55 + .25, -1.05, .22, .22, '#fff', 0) }
    poly([-.75, -3.3, .75, -3.3, 1.1, .8, 0, 1.5, -1.1, .8], o.line, .9 * lw);
    if (o.open) {
      const mouth = () => { c.beginPath(); c.moveTo(-4.9, 1.7); c.quadraticCurveTo(0, .5, 4.9, 1.7); c.quadraticCurveTo(4.2, 6, 0, 6.2); c.quadraticCurveTo(-4.2, 6, -4.9, 1.7); c.closePath() };
      mouth(); fs(o.maw || '#2a0606', 1.1 * lw); c.save(); mouth(); c.clip();
      c.beginPath(); c.moveTo(-3.9, 3.8); c.quadraticCurveTo(0, 4.7, 3.9, 3.8); c.strokeStyle = o.red; c.lineWidth = 1.5 * lw; c.stroke(); glow(0, 4, 4.6, 'rgba(255,60,40,.9)', .3 + .2 * Math.sin((t || 0) * 3));
      for (let i = 0; i < 5; i++) { const x0 = -3.6 + i * 1.8, yt = 1.1 + .025 * x0 * x0, yb = 6.1 - .12 * x0 * x0; poly([x0 - .65, yt - .2, x0, yt + 1.5, x0 + .65, yt - .2], o.tooth, .45 * lw); if (i < 4) poly([x0 + .9 - .6, yb + .2, x0 + .9, yb - 1.3, x0 + .9 + .6, yb + .2], o.tooth, .45 * lw) }
      c.restore(); mouth(); fs(null, 1.1 * lw);
      for (const sg of [-1, 1]) poly([sg * 3.5, 1.3, sg * 4.5, 1.6, sg * 3.9, 4.8], o.tooth, .7 * lw);
    } else { c.beginPath(); c.moveTo(-4.4, 2.4); c.quadraticCurveTo(0, 4, 4.4, 2.4); c.strokeStyle = INK; c.lineWidth = 2.4 * lw; c.stroke(); c.strokeStyle = o.line; c.lineWidth = 1.1 * lw; c.stroke(); for (const sg of [-1, 1]) poly([sg * 2.8, 2.9, sg * 3.6, 2.6, sg * 3.3, 4.6], o.tooth || '#f4ecd8', .6 * lw) }
    c.restore();
  }
  /* 大披风：外面 col、翻过来的里子 lin、下摆一道描金带回纹 trim；len 1 拖到脚跟；teeth：下摆一排白牙 */
  function bigCape(ch, K, col, lin, trim, len, teeth) {
    const { t, mv, flut, sw, hw, hipY, shY } = K, w = Math.sin(t * 2.4) * 1.7 + mv * 3.2 + flut * 2.6;
    const Ax = -hw * .1 - w * .3, Ay = lerp(hipY + 4, -2.2, len) - flut * 2, Bx = -hw - 6 - 4 * len - w * (1.2 + .6 * len), By = lerp(hipY + 3, -1.2, len) - flut * 4 * len, Mx = (Ax + Bx) / 2, My = Math.max(Ay, By) + 1.8;
    const path = () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.lineTo(sw * .32, shY + 1); c.quadraticCurveTo(hw * .3, lerp(shY, hipY, .6), Ax, Ay); c.quadraticCurveTo(Mx, My, Bx, By); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), -sw * .82, shY + 1); c.closePath() };
    path(); fs(col, 1.3); c.save(); path(); c.clip();
    c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), Bx, By); c.lineTo(Bx + 1.8, By - .6); c.quadraticCurveTo(-sw - 4.6 - w * .65, lerp(shY + 9, hipY, len), -sw * .72, shY + 2.4); c.closePath(); c.fillStyle = lin; c.fill();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; for (const k of [.35, .68]) { c.beginPath(); c.moveTo(lerp(-sw * .6, sw * .1, k), shY + 5); c.quadraticCurveTo(lerp(-sw - 3 - w, -hw, k), lerp(shY + 12, hipY + 5, len), lerp(Bx, Ax, k), lerp(By, Ay, k) - 2); c.stroke() }
    c.beginPath(); c.moveTo(Ax, Ay); c.quadraticCurveTo(Mx, My, Bx, By); c.strokeStyle = INK; c.lineWidth = 6.4; c.stroke(); c.strokeStyle = trim; c.lineWidth = 4.6; c.stroke();
    c.strokeStyle = dk(col, .55); c.lineWidth = .6; for (let i = 1; i < 9; i++) { const k = i / 9, a = 1 - k, x = a * a * Ax + 2 * a * k * Mx + k * k * Bx, y = a * a * Ay + 2 * a * k * My + k * k * By - 1.15; c.strokeRect(x - .55, y - .55, 1.1, 1.1) }
    c.restore(); path(); fs(null, 1.3);
    if (teeth) for (let i = 1; i < 6; i++) { const k = i / 6, a = 1 - k, x = a * a * Ax + 2 * a * k * Mx + k * k * Bx, y = a * a * Ay + 2 * a * k * My + k * k * By; poly([x - .9, y - .2, x, y + 2.2, x + .9, y - .2], TTC.tooth, .6) }
  }

  /* ================= 梼杌：手、鞋 ================= */
  Object.assign(UHAND, {
    /* 断锁缠手（布）：灰麻布一圈圈缠到小臂，腕口一道金箍嵌紫晶；腕上拴着一截狱门断链垂下来，断口锈红、冒一点火星 */
    r1_hands(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .1), w = 2.6 * lim;
      limb([p0[0], p0[1], hx, hy], 5.2 * lim, far ? s.caf : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.35)' : s.c2; c.lineWidth = .9; c.lineCap = 'round';
      for (let i = 1; i < 7; i++) { const k = i / 7.4, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); c.beginPath(); c.moveTo(x - d.nx * w - d.ux * 1.3, y - d.ny * w - d.uy * 1.3); c.lineTo(x + d.nx * w + d.ux * .7, y + d.ny * w + d.uy * .7); c.stroke() }
      cuffBand(A, .13, 3 * lim, INK, 3.6); cuffBand(A, .13, 2.9 * lim, s.c3, 1.9);
      if (!far) { const m = along(A, .13); ygem(m[0], m[1], .8, K.t, 1) }
      const m2 = along(A, .72); chainL(m2[0] - d.nx * w * .5, m2[1] - d.ny * w * .5, PI / 2 + .15 + Math.sin(K.t * 2.4 + (far ? 1.3 : 0)) * .3, far ? 3 : 4, far ? TWC.linkF : TWC.link, s.c4, 1, far, K.t);
    },
    /* 虎足护手（皮）：锈黄的虎皮带黑纹，袖口翻一圈虎毛，腕上一圈锈红铆钉；指尖是弯弯的黑爪、手背嵌紫晶（UHAND2） */
    r1_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .2);
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      c.strokeStyle = TWC.stripe; c.lineWidth = 1.3; c.lineCap = 'round';
      for (const k of [.36, .55, .74]) { const x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k), w = 2.7 * lim; c.beginPath(); c.moveTo(x - d.nx * w, y - d.ny * w); c.quadraticCurveTo(x - d.nx * w * .2 + d.ux * 1.6, y - d.ny * w * .2 + d.uy * 1.6, x + d.nx * w * .25, y + d.ny * w * .25); c.stroke() }
      fur(p0[0] - d.nx * 3.3 * lim, p0[1] - d.ny * 3.3 * lim, p0[0] + d.nx * 3.3 * lim, p0[1] + d.ny * 3.3 * lim, 5, 2.8, far ? '#a88a5a' : TWC.fur, -d.ux, -d.uy, .9);
      cuffBand(A, .88, 2.8 * lim, INK, 3.4); cuffBand(A, .88, 2.75 * lim, s.c4, 2);
      if (!far) { const m = along(A, .88); for (const sg of [-1, 0, 1]) ell(m[0] + d.nx * sg * 1.8 * lim, m[1] + d.ny * sg * 1.8 * lim, .55, .55, s.c3, 0) }
    },
    /* 猪牙铁拳（板）：铁灰的喇叭口护腕，两层叠片，外层刻一溜锁链纹，金沿、锈红铆钉、嵌紫晶；指节上并排四颗发黄的猪獠牙（UHAND2） */
    r1_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), w0 = 4.8 * lim, w1 = 2.8 * lim, P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .26), w0), a1 = P2([hx, hy], w1); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], far ? s.caf : s.ca, 1.2);
      const b0 = P2(along(A, .58), lerp(w0, w1, .42)); poly([b0[0], b0[1], b0[2], b0[3], a1[2], a1[3], a1[0], a1[1]], far ? dk(s.c1, .7) : lt(s.c1, .1), 1);
      if (!far) { c.strokeStyle = s.c2; c.lineWidth = .9; for (const k of [.68, .8]) { const m = along(A, k); c.save(); c.translate(m[0], m[1]); c.rotate(d.a + (k > .7 ? PI / 2 : 0)); c.beginPath(); c.ellipse(0, 0, 1.6, .85, 0, 0, TAU); c.stroke(); c.restore() } }
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 3.4); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.8);
      if (!far) { const m = along(A, .3); for (const sg of [-1, 1]) ell(m[0] + d.nx * sg * 3.1 * lim, m[1] + d.ny * sg * 3.1 * lim, .65, .65, s.c4, .5); const g = along(A, .42); ygem(g[0], g[1], .85, K.t, 1) }
    },
  });
  const UHAND2 = {
    r1_hands(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); lineC(hx - d.nx * r * .95 - d.ux * .6, hy - d.ny * r * .95 - d.uy * .6, hx + d.nx * r * .95 + d.ux * .9, hy + d.ny * r * .95 + d.uy * .9, far ? 'rgba(0,0,0,.35)' : s.c2, 1.1); if (!far) { c.save(); c.translate(hx - d.ux * .3, hy - d.uy * .3); c.rotate(d.a + PI / 2); c.beginPath(); c.ellipse(0, 0, 1.8, 1.15, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.3; c.stroke(); c.strokeStyle = '#6a7078'; c.lineWidth = 1; c.stroke(); c.restore() } },
    r1_hands2(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, -.4, .4, 1.2]) clawP(hx + d.ux * r * .55 + d.nx * k * 1.25, hy + d.uy * r * .55 + d.ny * k * 1.25, d.a + k * .12, 4.2 * K.lim, far ? '#141110' : TWC.stripe, .85); if (!far) { lineC(hx - d.nx * r * .7, hy - d.ny * r * .7, hx - d.nx * r * .1 + d.ux, hy - d.ny * r * .1 + d.uy, TWC.stripe, 1.1); ygem(hx - d.ux * .6 + d.nx * .8, hy - d.uy * .6 + d.ny * .8, .75, K.t, 1) } },
    r1_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.35, -.45, .45, 1.35]) tuskP(hx + d.ux * r * .45 + d.nx * k * 1.3, hy + d.uy * r * .45 + d.ny * k * 1.3, d.a - .25 + k * .1, 5.4 * K.lim, .95, far ? dk(TWC.tusk, .75) : TWC.tusk, far ? null : TWC.tuskD, 1) },
  };
  const UBOOT = {
    /* 傲狠布履（布）：暗赭厚布鞋、翘头、厚底描金；鞋头绣一张龇獠牙的兽面；鞋帮后头拖着一小段断链；脚腕金箍嵌紫晶 */
    r1_feet(s, K, P, far, H) {
      const L = K.lim, fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      chainL(lerp(P[2], fx, .8) - 2 * L, lerp(P[3], fy, .8), PI * .72 + Math.sin(t * 2.8 + fx * .07) * .2, 2, far ? TWC.linkF : TWC.link, s.c4, 1, far, t, .72);
      H.shaft(.72, .88, 4.9, ca); H.toe(ca, .5, 1);
      poly([fx - 3 * L, fy - 1.5, fx + 5.6 * L, fy - 1.5, fx + 6 * L, fy + .4, fx - 3.2 * L, fy + .4], '#2a1a10', 1); lineC(fx - 2.6 * L, fy - 1.6, fx + 5.4 * L, fy - 1.6, s.c3, .8);
      H.ring(.78, 2.6, INK, 3); H.ring(.78, 2.5, s.c3, 1.5);
      if (!far) { const bx = fx + 3.4 * L, by = fy - 3.1; ell(bx - .9, by, .8, .62, '#f0c860', .5); ell(bx + .9, by - .2, .7, .55, '#f0c860', .5); ell(bx - .8, by, .3, .4, INK, 0); ell(bx + 1, by - .2, .28, .36, INK, 0); lineC(bx - 1.9, by - 1.1, bx - .2, by - .9, s.c4, .8); for (const dx of [-.8, 1]) poly([bx + dx - .5, fy - 1.6, bx + dx, fy - 3.6, bx + dx + .5, fy - 1.6], TWC.tusk, .5) }
    },
    /* 难训皮靴（皮）：虎纹高筒皮靴、靴口翻毛；靴底做成兽足——靴头伸出三只黑爪；后跟翘一根短獠牙；脚腕一圈锈红铆钉嵌紫晶 */
    r1_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t, dx = fx - kx, dy = fy - ky, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      tuskP(fx - 2.4 * L, fy - 2.6, PI + .75, 5.4 * L, 1.05, far ? dk(TWC.tusk, .75) : TWC.tusk, far ? null : TWC.tuskD, -1);
      H.shaft(.36, .82, 5.2, ca); H.toe(ca, .7);
      c.strokeStyle = TWC.stripe; c.lineWidth = 1.2; c.lineCap = 'round'; for (const k of [.48, .6]) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k), w = 2.6 * L; c.beginPath(); c.moveTo(x - nx * w, y - ny * w); c.quadraticCurveTo(x + dx / l * 1.4, y + dy / l * 1.4, x + nx * w * .3, y + ny * w * .3); c.stroke() }
      { const x = fx + 1 * L, y = fy - 2.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 1.2, y - .7, x + 2.4, y + .1); c.stroke() }
      { const x = lerp(kx, fx, .36), y = lerp(ky, fy, .36); fur(x - nx * 3.1 * L, y - ny * 3.1 * L, x + nx * 3.1 * L, y + ny * 3.1 * L, 5, 2.6, far ? '#a88a5a' : TWC.fur, -dx / l, -dy / l, .9) }
      H.ring(.7, 2.6, INK, 3.2); H.ring(.7, 2.55, s.c4, 1.8);
      for (let i = 0; i < 3; i++) clawP(fx + (4.3 + i * .95) * L, fy - 2 + i * .6, .5 + i * .14, 2.9 * L, far ? '#141110' : TWC.stripe, .75);
      if (!far) { const x = lerp(kx, fx, .7), y = lerp(ky, fy, .7); for (const sg of [-1, 0, 1]) ell(x + nx * sg * 1.8 * L, y + ny * sg * 1.8 * L, .5, .5, s.c3, 0) }
    },
    /* 镇狱战靴（板）：铁灰重靴、金沿；靴面铸成虎足——三个趾节、三只短爪；脚踝锁着一圈狱门铁链，崩断的那头垂下来、断口锈红 */
    r1_feet3(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], m = far ? s.caf : s.ca, t = K.t;
      H.shaft(0, .76, 5.7, m); H.toe(m, 1.1);
      H.ring(.06, 2.95, INK, 3.4); H.ring(.06, 2.9, s.c3, 1.9); H.ring(.32, 2.8, 'rgba(0,0,0,.35)', .8);
      for (let i = 0; i < 3; i++) { const x = fx + (2.5 + i * 1.6) * L, y = fy - 2.3 + i * .4; ell(x, y, 1.15 * L, 1.5, far ? dk(s.c1, .7) : lt(s.c1, .14), .8); clawP(x + .8 * L, fy - .9, .8, 2.3 * L, far ? '#1c1e22' : '#2a2d32', .7) }
      const ax = lerp(kx, fx, .56), ay = lerp(ky, fy, .56);
      lineC(ax - 3.1 * L, ay, ax + 3.1 * L, ay + .3, INK, 3.2); lineC(ax - 3.1 * L, ay, ax + 3.1 * L, ay + .3, far ? '#22252a' : '#30343a', 2);
      if (!far) { c.strokeStyle = '#7a8088'; c.lineWidth = .7; for (const dx of [-2, 0, 2]) { c.beginPath(); c.ellipse(ax + dx * L, ay + .15, .9 * L, .55, 0, 0, TAU); c.stroke() } }
      chainL(ax - 3 * L, ay + .3, PI * .62 + Math.sin(t * 2.6 + fx * .05) * .25, 2, far ? TWC.linkF : TWC.link, s.c4, 1, far, t, .6);
      if (!far) for (const k of [.2, .42]) ell(lerp(kx, fx, k) + 1.6 * L, lerp(ky, fy, k), .55, .55, s.c4, .4);
    },
  };

  /* ================= 穷奇：腿 ================= */
  const ULEG = {
    /* 逐风长裤（布）不穿长袍时：小腿上裁成一片片羽，羽尖一抹白 */
    r2_legs(s, K, P, far) { const kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) feather(lerp(kx, fx, .5) - 1.8 + i * 1.8, lerp(ky, fy, .5), PI + (i - 1) * .3 + Math.sin(K.t * 3 + i) * .1, 6.5, 1.7, far ? s.c2 : s.c1, s.c3) },
    /* 猬毛皮裤（皮）：青黑兽皮，膝上一簇白硬毛朝前上炸开，大腿后沿一排白毛朝后；膝上一枚金钉 */
    r2_legs2(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], W = far ? '#94a4a8' : s.c3;
      for (const k of [.2, .42, .64]) quillP(lerp(P[0], kx, k) - 2.3 * lim, lerp(P[1], ky, k), PI * .8, 3.8 * lim, W, .7);
      ell(kx + .5, ky, 2.9 * lim, 2.7 * lim, far ? '#0e151b' : s.c2, 1);
      for (let i = 0; i < 5; i++) quillP(kx + 1.2, ky - .4, -1.3 + i * .37, (5.2 - Math.abs(i - 2) * .7) * lim, W, .75);
      if (!far) ell(kx + .5, ky, .9, .9, YG, .5);
    },
    /* 翼虎腿甲（板）：青黑钢的大腿甲刻白旋风纹；膝甲是一对收拢的小翅，底下一块描金的膝盖嵌紫晶 */
    r2_legs3(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3];
      limb([P[0], P[1] + 2, lerp(P[0], kx, .84), lerp(P[1], ky, .84)], 5.4 * lim, far ? s.c1f : s.c1);
      if (!far) swirlP(lerp(P[0], kx, .42) + .4, lerp(P[1], ky, .42), 1.9, s.c3, .7, 0);
      wingP(kx - .2, ky - .4, PI + .7, 6.8 * lim, far ? dk(s.c1, .7) : s.c1, far ? null : s.c3, 3, K.t);
      wingP(kx + .2, ky - .8, -PI / 2 - .5, 5.4 * lim, far ? dk(s.c1, .6) : lt(s.c1, .1), far ? null : s.c3, 3, K.t);
      ell(kx + .6, ky, 3.1 * lim, 2.9 * lim, far ? dk(s.c1, .75) : lt(s.c1, .12), 1.1);
      if (!far) { c.beginPath(); c.arc(kx + .6, ky, 2.1 * lim, PI * 1.05, PI * 1.95); c.strokeStyle = s.c4; c.lineWidth = 1; c.stroke(); ell(kx + .6, ky + .3, .8, .8, s.c4, .5) }
    },
  };
  const UFLAP = {
    /* 逐风长裤不穿长袍时：腰下一圈羽 */
    r2_legs(s, K, wy) { const { hw, leg } = K; for (let i = 0; i < 4; i++) feather(lerp(-hw * .9, hw * .8, i / 3), wy + .5, PI + (i - 1.5) * .14 + Math.sin(K.t * 2.6 + i) * .06, leg * .42, 2.1, i % 2 ? s.c2 : s.c1, s.c3) },
    /* 猬毛皮裤：两片青黑兽皮的护裙，下沿一排白硬毛朝下，金铆钉 */
    r2_legs2(s, K, wy) {
      const { hw, leg, ph, mv } = K, len = .44 * leg;
      for (let i = 0; i < 2; i++) { const x0 = lerp(-hw * .95, hw * .95, i / 2), x1 = lerp(-hw * .95, hw * .95, (i + 1) / 2), off = (i - .5) * .9 + Math.sin(ph + i) * mv * 1.2, y1 = wy + len;
        poly([x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1], i ? dk(s.c1, .86) : s.c1, 1.1);
        for (let j = 0; j < 4; j++) quillP(lerp(x0 + off, x1 + off, (j + .5) / 4), y1 - .4, PI / 2 + (j - 1.5) * .14, 3.3, s.c3, .7);
        ell((x0 + x1) / 2 + off * .5, wy + len * .4, .7, .7, YG, .5) }
    },
    /* 翼虎腿甲：三片青黑钢的裙甲，下沿收成羽尖、描白边，刻旋风纹；身后一片羽形的长甲；腰上描金、正中嵌紫晶。东土穿是札甲片、白绳编 */
    r2_legs3(s, K, wy) {
      const { hw, leg, ph, mv, t } = K, n = 3, len = .54 * leg, lam = s.k === 'lamellar';
      feather(-hw * .9, wy + 1, PI + .5 + Math.sin(ph) * mv * .1 + Math.sin(t * 2.2) * .04, len * 1.15, 2.6, s.c2, s.c3);
      for (let i = 0; i < n; i++) {
        const x0 = lerp(-hw, hw, i / n), x1 = lerp(-hw, hw, (i + 1) / n), off = (i - 1) + Math.sin(ph + i) * mv * 1.2, y1 = wy + len, xm = (x0 + x1) / 2 + off;
        poly([x0, wy + .6, x1, wy + .6, x1 + off, y1 - 2.4, xm, y1 + 1.2, x0 + off, y1 - 2.4], i % 2 ? dk(s.c1, .8) : s.c1, 1.1);
        c.strokeStyle = s.c3; c.lineWidth = .9; c.beginPath(); c.moveTo(x1 + off - .6, y1 - 2.6); c.lineTo(xm, y1 - .1); c.lineTo(x0 + off + .6, y1 - 2.6); c.stroke();
        if (lam) { c.strokeStyle = 'rgba(238,244,244,.7)'; c.lineWidth = .7; for (const v of [.3, .55]) { c.beginPath(); c.moveTo(lerp(x0, x0 + off, v) + .4, wy + len * v); c.lineTo(lerp(x1, x1 + off, v) - .4, wy + len * v); c.stroke() } }
        else swirlP(xm - off * .4, wy + len * .4, 1.5, 'rgba(238,244,244,.85)', .6, i);
      }
      lineC(-hw, wy + .9, hw, wy + .9, s.c4, 1.1); ell(0, wy + len * .28, .9, .9, s.c4, .5);
    },
  };
  const UPAN = {
    /* 逐风长裤（布）穿在长袍里：前襟里的下裳青黑，绣两个白旋风；下半截裁成一片片羽，羽尖一抹白，跟着走路飘 */
    r2_legs(s, K, px, py, wy, hemY) {
      swirlP(px(.45, .26), py(.26), 2.6, s.c3, .8, K.t * .6); swirlP(px(.64, .42), py(.42), 1.8, 'rgba(238,244,244,.7)', .7, -K.t * .5);
      for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; feather(px(u, .48), py(.48), PI + (u - .5) * .3 + Math.sin(K.t * 3.2 + i * 1.3) * .08, (py(1) - py(.48)) * 1.08, 1.9, i % 2 ? s.c2 : lt(s.c1, .1), s.c3) }
    },
  };

  /* ================= 浑沌：头 ================= */
  const UHM = { r3_head: ['hood', 1.85], r3_head2: ['helm', 1.95], r3_head3: ['helm', 2.45] };
  const flameT = (x, y, h, col, core) => { c.beginPath(); c.moveTo(x - h * .42, y + h * .2); c.quadraticCurveTo(x - h * .5, y - h * .45, x - h * .05, y - h); c.quadraticCurveTo(x + .1 * h, y - h * .4, x + h * .42, y + h * .18); c.closePath(); fs(col, .6); if (core) { c.beginPath(); c.moveTo(x - h * .18, y + h * .1); c.quadraticCurveTo(x - h * .2, y - h * .3, x - h * .03, y - h * .58); c.quadraticCurveTo(x + h * .06, y - h * .2, x + h * .18, y + h * .1); c.closePath(); c.fillStyle = core; c.fill() } };
  /* 一团丹红透光的圆球（浑沌）：没有五官，一道亮旋 */
  function hdOrb(x, y, r, t, D) { glow(x, y, r * 2.8, 'rgba(255,110,50,.9)', .3 + .15 * Math.sin(t * 2.4)); const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, '#ffd08a'); g.addColorStop(.5, '#f05a2e'); g.addColorStop(1, D || HDC.redD); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = Math.max(.7, r * .18); c.beginPath(); c.arc(x - r * .1, y - r * .07, r * .58, PI * .8, PI * 1.7); c.stroke() }
  Object.assign(UHEAD, {
    /* 无面兜帽（布）：丹红兜帽，帽尖软软地往后垂，帽沿描金；帽檐的影子压着额头，鼻梁以下蒙一层光滑的墨黑面纱（金边、下面坠一颗丹红小珠）；额前一枚金焰扣嵌紫晶；帽后垂两条会飘的舞带 */
    r3_head(s, t, B, r) {
      const A = s.c1, hx = X(0), hy = Y(0);
      for (const [dy, l, w, col, ph] of [[.14, 1.45, 3.4, s.c2, 1.6], [-.2, 1.8, 4.2, A, 0]]) { const e = ribbonP(hx - r * .92, hy + r * dy, r * l, w, t, col, ph ? null : YG, ph, .32, -.95); ell(e[0], e[1], 1.3, 1.3, YG, .7); limb([e[0], e[1] + 1, e[0] - .4, e[1] + 3.8], .9, s.c2) }
      fr(hx, hy, r);
      S('M-.92 -.72Q-1.34 -.86 -1.42 -.48Q-1.34 -.28 -1.16 -.2Z', A, 1.1);
      S(HOOD, A, 1.3); inside(HOOD, () => { dark(-1.5, -1.5, .7, 2.6, .2); c.strokeStyle = 'rgba(255,190,120,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(X(.05), Y(-.25), KX * 1.08, PI * 1.12, PI * 1.62); c.stroke() });
      c.fillStyle = 'rgba(30,8,4,.3)'; P('M1.08 -.1Q.5 -.78 -.26 -.5Q-.36 -.24 -.3 -.06Q.4 -.36 1.04 .1Z'); c.fill();
      const V = 'M-.72 .36Q.2 .5 .98 .3C.97 .7 .5 1.04 .08 1.04C-.4 1.04 -.72 .78 -.72 .36Z';
      S(V, s.c4, 1.1); inside(V, () => { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2; c.beginPath(); c.arc(X(.3), Y(.92), KX * .5, PI * 1.25, PI * 1.6); c.stroke() }); T('M-.72 .36Q.2 .5 .98 .3', YG, .9);
      limb([X(.2), Y(1.04), X(.2), Y(1.22)], .7, YG); ell(X(.2), Y(1.3), r * .09, r * .09, HDC.red, .7); glow(X(.2), Y(1.3), 3, 'rgba(255,110,50,.9)', .4);
      TI(HOODRIM, YG, 1.4);
      S('M.3 -.62Q.24 -.98 .46 -1.24Q.5 -.98 .66 -.9Q.72 -.7 .56 -.58Z', YG, .9); ygem(X(.47), Y(-.78), 1.1, t);
    },
    /* 帝江皮盔（皮）：圆鼓鼓的丹红皮盔，没有眼孔，盔面一道浑沌身上那样的亮旋；盔沿描金嵌紫晶；两侧各伸出一对墨黑小翼、翼边丹红（远侧那对从盔顶后面露出来） */
    r3_head2(s, t, B, r) {
      const A = s.c1, Kc = HDC.inkL;
      wingP(X(-.3), Y(-1.1), -PI / 2 - .85, r * .9, Kc, A, 3, t + .9, 1); wingP(X(-.56), Y(-.9), -PI / 2 - 1.3, r * .78, Kc, A, 3, t + 1.4, 1);
      const D2 = 'M-1.12 .52C-1.48 -1.74 1.42 -1.8 1.16 -.26Q1.08 -.1 .96 -.06Q.6 -.36 .1 -.4L-.5 -.36 -.54 .62Z';
      S(D2, A, 1.3);
      inside(D2, () => { dark(-1.6, -1.9, .72, 2.7, .24); c.strokeStyle = 'rgba(255,214,160,.65)'; c.lineWidth = 1.8; c.beginPath(); c.arc(X(.12), Y(-.84), KX * .55, PI * .85, PI * 1.95); c.stroke(); c.strokeStyle = 'rgba(255,244,220,.9)'; c.lineWidth = 1.1; c.beginPath(); c.arc(X(.32), Y(-1.02), KX * .22, PI * 1.1, PI * 1.85); c.stroke(); c.strokeStyle = 'rgba(120,20,10,.45)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.05), Y(-.7), KX * .72, PI * .1, PI * .6); c.stroke() });
      TI('M-.52 -.36L.1 -.4Q.6 -.36 .96 -.06', YG, 1.6); ygem(X(.34), Y(-.42), 1.1, t);
      wingP(X(-.82), Y(-.34), PI + .78, r * 1.08, Kc, A, 3, t, 1); wingP(X(-.86), Y(-.02), PI + .24, r * .88, Kc, A, 3, t + .6, 1);
    },
    /* 浑敦面盔（板）：一整块光滑的墨黑圆盔，盔面不铸眼、不铸纹，只有两道高光；眉沿一圈丹红火纹，护颊垂到下巴；两耳各两片小翼；盔顶托着一团丹红透光的小圆球（浑沌），球边也有一对小翼 */
    r3_head3(s, t, B, r) {
      const Kc = s.c1, R = s.c3, Wc = HDC.inkL;
      wingP(X(-.44), Y(-.9), -PI / 2 - 1.15, r * .84, Wc, R, 3, t + .9, 1);
      const ox = X(-.06), oy = Y(-1.66), orr = r * .26;
      wingP(ox - orr * .7, oy + 1, PI + .35, r * .52, Wc, R, 3, t + .3, 1); wingP(ox + orr * .7, oy + 1, -.35, r * .52, Wc, R, 3, t + .7, 1);
      poly([X(-.24), Y(-1.18), X(.12), Y(-1.18), X(.06), oy + orr * .7, X(-.18), oy + orr * .7], YG, .9);
      hdOrb(ox, oy, orr, t);
      const HM = 'M-1.12 .82C-1.48 -1.7 1.42 -1.76 1.14 -.2Q.6 -.5 -.1 -.46L-.46 -.4Q-.34 .3 -.5 .86Z', RIM = 'M1.14 -.2Q.6 -.5 -.1 -.46L-.46 -.4Q-.34 .3 -.5 .86';
      S(HM, Kc, 1.3);
      inside(HM, () => { dark(-1.6, -1.8, .62, 2.8, .32); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.7; c.beginPath(); c.arc(X(.06), Y(-.42), KX * .78, PI * 1.22, PI * 1.6); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.beginPath(); c.arc(X(.08), Y(-.38), KX * .6, PI * 1.7, PI * 1.92); c.stroke(); c.strokeStyle = 'rgba(208,58,36,.5)'; c.lineWidth = 1.2; c.beginPath(); c.arc(X(-.1), Y(-.5), KX * .82, PI * .55, PI * .9); c.stroke() });
      for (const [x, y, h] of [[.88, -.32, 2.1], [.52, -.46, 2.7], [.16, -.5, 2.3], [-.2, -.48, 2.7]]) flameT(X(x), Y(y) + .4, h, R, '#ffb060');
      TI(RIM, R, 1.8);
      wingP(X(-.84), Y(-.12), PI + .8, r * 1.05, Wc, R, 3, t, 1); wingP(X(-.88), Y(.22), PI + .3, r * .84, Wc, R, 3, t + .6, 1); ygem(X(-.66), Y(.06), 1.1, t);
    },
  });

  /* ================= 蜚（乙正在加的首领，2026-12-15 先照乙工作区里的 d 画好；主题：枯白、疫绿；独眼、蛇尾、枯草） ================= */
  const FEC = { bone: '#e8e2cc', boneD: '#b4ab92', boneL: '#f8f4e8', grn: '#8ee04a', grnD: '#3e8a2a', straw: '#c8b070', strawD: '#8a7444', patch: '#8a7a64' };
  Object.assign(WEAR_U, { r0_head: { u: 'r0_head', pal: [FEC.bone, FEC.boneD, FEC.grn, YG] }, r0_head2: { u: 'r0_head2', pal: [FEC.bone, FEC.boneD, FEC.grn, YG] }, r0_head3: { u: 'r0_head3', pal: [FEC.bone, FEC.boneD, FEC.grn, YG] } });
  Object.assign(UHM, { r0_head: ['hood', 1.75], r0_head2: ['helm', 1.7], r0_head3: ['helm', 2.45] });
  /* 疫目：一只碧绿的独眼，竖瞳，隔一会儿眨一下，带一圈绿光 */
  function plagueEye(x, y, w, h, t) { const b = .5 + .5 * Math.sin(t * 1.7), bl = frac(t * .23 + x * .01) > .955 ? .14 : 1; glow(x, y, w * 2.8, 'rgba(150,240,90,.9)', .3 + .25 * b); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 1.6 * bl, x + w, y); c.quadraticCurveTo(x, y + h * 1.6 * bl, x - w, y); c.closePath(); fs('#eaffd2', .8); if (bl === 1) { ell(x, y, w * .46, h * .88, FEC.grn, 0); ell(x, y, w * .13, h * .78, '#0e1c06', 0); ell(x + w * .16, y - h * .3, w * .1, w * .1, '#fff', 0) } }
  Object.assign(UHEAD, {
    /* 疫目兜帽（布）：枯白麻布兜帽、针脚粗粗的，帽沿描金；额前缝一只碧绿的独眼；帽尾拖一条蛇尾似的布带，带梢一点疫绿 */
    r0_head(s, t, B, r) {
      const A = s.c1, hx = X(0), hy = Y(0), e = ribbonP(hx - r * .9, hy - r * .3, r * 2, 3.8, t, A, s.c2, 0, .5, -1.05);
      poly([e[0] - 1.6, e[1] - 1, e[0] - 4.2, e[1] + 1.6, e[0] + .4, e[1] + 1.4], FEC.grn, .8);
      fr(hx, hy, r); S('M-.92 -.72Q-1.34 -.86 -1.42 -.48Q-1.34 -.28 -1.16 -.2Z', A, 1.1); S(HOOD, A, 1.3);
      inside(HOOD, () => { dark(-1.5, -1.5, .7, 2.6, .18); c.setLineDash([1.2, 1.4]); T('M-1.1 -.9Q-.2 -1.5 .9 -.8', 'rgba(90,80,60,.6)', .8); T('M-1.2 .2Q-1 -.6 -.5 -1.2', 'rgba(90,80,60,.6)', .8); c.setLineDash([]); poly([X(-.95), Y(-.4), X(-.6), Y(-.5), X(-.62), Y(-.1), X(-.96), Y(-.02)], 'rgba(120,110,90,.35)', .6) });
      TI(HOODRIM, YG, 1.3);
      plagueEye(X(.42), Y(-.84), r * .27, r * .13, t); for (const [a, b] of [[.08, -.98], [.18, -1.08], [.66, -1.06], [.76, -.96]]) T('M' + a + ' ' + b + 'L' + (a + (a < .4 ? -.08 : .08)) + ' ' + (b - .1), 'rgba(60,50,30,.7)', .7);
      ygem(X(-.52), Y(.52), .95, t); fringe(B);
    },
    /* 独目皮盔（皮）：白牛皮盔，几块牛皮斑，盔沿描金；正中嵌一颗独眼形的疫绿宝石；两侧垂着枯草编的流苏，拿朱绳扎着 */
    r0_head2(s, t, B, r) {
      const A = s.c1;
      for (let i = 0; i < 6; i++) { const x = X(-1.02 + i * .07), y = Y(-.2), w = Math.sin(t * 2.4 + i) * .9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 1 + w * .5, y + r * .5, x - 1.4 + w, y + r * (.95 + (i % 2) * .15)); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = i % 2 ? FEC.strawD : FEC.straw; c.lineWidth = 1.1; c.stroke() }
      S(CAP, A, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .16); for (const [x, y, a, b] of [[-.5, -1.06, .3, .18], [.55, -1.12, .22, .14], [-.1, -.7, .18, .12]]) { c.fillStyle = FEC.patch; c.beginPath(); c.ellipse(X(x), Y(y), KX * a, KX * b, .3, 0, TAU); c.fill() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(A, .86), 1.1); limb([X(-.86), Y(.1), X(-.7), Y(.06)], 1.2, RED);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', YG, 1.7);
      plagueEye(X(.38), Y(-.84), r * .3, r * .15, t); ygem(X(-.78), Y(.3), .9, t);
    },
    /* 蜚角重盔（板）：骨白色的重盔，顶上一对往外往上弯的牛角；面甲一直盖到鼻子，正中一道独眼形的绿缝透着光；盔沿描金、铆钉 */
    r0_head3(s, t, B, r) {
      const A = s.c1, D = s.c2;
      taper([X(.2), Y(-1.2), X(.6), Y(-1.7), X(1.2), Y(-1.8), X(1.1), Y(-2.42)], r * .22, .35, dk(A, .82), 1, [.3, .55], dk(D, .8), FEC.boneD);
      const HM = 'M-1.1 .76C-1.46 -1.66 1.42 -1.74 1.12 .02Q1.06 .34 .9 .5L-.44 .54L-.5 .8Z';
      S(HM, A, 1.3); inside(HM, () => { dark(-1.6, -1.8, .66, 2.8, .2); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.06), Y(-.4), KX * .8, PI * 1.24, PI * 1.58); c.stroke(); T('M-.44 -.42Q.3 -.52 1.1 -.26', 'rgba(0,0,0,.3)', 1); T('M-.44 .54L-.46 -.42', 'rgba(0,0,0,.3)', 1) });
      T('M1.12 .02Q1.06 .34 .9 .5L-.44 .54', YG, 1.3); for (const [x, y] of [[-.3, .36], [.9, .3], [-.3, -.2]]) dot(x, y, .55, YG, .4);
      plagueEye(X(.42), Y(.06), r * .34, r * .1, t);
      taper([X(-.66), Y(-.9), X(-1.4), Y(-1.04), X(-1.9), Y(-1.5), X(-1.6), Y(-2.2)], r * .25, .35, A, 1.1, [.3, .55], D, FEC.boneD);
      ygem(X(-.64), Y(.14), 1.05, t);
    },
  });

  /* ================= 饕餮：胸（连肩、披风、袖口、下摆） ================= */
  const ttK = (K, wy) => Math.min(K.sw / 8.4, (wy - K.shY) / 15);
  Object.assign(UCH, {
    /* 饕餮纹袍（布）：青铜绿长袍，胸前一大张血红的饕餮兽面纹（描金的卷角、金眼）；领口描金；东土是交领。袖口滚鼎耳边（UARM）、下摆描金回纹（USKIRT）、肩上（UPAUL）、西陆带血红大披风 */
    r4_chest(s, K, wy, ph) {
      if (ph) { ygem(K.hw * .2, wy - .8, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .2); lite(.3, -.3, .28, 1.6, .08);
      T('M.1 .4L.14 1', TTC.gilt, 1.2); for (const v of [.62, .8]) T('M-1 ' + v + 'Q0 ' + (v + .05) + ' 1 ' + v, 'rgba(176,28,28,.55)', .9);
      const yk = s.E ? 'M-1.2 -.2L1.2 -.2 1.2 .3Q.95 .5 .7 .36Q.45 .56 .2 .38Q0 .6 -.2 .4Q-.45 .56 -.7 .38Q-.95 .52 -1.2 .32Z' : 'M-1.2 -.2L1.2 -.2 1.2 .34L.84 .48 .56 .34 .3 .54 .05 .36 -.2 .54 -.46 .36 -.72 .52 -1.2 .34Z';
      S(yk, TTC.blood, 1.1); inside(yk, () => { c.save(); c.translate(0, -2.2); P(yk); c.strokeStyle = TTC.gilt; c.lineWidth = 1; c.stroke(); c.restore() });
      ttMask(X(.06), Y(.16), ttK(K, wy) * .56, { line: TTC.giltL, eye: TTC.giltL, pupil: INK, tooth: TTC.tooth }, K.t);
      if (s.E) collarY(s, K, wy, TTC.gilt, 2);
    },
    /* 兽面皮甲（皮）：深绿兽皮甲，两条交叉的皮带钉青铜钉；前胸钉一块青铜饕餮面，两根獠牙从面下伸出来、盖过腰带（ph 1） */
    r4_chest2(s, K, wy, ph) {
      const k = ttK(K, wy);
      if (ph) { for (const sg of [-1, 1]) tuskP(X(.1) + sg * 2.2 * k, Y(.56), PI / 2 - sg * .18, 7.4 * k, 1.15 * k, TTC.tooth, '#cdbf9e', sg); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .22);
      T('M.1 .12L.12 1', 'rgba(0,0,0,.4)', 1);
      for (const d of ['M-.92 .08L.82 .92', 'M.74 .06L-.86 .94']) { T(d, INK, 3.4); T(d, '#3e2a1c', 2) }
      for (const [x, y] of [[-.6, .23], [-.25, .4], [.45, .72], [.4, .23], [-.4, .78]]) dot(x, y, .7, TTC.giltL, .4);
      ttMask(X(.1), Y(.38), k * .64, { base: TTC.brz, line: TTC.giltL, eye: TTC.giltL, pupil: TTC.blood, tooth: TTC.tooth }, K.t);
      ygem(X(.1), Y(.14), .9, K.t);
    },
    /* 吞天胸甲（板）：青铜重甲，整片胸甲铸成张开的饕餮巨口——一对卷角、两只金眼、口里一线血红、两排白牙；领口一道描金护颈，腰上兽面扣嵌紫晶（ph 1）。东土穿是札甲：一排排甲片、朱绳 */
    r4_chest3(s, K, wy, ph) {
      const { sw, shY, hw } = K;
      if (ph) { c.beginPath(); c.moveTo(-sw * .62, shY + 1.4); c.quadraticCurveTo(0, shY + 4.8, sw * .56, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = TTC.gilt; c.lineWidth = 2.1; c.stroke(); ell(hw * .2, wy - .7, 2.6, 2.3, s.c2, 1); ygem(hw * .2, wy - .8, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .24); lite(.28, -.3, .3, 1.6, .1);
      if (s.E) { const y0 = shY + 2.5; c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .8; for (let yy = y0; yy < wy; yy += 3.4) { c.beginPath(); c.moveTo(-sw, yy); c.lineTo(sw, yy); c.stroke(); for (let xx = -sw + (((yy - y0) / 3.4 | 0) % 2 ? 1.6 : 0); xx < sw; xx += 3.2) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 3.4); c.stroke() } } for (const x of [-.78, .74]) T('M' + x + ' .1L' + x + ' 1', '#b8321f', 1.1) }
      else { T('M-1 .84Q0 .92 1 .84', 'rgba(0,0,0,.45)', .9); T('M-1 .94Q0 1.02 1 .94', s.c3, .9) }
      ttMask(X(.08), Y(.44), ttK(K, wy), { base: s.c2, line: TTC.giltL, eye: TTC.giltL, pupil: s.c4, open: 1, red: TTC.bloodL, tooth: TTC.tooth }, K.t);
    },
  });
  const UPAUL = {
    /* 饕餮纹袍：胸前那片血红的兽面纹披领搭到肩上——描金边，下沿一瓣瓣（东土是如意云头，西陆是尖角），肩头一枚金饰 */
    r4_chest(ch, K, px, py) {
      const lim = K.lim, d = ch.E ? 'M-5.6 -3.2Q0 -5.8 5.2 -3.6L5.8 1Q4.4 3.4 2.6 1.8Q1.4 4.6 -.4 2.6Q-2 4.8 -3.4 2.4Q-5 3.6 -5.9 1.2Z' : 'M-5.6 -3.2Q0 -5.8 5.2 -3.6L5.8 1.2 3.8 2.8 2.4 1.4 .6 3.6 -1.2 1.6 -3 3.4 -4.4 1.6 -5.9 2.2Z';
      fr(px, py + .6, lim); S(d, TTC.blood, 1.2); fr(px, py, lim * .82); T(d, TTC.gilt, .9);
      fr(px, py, lim); dot(0, -1.4, 1.5, TTC.giltL, .7); dot(0, -1.4, .6, TTC.blood, 0);
    },
    /* 兽面皮甲：肩上一圈黑兽毛，压一块皮肩甲、一枚青铜圆片，圆片上翘一根金尖角 */
    r4_chest2(ch, K, px, py) {
      const lim = K.lim;
      fur(px - 5.2 * lim, py - .6, px + 4 * lim, py - 1.8, 6, 2.8, '#2e2620', 0, -1, .9);
      ell(px, py, 4.6 * lim, 3.5 * lim, ch.c2, 1.2);
      taper([px - .6, py - 1.2, px - 1.4, py - 4.6 * lim, px - 3.6 * lim, py - 6.8 * lim, px - 5.4 * lim, py - 8.4 * lim], 1.5 * lim, .25, TTC.giltL, 1, [.3], YGD);
      ell(px - .2, py - .1, 2.8 * lim, 2.4 * lim, TTC.brz, 1); c.beginPath(); c.arc(px - .2, py - .1, 1.9 * lim, PI * 1.05, PI * 1.9); c.strokeStyle = TTC.giltL; c.lineWidth = .8; c.stroke(); ell(px - .2, py - .1, .8, .8, TTC.giltL, .5);
    },
    /* 吞天胸甲：肩甲上长出一只饕餮那样的兽角——从肩后头往后上方拱出去、角尖往下卷成一个圈；底下压两层描金、刻回纹的青铜肩甲 */
    r4_chest3(ch, K, px, py) {
      const L = K.lim;
      taper([px - 2.6 * L, py - .6, px - 7 * L, py - 3.6 * L, px - 12 * L, py - 2.4 * L, px - 15.6 * L, py - 7.4 * L], 2.8 * L, .35, TTC.horn, 1.2, [.22, .42], TTC.brzD, TTC.giltL);
      ell(px + .6, py + 3.4, 5.2 * L, 3.2 * L, ch.c2, 1.1); c.beginPath(); c.ellipse(px + .6, py + 3.4, 5.2 * L - 1.1, 3.2 * L - 1, 0, .1, PI - .1); c.strokeStyle = TTC.gilt; c.lineWidth = .9; c.stroke();
      ell(px, py + .4, 6.4 * L, 4.4 * L, ch.c1, 1.3); c.beginPath(); c.ellipse(px, py + .4, 6.4 * L - 1.2, 4.4 * L - 1.2, 0, PI, TAU); c.strokeStyle = TTC.gilt; c.lineWidth = 1.3; c.stroke();
      leiwen(px - 4.6 * L, px + 4.6 * L, py + 2.2, 1.85, 'rgba(236,208,138,.8)', .6); ttMask(px + .2, py - .6, .3 * L, { base: TTC.brzD, line: TTC.giltL, eye: TTC.giltL, pupil: TTC.blood }, K.t);
    },
  };
  const UBACK = {
    /* 吞天胸甲：远侧肩上那只兽角从身后往上翘、角尖卷成圈，露在头后面 */
    r4_chest3(ch, K) { const { sw, shY, lim } = K, L = lim, bx = -sw * .86, by = shY + 1.5; taper([bx + 1, by + 1, bx - 1.4 * L, by - 6.5 * L, bx - 7.4 * L, by - 8.6 * L, bx - 8.6 * L, by - 15.4 * L], 2.6 * L, .35, dk(TTC.horn, .8), 1.1, [.22, .42], TTC.brzD, dk(TTC.giltL, .85)) },
    /* 兽面皮甲：远侧肩上一根短金角 */
    r4_chest2(ch, K) { const { sw, shY, lim } = K, bx = -sw * .86, by = shY + 1.5; taper([bx, by, bx - 1.4, by - 4 * lim, bx - 4 * lim, by - 6 * lim, bx - 6 * lim, by - 7.4 * lim], 1.4 * lim, .25, dk(TTC.giltL, .8), 1) },
  };
  const UCAPE = {
    r4_chest(ch, K) { bigCape(ch, K, TTC.blood, TTC.brz, TTC.gilt, 1, 0) },
    r4_chest2(ch, K) { bigCape(ch, K, TTC.blood, TTC.hide, TTC.gilt, .62, 1) },
    r4_chest3(ch, K) { bigCape(ch, K, TTC.blood, TTC.brz, TTC.gilt, 1, 0) },
  };
  const UARM = {
    /* 饕餮纹袍：袖口滚一道描金的鼎耳边（两只小立耳） */
    r4_chest(ch, K, A, far) {
      const body = K.G.body; if (body !== 'robe' && body !== 'hanfu') return;
      const hx = A[4], hy = A[5], d = dirA(A), E = body === 'hanfu', sag = E ? 7 + Math.sin(K.t * 2.6) - K.flut * 3 : 2.5, w = E ? 6.6 : 4.2, x0 = hx + d.nx * w * .5, y0 = hy + d.ny * w * .5, x1 = hx - d.nx * 2 - 1.5, y1 = hy + sag;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(hx + 1, hy + sag * .7, x1, y1); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = far ? dk(TTC.gilt, .75) : TTC.gilt; c.lineWidth = 2.1; c.stroke();
      if (!far) for (const k of [.3, .72]) { const x = lerp(lerp(x0, hx + 1, k), lerp(hx + 1, x1, k), k), y = lerp(lerp(y0, hy + sag * .7, k), lerp(hy + sag * .7, y1, k), k); c.beginPath(); c.moveTo(x - 1, y + .4); c.lineTo(x - 1, y + 2.4); c.lineTo(x + 1, y + 2.4); c.lineTo(x + 1, y + .4); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.strokeStyle = TTC.giltL; c.lineWidth = .9; c.stroke() }
    },
    /* 吞天胸甲：没戴手套时小臂上一截描金的青铜护腕 */
    r4_chest3(ch, K, A, far) { if (K.G.hands) return; cuffBand(A, .55, 2.9 * K.lim, INK, 3); cuffBand(A, .55, 2.8 * K.lim, TTC.gilt, 1.6) },
  };
  const USKIRT = {
    /* 饕餮纹袍：下摆上面一道描金、一排回纹 */
    r4_chest(ch, K, hem) { c.save(); c.translate(0, -4.2); hem(INK, 2.2); hem(TTC.gilt, 1.1); c.restore(); c.save(); c.translate(0, -2.2); c.setLineDash([1.3, 1.1]); hem(TTC.giltL, 1.4); c.setLineDash([]); c.restore() },
  };

  /* ================= 兵器 ================= */
  Object.assign(UWP, {
    /* 饕餮之刃：青铜阔剑（东土是青铜大刀），一道血槽，刃根一排回纹，刃上走一道流光；剑格是饕餮的一对往外往上卷的弯角，格心一张小兽面嵌紫晶；盾在 USHD */
    r4_sword(s, t, g) {
      const E = s.E, A = s.c1, D = s.c2;
      const blade = E ? () => { c.beginPath(); c.moveTo(-2.4, -3.6); c.lineTo(-2.6, -25); c.quadraticCurveTo(-1.8, -34, 5.4, -36.5); c.quadraticCurveTo(3.8, -26, 3.4, -3.6); c.closePath() } : () => { c.beginPath(); c.moveTo(-3.3, -3.6); c.lineTo(-3.3, -28); c.lineTo(0, -38); c.lineTo(3.3, -28); c.lineTo(3.3, -3.6); c.closePath() };
      blade(); c.fillStyle = A; c.fill(); c.save(); blade(); c.clip(); c.fillStyle = D; c.fillRect(E ? 1.2 : 0, -40, 10, 40); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(E ? -2.6 : -3.3, -40, 1.2, 40); c.restore();
      if (E) { c.beginPath(); c.moveTo(.4, -7); c.quadraticCurveTo(.7, -24, 2.8, -31); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1.2; c.stroke() } else { lineC(0, -8, 0, -30, INK, 2.4); lineC(0, -8, 0, -30, s.c4, 1.2) }
      leiwen(E ? -2.2 : -3, E ? 3 : 3, -5.3, 1.95, TTC.giltL, .6);
      blade(); fs(null, 1.2); sheen(blade, -3, -38, t, '255,236,190', 3.4);
      for (const sg of [-1, 1]) { taper([sg * 1.4, -3.4, sg * 4.6, -3, sg * 8.4, -4.4, sg * 7.8, -9], 1.5, .65, s.c3, 1); taper([sg * 7.8, -9, sg * 7.6, -11.2, sg * 5.4, -11.6, sg * 5.6, -9.6], .65, .2, s.c3, .8) }
      ell(0, -3.4, 2.8, 2.3, A, 1.1); ell(-1.1, -3.9, .55, .42, TTC.giltL, 0); ell(1.1, -3.9, .55, .42, TTC.giltL, 0); ygem(0, -2.5, .9, t);
      limb([0, -1, 0, 5], 2.2, '#2a1a12'); for (const y of [.4, 2.2, 4]) lineC(-1.1, y, 1.1, y + .5, s.c4, .8); ell(0, 6.6, 2.2, 2.2, s.c3, 1.1); ell(0, 6.6, .8, .8, s.c4, 0);
      glow(0, -20, 14, 'rgba(255,200,120,.6)', .12 + g * .5);
    },
    /* 吞天战槌：槌头是一只青铜小鼎——圆腹、两只立耳、三只鼎足，鼎口往前歪着、像要吞人：口沿描金、口里透红光、一排白牙往外龇；鼎腹铸兽面纹；柄上两道金箍、拴一缕血红的穗 */
    r4_mace(s, t, g) {
      const A = s.c1, D = s.c2, G_ = s.c3;
      limb([0, 9, 0, -21], 2.3, '#2a1a12'); for (const y of [-16.5, -11]) { lineC(-1.8, y, 1.8, y + .6, INK, 2.6); lineC(-1.8, y, 1.8, y + .6, G_, 1.3) }
      { const w = Math.sin(t * 3) * 1.4; limb([0, -18, -2.5 + w, -10.4], 1.3, s.c4); poly([-3.7 + w, -10.6, -1.3 + w, -10.6, -2.5 + w * 1.2, -6.4], s.c4, .8) }
      c.save(); c.translate(0, -27); c.rotate(.42);
      for (const x of [-4.2, 4.2, 0]) { limb([x * .8, 3.4, x * 1.1, 7.6], 1.8, x ? D : dk(D, .8)); ell(x * 1.1, 8.2, 1.4, .9, x ? D : dk(D, .8), .8) }
      const belly = () => { c.beginPath(); c.moveTo(-6.8, -3.4); c.lineTo(6.8, -3.4); c.quadraticCurveTo(7.4, 4.8, 0, 5.6); c.quadraticCurveTo(-7.4, 4.8, -6.8, -3.4); c.closePath() };
      belly(); fs(A, 1.3); c.save(); belly(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(1.5, -4, 8, 10); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-6.4, -4, 2.2, 10); c.restore();
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .9, -1.2); c.bezierCurveTo(sg * 2.4, -3, sg * 5.6, -2.4, sg * 5.2, .2); c.bezierCurveTo(sg * 5, 1.8, sg * 3.2, 1.4, sg * 3.6, .2); c.strokeStyle = TTC.giltL; c.lineWidth = .9; c.stroke(); ell(sg * 2.3, .9, 1.15, .75, TTC.giltL, .6); ell(sg * 2.3, .9, .38, .5, s.c4, 0) }
      lineC(0, -2.2, 0, 3.6, TTC.giltL, 1); lineC(-6.6, 3.2, 6.6, 3.2, 'rgba(236,208,138,.5)', .7);
      for (const sg of [-1, 1]) { poly([sg * 4, -4.6, sg * 4, -9.6, sg * 6.8, -9.6, sg * 6.8, -4.6], G_, 1); poly([sg * 4.8, -5.2, sg * 4.8, -8.8, sg * 6, -8.8, sg * 6, -5.2], D, 0) }
      glow(0, -6.4, 8.5, 'rgba(230,60,40,.9)', .3 + .2 * Math.sin(t * 3) + g * .4);
      ell(0, -4.4, 6.4, 1.5, '#2a0606', 1);
      for (let i = 0; i < 6; i++) { const x = -5 + i * 2; poly([x - .7, -4.4, x, -6.6 - (i % 2) * .5, x + .7, -4.4], TTC.tooth, .5) }
      poly([-7.8, -4.4, 7.8, -4.4, 7.2, -2.8, -7.2, -2.8], D, 1.1); lineC(-7.4, -3.6, 7.4, -3.6, G_, 1.1);
      sheen(belly, -4, 6, t, '255,240,200', 2.2);
      c.restore();
      ygem(0, -19.4, 1.1, t); ell(0, 10.2, 1.9, 1.9, G_, 1);
    },
    /* 穷奇翼弓：弓臂是一对张开的青黑翅膀——每边七片羽往外展，靠弓梢的朝上（下）、靠握把的朝前，外缘几片羽尖一抹白；弓梢各挂一根白羽；握把描金嵌紫晶；弦上缠着旋风纹的银丝 */
    r2_bow(s, t, d) {
      const h = 23, A = s.c1, D = s.c2, W = s.c3, q = (k, sg) => { const a = 1 - k; return [a * a * -1.5 + 2 * a * k * 8 + k * k * 4, sg * (a * a * h + 2 * a * k * 9)] };
      for (const sg of [-1, 1]) for (let i = 6; i >= 0; i--) { const k = .06 + i * .125, p = q(k, sg), dir = sg < 0 ? lerp(-PI / 2 - .12, -.3, k) : lerp(PI / 2 + .12, .3, k), l = 13 - i * 1.05 + (i % 2) * .9, fl = Math.sin(t * 3 + i * .7 + sg) * .06; feather(p[0] + .6, p[1], dir + PI / 2 + fl, l, 2.7, i % 2 ? QQC.bkL : A, i < 4 ? W : null) }
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8, -9, 4, 0); c.quadraticCurveTo(8, 9, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = D; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = YG; c.lineWidth = .7; c.stroke();
      for (const sg of [-1, 1]) feather(-1.5, sg * h, PI + .55 + Math.sin(t * 2.6 + sg) * .15, 6.2, 1.6, W, null);
      limb([4, -3.2, 4, 3.2], 2.9, YG); ygem(4.5, 0, 1.15, t);
      bowString(-1.5, h, d, 'rgba(236,244,246,.95)', W);
      if (d < .05) for (let y = -h + 3.2; y < h - 2; y += 3.6) lineC(-2.3, y, -.7, y + 1.5, 'rgba(190,215,225,.9)', .6);
    },
    /* 噬义双爪：一对弯得像虎爪的匕首，青黑刃、白刃口，刀背一溜白色短硬毛，刃上走一道流光；柄尾各缀一根青羽，主手那把护手嵌紫晶 */
    r2_dagger(s, t, g, off) {
      const bz = k => { const a = 1 - k; return [a * a * a * -1.9 + 3 * a * a * k * -3.8 + 3 * a * k * k * -2.8 + k * k * k * 3.4, a * a * a * -2.4 + 3 * a * a * k * -8 + 3 * a * k * k * -14.5 + k * k * k * -19.5] };
      for (let i = 0; i < 5; i++) { const k = .22 + i * .14, p = bz(k); quillP(p[0] - .2, p[1], PI + .3 + k * .8, 2.9, s.c3, .55) }
      const blade = () => { c.beginPath(); c.moveTo(-1.9, -2.4); c.bezierCurveTo(-3.8, -8, -2.8, -14.5, 3.4, -19.5); c.bezierCurveTo(.6, -14, 1.6, -8, 1.9, -2.4); c.closePath() };
      blade(); c.fillStyle = s.c1; c.fill(); c.save(); blade(); c.clip(); c.beginPath(); c.moveTo(3.4, -19.5); c.bezierCurveTo(.6, -14, 1.6, -8, 1.9, -2.4); c.strokeStyle = s.c3; c.lineWidth = 2.2; c.stroke(); c.restore();
      blade(); fs(null, 1); sheen(blade, -2.4, -19.5, t + (off ? .9 : 0), '230,245,255', 2.6);
      poly([-3.8, -3.2, 3.8, -3.2, 3, -1.2, -3, -1.2], YG, .9); limb([0, -1, 0, 3], 1.9, '#1a2430');
      feather(0, 3.4, PI + .3 + Math.sin(t * 3 + (off ? 1.5 : 0)) * .25, 6.6, 1.6, s.c4, s.c3);
      if (!off) ygem(0, -2.2, .85, t);
      if (g > .05) glow(0, -10, 9, 'rgba(180,230,255,.8)', g * .5);
    },
    /* 歌舞之杖：墨黑漆杖缠着丹红的带子；杖头金托上一团没有五官的丹红圆球、透着光、一道亮旋，四片墨黑小翼绕着它转，托下飘两条飘带；东土的再挂两只金铃 */
    r3_staff(s, t, g) {
      const A = s.c1, D = s.c2, Kc = s.c4, oy = -29.5;
      limb([0, 15, 0, -21], 2.3, Kc); c.strokeStyle = A; c.lineWidth = 1.2; for (let y = 12; y > -18; y -= 4.2) { c.beginPath(); c.moveTo(-1.6, y); c.lineTo(1.6, y - 2.2); c.stroke() }
      for (const [ph, col, l] of [[1.7, D, 12], [0, A, 15]]) { const e = ribbonP(0, -21.5, l, 2.4, t, col, ph ? null : YG, ph, -.35, -PI / 2); ell(e[0], e[1], 1, 1, YG, .6) }
      if (s.E) for (const sg of [-1, 1]) { const w = Math.sin(t * 4 + sg) * .8; limb([sg * 2.4, -23, sg * 3.4 + w, -19.4], .8, A); ell(sg * 3.4 + w, -18.4, 1.4, 1.7, '#ffd86a', .8) }
      poly([-3.4, -22, 3.4, -22, 2.6, -25, -2.6, -25], YG, 1); ygem(0, -21.6, 1.1, t);
      const wings = [0, 1, 2, 3].map(i => { const a = t * 1.7 + i * PI / 2; return { x: Math.cos(a) * 8.6, y: oy + Math.sin(a) * 2.2 - 1, z: Math.sin(a) } });
      const wing = w => wingP(w.x, w.y, w.x < 0 ? PI + .35 : -.35, 4.8 * (.86 + .14 * w.z), w.z < 0 ? HDC.inkL : Kc, A, 3, t, 1);
      for (const w of wings) if (w.z < 0) wing(w);
      glow(0, oy, 13 + g * 9, 'rgba(255,110,50,.9)', .3 + .15 * Math.sin(t * 2.4) + g * .4);
      const grd = c.createRadialGradient(-1.8, oy - 2, .5, 0, oy, 6); grd.addColorStop(0, '#ffd08a'); grd.addColorStop(.5, '#f05a2e'); grd.addColorStop(1, D); c.beginPath(); c.arc(0, oy, 5.9, 0, TAU); c.fillStyle = grd; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke();
      c.strokeStyle = 'rgba(255,240,210,.85)'; c.lineWidth = 1.1; c.beginPath(); c.arc(-.6, oy - .4, 3.4, PI * .8, PI * 1.7); c.stroke(); c.beginPath(); c.arc(.8, oy + .6, 2.4, PI * 1.9, PI * 2.6); c.stroke();
      for (const w of wings) if (w.z >= 0) wing(w);
    },
  });
  /* 兽面盾（饕餮之刃、吞天战槌配的盾）：青铜盾、描金沿、一圈金钉；盾心一张饕餮巨口，口里一线血红；顶上嵌紫晶。西陆的剑盾是鸢形，别的是圆盾 */
  function ttShield(s, t, kite) {
    const sh_ = kite ? () => { c.beginPath(); c.moveTo(-7.8, -9.8); c.quadraticCurveTo(0, -12.2, 7.8, -9.8); c.quadraticCurveTo(8.4, 2.4, 0, 12.4); c.quadraticCurveTo(-8.4, 2.4, -7.8, -9.8); c.closePath() } : () => { c.beginPath(); c.ellipse(0, 0, 9.4, 10.4, 0, 0, TAU) };
    sh_(); fs(s.c1, 1.4); c.save(); sh_(); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-10, -13, 6, 26); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(3.4, -13, 7, 26); c.restore();
    c.save(); c.scale(.84, .84); sh_(); c.restore(); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.3; c.stroke();
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .3; ell(Math.cos(a) * 8.6 * (kite ? .86 : 1), Math.sin(a) * (kite ? 9.4 : 9.6) + (kite && Math.sin(a) > 0 ? 1 : 0), .55, .55, TTC.giltL, .4) }
    ttMask(0, kite ? -.8 : .3, .86, { base: s.c2, line: TTC.giltL, eye: TTC.giltL, pupil: s.c4, open: 1, red: TTC.bloodL, tooth: TTC.tooth }, t);
    ygem(0, kite ? -9.4 : -9.6, 1, t);
  }
  const USHD = { r4_sword(s, t) { ttShield(s, t, !s.E) }, r4_mace(s, t) { ttShield(s, t, 0) } };


  /* ================= 幽都狱新加的三个首领：鼍、鸓、颙（帮手「卯」第四轮，2026-12-15） =================
     跟前面五套一样：每件单独设计（u 写 id），描金、嵌一粒幽都紫晶（手套那粒不发光，鞋、裤不嵌），带一处会动的东西；比北极天柜的蓝装大一圈、多一层。
     鼍 苔绿、泥褐｜鼍鳞（屋瓦一样叠）、鼍鼓（鼓皮、铜钉、朱红鼓绳）、干裂的青泥、身后一条带鳞脊的鼍尾
     鸓 赤、黑各半｜两个背对背的鹊头、鸟爪、烧不着的黑羽（羽缘一线火红、羽梢发亮）
     颙 焦黄、赭｜人脸枭面、四只眼（一明一暗、会眨）、龟裂的旱地纹、枭羽 */
  const TDC = { moss: '#5e7a3e', mossD: '#36482a', mossL: '#8aa85a', mud: '#7a5634', mudD: '#4a321e', clay: '#8a9a80', clayD: '#56665a', hide: '#e6d2a4', hideD: '#b49c6c', rope: '#b8442a' };
  const LRC = { red: '#c8281e', redD: '#7a140e', redL: '#ff6a3a', blk: '#242024', blkL: '#4a3e44', ember: '#ff9a3a', beak: '#3a3236' };
  const YGC = { yel: '#d8a830', yelD: '#8a6418', yelL: '#f2d274', och: '#a8582a', ochD: '#6a3418', crack: '#3e2410', face: '#f2dcb4', cu: '#c8803e' };
  Object.assign(WEAR_U, {
    r5_chest3: { u: 'r5_chest3', pal: [TDC.moss, TDC.mossD, YG, TDC.mud] }, r5_feet2: { u: 'r5_feet2', pal: [TDC.mud, TDC.mudD, YG, TDC.mossL] }, r5_legs: { u: 'r5_legs', pal: [TDC.moss, TDC.mossD, YG, TDC.mud], x: { pants: TDC.moss, pantsF: TDC.mossD } },
    r6_staff: { u: 'r6_staff', pal: [LRC.blk, LRC.red, YG, LRC.ember] }, r6_hands3: { u: 'r6_hands3', pal: [LRC.red, LRC.blk, YG, LRC.ember] }, r6_legs2: { u: 'r6_legs2', pal: [LRC.red, LRC.blk, YG, LRC.ember], x: { pants: LRC.red, pantsF: LRC.blk } },
    r7_bow: { u: 'r7_bow', pal: [YGC.yel, YGC.yelD, YG, YGC.och] }, r7_hands2: { u: 'r7_hands2', pal: [YGC.och, YGC.ochD, YG, YGC.cu] }, r7_feet: { u: 'r7_feet', pal: [YGC.yel, YGC.yelD, YG, YGC.och] },
  });
  /* 小零件 */
  const cracks = (x, y, w, h, sd, col, lw) => { c.strokeStyle = col; c.lineWidth = lw || .7; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = Math.sin(sd * 3.1 + i * 2.7) * .5 + .5, b = Math.sin(sd * 1.7 + i * 4.3) * .5 + .5, x0 = x + a * w, y0 = y + b * h; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w * .16, y0 + h * .12); c.lineTo(x0 + w * .1, y0 + h * .3); c.moveTo(x0 + w * .16, y0 + h * .12); c.lineTo(x0 + w * .32, y0 + h * .06); c.stroke() } };      // 龟裂的旱地纹 / 干裂的泥
  const ropeZ = (x0, y0, x1, y1, n, col, lw) => { c.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + (i % 2 ? 1.1 : -1.1); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = (lw || 1) + 1.4; c.stroke(); c.strokeStyle = col || TDC.rope; c.lineWidth = lw || 1; c.stroke() };      // 一道折来折去的鼓绳
  const drumFace = (x, y, R, t, far) => { ell(x, y, R, R * .94, far ? dk(TDC.hide, .7) : TDC.hide, 1.1); c.beginPath(); c.ellipse(x, y, R - .9, R * .94 - .9, 0, 0, TAU); c.strokeStyle = YG; c.lineWidth = 1; c.stroke(); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2; ell(x + Math.cos(a) * (R - .5), y + Math.sin(a) * (R * .94 - .5), .5, .5, YG, .4) } if (far) return; swirlP(x, y, R * .42, TDC.mudD, .9, t * .2); const k = frac(t * .55); c.save(); c.globalAlpha *= 1 - k; c.beginPath(); c.ellipse(x, y, R * (.35 + k * .5), R * (.33 + k * .47), 0, 0, TAU); c.strokeStyle = TDC.mud; c.lineWidth = .8; c.stroke(); c.restore() };      // 正面看的一面鼓：鼓皮、金沿、八颗铜钉、鼓心泥褐水纹，一圈圈往外荡（像刚敲过）
  const scute = (x, y, h, col, lw) => poly([x - h * .42, y, x - h * .05, y - h, x + h * .42, y], col, lw || .8);      // 一片鳞脊（尖朝上）
  const magpie = (x, y, dir, R, col, eyeC, t, far) => { c.save(); c.translate(x, y); c.scale(dir, 1); ell(0, 0, R, R * .92, col, 1.1); if (!far) { c.beginPath(); c.arc(-R * .1, -R * .2, R * .62, PI * 1.1, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .9; c.stroke() } poly([R * .72, -R * .42, R * 2.5, R * .02, R * .72, R * .4], LRC.beak, .9); lineC(R * .8, 0, R * 2.1, .05, 'rgba(255,255,255,.25)', .5); ell(R * .3, -R * .2, R * .28, R * .28, eyeC, .5); ell(R * .36, -R * .2, R * .12, R * .14, INK, 0); poly([-R * .5, -R * .8, -R * 1.3, -R * 1.5, -R * .1, -R * .96], col, .7); c.restore() };      // 一只鹊头（dir 1 朝右、-1 朝左）
  const owlEye = (x, y, r, t, ph, far) => { const bl = frac(t * .21 + ph) > .94 ? .15 : 1; if (!far) glow(x, y, r * 2.6, 'rgba(255,150,40,.9)', .3 + .12 * Math.sin(t * 2.2 + ph * 6)); ell(x, y, r, r * bl, '#ffd25a', .55); if (bl > .5) ell(x, y, r * .45, r * .5, INK, 0) };      // 一只枭眼（会眨）

  /* —— 鼍 —— */
  Object.assign(UCH, {
    /* 鼍鳞胸甲（板）：苔绿重甲，胸前一片片鼍鳞像屋瓦一样叠着；腹甲正中绷一面小鼓皮——金沿、八颗铜钉、鼓心泥褐水纹，一圈圈往外荡；领口描金护颈、腰上嵌紫晶（ph 1）。肩上鳞甲加鳞脊（UPAUL），身后拖一条鼍尾（UBACK） */
    r5_chest3(s, K, wy, ph) {
      const { sw, shY, hw } = K;
      if (ph) { c.beginPath(); c.moveTo(-sw * .62, shY + 1.4); c.quadraticCurveTo(0, shY + 4.6, sw * .56, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = YG; c.lineWidth = 2.1; c.stroke(); ell(hw * .2, wy - .7, 2.5, 2.2, TDC.mudD, 1); ygem(hw * .2, wy - .8, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .24); lite(.28, -.3, .3, 1.6, .1);
      for (let j = 0; j < 5; j++) { const v = .1 + j * .18; for (let i = -4; i <= 4; i++) { const u = i * .3 + (j % 2 ? .15 : 0); c.beginPath(); c.arc(X(u), Y(v), KX * .17, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .9; c.stroke(); c.beginPath(); c.arc(X(u), Y(v) - .7, KX * .12, PI * 1.15, PI * 1.55); c.strokeStyle = 'rgba(210,235,160,.35)'; c.lineWidth = .7; c.stroke() } }
      const R = Math.min(sw * .42, (wy - shY) * .27); drumFace(X(.1), Y(.56), R, K.t);
      ropeZ(X(.1) - R, Y(.56) - R * 1.05, X(.1) + R, Y(.56) - R * 1.05, 6, TDC.rope, .9);
    },
  });
  Object.assign(UPAUL, {
    /* 鼍鳞胸甲：肩上三片鳞甲往下叠、片缘描金；肩后一溜三片鳞脊往后上方立着（不挡脸） */
    r5_chest3(ch, K, px, py) {
      const L = K.lim;
      for (let i = 0; i < 3; i++) scute(px - 2.2 * L - i * 1.8 * L, py - 1.6 * L + i * .8 * L, (3.4 - i * .5) * L, i % 2 ? TDC.mossD : TDC.mossL, .9);
      ell(px + .9, py + 2.8 * L, 4.4 * L, 2.6 * L, ch.c2, 1.1); c.beginPath(); c.ellipse(px + .9, py + 2.8 * L, 4.4 * L - 1, 2.6 * L - 1, 0, .2, PI - .2); c.strokeStyle = YG; c.lineWidth = .8; c.stroke();
      ell(px, py, 5.4 * L, 3.9 * L, ch.c1, 1.2);
      c.save(); c.beginPath(); c.ellipse(px, py, 5.4 * L - .6, 3.9 * L - .6, 0, 0, TAU); c.clip(); for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(px + i * 2.2 * L + (j % 2 ? 1.1 * L : 0), py - 2.4 * L + j * 1.9 * L, 1.3 * L, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.38)'; c.lineWidth = .8; c.stroke() } c.restore();
      c.beginPath(); c.ellipse(px, py, 5.4 * L - 1.1, 3.9 * L - 1.1, 0, .1, PI - .1); c.strokeStyle = YG; c.lineWidth = 1.1; c.stroke();
      c.beginPath(); c.arc(px - .6, py - .8, 2.6 * L, PI * 1.1, PI * 1.55); c.strokeStyle = 'rgba(210,235,160,.5)'; c.lineWidth = .9; c.stroke();
    },
  });
  Object.assign(UBACK, {
    /* 鼍鳞胸甲：远侧肩上两片鳞脊；腰后拖一条鼍尾——从腰后垂到脚跟、尾梢往上翘，背上一溜鳞脊，根上一道金箍，走路一摆一摆 */
    r5_chest3(ch, K) {
      const { sw, shY, hw, hipY, leg, t, lim, mv, ph } = K, L = lim;
      for (let i = 0; i < 2; i++) scute(-sw * .86 - i * 1.8 * L, shY + 1.4 + i * .6, (3 - i * .5) * L, dk(TDC.mossL, .8), .8);
      const n = 12, len = (leg + 5) * 1.2, sw2 = Math.sin(t * 1.9) * .5 + Math.sin(ph) * mv * .6, Q = [];
      for (let i = 0; i <= n; i++) { const k = i / n; Q.push([-hw * .45 - k * len * .82, hipY + 1.5 + k * (leg - 3) - k * k * k * 5 + Math.sin(k * 3.4) * k * sw2 * 3]) }
      const W = i => (3.4 - i / n * 3) * L, Nn = i => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] };
      c.beginPath(); for (let i = 0; i <= n; i++) { const [nx, ny] = Nn(i), w = W(i); i ? c.lineTo(Q[i][0] + nx * w, Q[i][1] + ny * w) : c.moveTo(Q[i][0] + nx * w, Q[i][1] + ny * w) } for (let i = n; i >= 0; i--) { const [nx, ny] = Nn(i), w = W(i); c.lineTo(Q[i][0] - nx * w, Q[i][1] - ny * w) } c.closePath(); fs(TDC.mossD, 1.1);
      for (let i = 1; i < n; i += 1) { const [nx, ny] = Nn(i), w = W(i); const x = Q[i][0] - nx * w * .95, y = Q[i][1] - ny * w * .95, h = (2.2 - i / n * 1.4) * L; poly([x - 1.1 * L, y + .3, x - nx * h, y - ny * h, x + 1.1 * L, y + .3], i % 2 ? TDC.mossL : TDC.moss, .7) }
      for (let i = 2; i < n; i += 2) { const [nx, ny] = Nn(i), w = W(i); lineC(Q[i][0] - nx * w * .7, Q[i][1] - ny * w * .7, Q[i][0] + nx * w * .7, Q[i][1] + ny * w * .7, 'rgba(0,0,0,.3)', .7) }
      { const [nx, ny] = Nn(1), w = W(1) + .3; lineC(Q[1][0] - nx * w, Q[1][1] - ny * w, Q[1][0] + nx * w, Q[1][1] + ny * w, INK, 2.8); lineC(Q[1][0] - nx * w, Q[1][1] - ny * w, Q[1][0] + nx * w, Q[1][1] + ny * w, YG, 1.4) }
    },
  });
  Object.assign(UBOOT, {
    /* 沉渊皮靴（皮）：泥褐鼍皮短靴，靴面一排凸起的苔绿鳞脊；靴底糊着一层干裂的青泥；脚踝缠两圈朱红鼓绳，靴口描金 */
    r5_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca;
      H.shaft(.38, .84, 5.2, ca); H.toe(ca, .7);
      poly([fx - 3.2 * L, fy - 1.7, fx + 6.4 * L, fy - 1.9, fx + 6.9 * L, fy + .6, fx - 3.4 * L, fy + .6], far ? dk(TDC.clay, .7) : TDC.clay, 1); if (!far) cracks(fx - 2.6 * L, fy - 1.6, 8.4 * L, 2, fx * .1, TDC.clayD, .6);
      for (let i = 0; i < 4; i++) scute(fx + (-.6 + i * 1.7) * L, fy - 3.3 - i * .1, (1.9 - i * .2) * L, far ? dk(s.c4, .7) : s.c4, .6);
      for (let i = 0; i < 4; i++) { const k = .44 + i * .1, x = lerp(kx, fx, k) - 2.6 * L, y = lerp(ky, fy, k); scute(x, y, 1.4 * L, far ? dk(s.c4, .7) : s.c4, .5) }
      for (const k of [.56, .66]) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k); ropeZ(x - 2.8 * L, y, x + 2.8 * L, y + .3, 4, far ? dk(TDC.rope, .7) : TDC.rope, .9) }
      H.ring(.4, 2.7, INK, 3.2); H.ring(.4, 2.65, s.c3, 1.6);
    },
  });
  Object.assign(ULEG, {
    /* 鼓腹长裤（布）不穿长袍时：苔绿长裤，膝头一面圆鼓皮（金沿、铜钉、泥褐水纹），裤脚一圈泥褐的水纹 */
    r5_legs(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5];
      const a = [lerp(kx, fx, .7), lerp(ky, fy, .7)], b = [lerp(kx, fx, .95), lerp(ky, fy, .95)]; limb([a[0], a[1], b[0], b[1]], 4.8 * lim, far ? dk(s.c4, .7) : s.c4);
      if (!far) { c.beginPath(); for (let i = 0; i <= 6; i++) { const x = a[0] - 2.4 * lim + i * .8 * lim, y = a[1] + (i % 2 ? .7 : -.4); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = TDC.clay; c.lineWidth = .8; c.stroke() }
      drumFace(kx + .6, ky, 2.9 * lim, K.t, far);
    },
  });
  Object.assign(UFLAP, {
    /* 鼓腹长裤：腰下两片苔绿布裙、下沿泥褐水纹，各缝一面小鼓皮 */
    r5_legs(s, K, wy) {
      const { hw, leg, ph, mv, t } = K, len = .4 * leg;
      for (let i = 0; i < 2; i++) { const x0 = lerp(-hw * .95, hw * .95, i / 2), x1 = lerp(-hw * .95, hw * .95, (i + 1) / 2), off = (i - .5) * .8 + Math.sin(ph + i) * mv, y1 = wy + len; poly([x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1], i ? s.c2 : s.c1, 1.1); c.beginPath(); for (let j = 0; j <= 6; j++) { const x = lerp(x0 + off, x1 + off, j / 6), y = y1 - 1.2 + (j % 2 ? .6 : -.3); j ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = s.c4; c.lineWidth = 1.1; c.stroke() }
      for (const x of [-hw * .5, hw * .45]) drumFace(x, wy + len * .42, 1.7, t, 0);      /* 两片布裙上各缝一面小鼓皮 */
      lineC(-hw, wy + .9, hw, wy + .9, YG, 1.1);
    },
  });
  Object.assign(UPAN, {
    /* 鼓腹长裤穿在长袍里：前襟里的下裳苔绿，正中一面鼓皮，下沿一圈泥褐水纹 */
    r5_legs(s, K, px, py) {
      drumFace(px(.5, .42), py(.42), Math.min(3.2, (py(1) - py(0)) * .2), K.t);
      for (const v of [.8, .9]) { c.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10, x = px(u, v), y = py(v) + (j % 2 ? .7 : -.5); j ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = v < .85 ? TDC.mud : TDC.clay; c.lineWidth = 1.1; c.stroke() }
    },
  });

  /* —— 鸓 —— */
  const blackFeather = (x, y, ang, l, w, t, far) => { feather(x, y, ang, l * 1.04, w * 1.25, far ? dk(LRC.red, .7) : LRC.redL, null); feather(x, y, ang, l, w, LRC.blk, null); if (far) return; const tx = x + Math.sin(ang) * l, ty = y - Math.cos(ang) * l; glow(tx, ty, 2.4, 'rgba(255,140,40,.9)', .28 + .16 * Math.sin(t * 5 + x)); ell(tx, ty, .7, .7, LRC.ember, 0) };      // 烧不着的黑羽：羽缘一线火红、羽梢一点亮
  Object.assign(UHAND, {
    /* 两首铁爪（板）：近手赤铁、远手黑铁——喇叭口护腕叠成三层羽片，片尖朝手；腕口一道金箍、嵌一粒不发光的紫晶；拳上一只鹊头、四只爪（UHAND2） */
    r6_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), col = far ? LRC.blk : LRC.red, colD = far ? '#141114' : LRC.redD, P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .1), 4.6 * lim), a1 = P2([hx, hy], 2.8 * lim); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], col, 1.2);
      for (let i = 0; i < 3; i++) { const k0 = .14 + i * .22, m = along(A, k0 + .18), b = P2(along(A, k0), lerp(4.4, 3.2, i / 2) * lim); poly([b[0], b[1], b[2], b[3], m[0], m[1]], i % 2 ? colD : col, .9); if (!far) lineC(b[2], b[3], m[0], m[1], i % 2 ? LRC.ember : 'rgba(255,200,160,.5)', .6) }
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 2.8); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.4);
      for (const [k, w] of [[-1, 1], [0, .8], [1, 1]]) { const x = a0[0] + (a0[2] - a0[0]) * (k + 1) / 2, y = a0[1] + (a0[3] - a0[1]) * (k + 1) / 2; feather(x, y, Math.atan2(-d.ux, d.uy) + PI + k * .35, 5.6 * lim * w, 1.8, k ? col : colD, far ? null : LRC.ember) }      /* 腕口往肘后翘三根铁羽 */
      if (!far) { const g = along(A, .12); ygem(g[0], g[1], .75, K.t, 1) }
    },
    /* 枭爪护手（皮）：赭色皮护手，小臂上一道道龟裂纹，肘边一圈枭羽；腕口金箍；手上四颗铜眼钉、四只弯爪（UHAND2） */
    r7_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .22);
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      if (!far) { const m = along(A, .5); cracks(m[0] - 2.6 * lim, m[1] - 2.4 * lim, 5 * lim, 4.4 * lim, hx * .07, YGC.crack, .6) }
      for (let i = 0; i < 5; i++) { const k = (i - 2) / 2, x = p0[0] + d.nx * k * 3 * lim, y = p0[1] + d.ny * k * 3 * lim; feather(x, y, Math.atan2(-d.ux, d.uy) + PI + k * .3, 4.4 * lim, 1.7, i % 2 ? YGC.och : YGC.yel, far ? null : YGC.yelL) }
      cuffBand(A, .86, 2.85 * lim, INK, 3.4); cuffBand(A, .86, 2.8 * lim, s.c3, 1.8);
      if (!far) { const m = along(A, .86); ygem(m[0], m[1], .75, K.t, 1) }
    },
  });
  Object.assign(UHAND2, {
    r6_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) { const x = hx + d.ux * r * .5 + d.nx * k * 1.2, y = hy + d.uy * r * .5 + d.ny * k * 1.2, l = 4 * K.lim, a = d.a + k * .1; clawP(x, y, a, l, far ? '#141114' : LRC.beak, .85); if (!far) ell(x + Math.cos(a) * l * .92, y + Math.sin(a) * l * .92, .55, .55, LRC.ember, 0) } magpie(hx - d.ux * .4, hy - d.uy * .4 - .6, d.ux >= 0 ? 1 : -1, r * .62, far ? LRC.redD : LRC.blk, YG, K.t, far) },
    r7_hands2(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) clawP(hx + d.ux * r * .55 + d.nx * k * 1.2, hy + d.uy * r * .55 + d.ny * k * 1.2, d.a + k * .14 + .25, 3.8 * K.lim, far ? '#2a1a0e' : '#3a2412', .8); if (!far) for (const [a, b] of [[-.45, -.4], [.45, -.4], [-.45, .4], [.45, .4]]) { const x = hx + d.nx * a * r + d.ux * b * r * .6, y = hy + d.ny * a * r + d.uy * b * r * .6; ell(x, y, .62, .62, YGC.cu, .4); ell(x, y, .25, .25, INK, 0) } },
  });
  Object.assign(ULEG, {
    /* 赤黑羽裤（皮）：近腿赤、远腿黑；大腿和小腿外侧一排短羽，羽梢像烧过一样一亮一亮；膝上一块描金的圆护膝（赤腿配黑、黑腿配赤） */
    r6_legs2(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], t = K.t;
      for (const [k0, k1, n] of [[.15, .85, 3]]) for (let i = 0; i < n; i++) { const k = lerp(k0, k1, i / (n - 1)), x = lerp(P[0], kx, k) - 2.2 * lim, y = lerp(P[1], ky, k); feather(x, y, PI + .55, 4.2 * lim, 1.6, i % 2 ? LRC.blkL : (far ? LRC.redD : LRC.red), LRC.ember) }
      for (let i = 0; i < 3; i++) { const k = .2 + i * .22, x = lerp(kx, fx, k) - 2.2 * lim, y = lerp(ky, fy, k); feather(x, y, PI + .45, 3.8 * lim, 1.5, i % 2 ? (far ? LRC.redD : LRC.red) : LRC.blkL, LRC.ember) }
      if (!far) for (let i = 0; i < 2; i++) { const k = .5, x = lerp(P[0], kx, k) - 2.2 * lim - 3.4 * lim * Math.sin(PI + .55), y = lerp(P[1], ky, k) + 3.4 * lim * Math.cos(PI + .55); glow(x, y, 2.6, 'rgba(255,140,40,.9)', .2 + .18 * Math.sin(t * 4 + i)) }
      ell(kx + .6, ky, 2.9 * lim, 2.7 * lim, far ? '#7a1a12' : LRC.blk, 1.1); c.beginPath(); c.arc(kx + .6, ky, 2 * lim, PI * 1.05, PI * 1.95); c.strokeStyle = YG; c.lineWidth = .9; c.stroke(); if (!far) ell(kx + .6, ky + .2, .7, .7, LRC.ember, 0);
    },
  });
  Object.assign(UFLAP, {
    /* 赤黑羽裤：腰下一圈赤黑相间的长羽，羽梢一亮一亮；金腰带一排金钉 */
    r6_legs2(s, K, wy) {
      const { hw, leg, ph, mv, t } = K;
      for (let i = 0; i < 7; i++) { const u = i / 6, x = lerp(-hw * .95, hw * .9, u), a = PI + (u - .5) * .5 + Math.sin(t * 2.4 + i) * .05 + Math.sin(ph + i) * mv * .08; blackFeather(x, wy + .6, a, leg * (.4 + (i % 2) * .06), 2.3, t, 0); if (i % 2) feather(x, wy + .6, a, leg * .44, 2.3, LRC.red, LRC.ember) }
      lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, INK, 2.8); lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, YG, 1.4); for (const u of [-.6, -.2, .2, .6]) ell(hw * u, wy + .9, .5, .5, YGC.yelL, 0);
    },
  });

  /* —— 兵器：鸓的杖、颙的弓 —— */
  Object.assign(UWP, {
    /* 御火羽杖：黑木长杖缠一道赤线；杖头金托上两只背对背的鹊头——左赤右黑，中间夹一根烧不着的黑羽、羽缘一线火红、羽梢一点亮，托上嵌紫晶 */
    r6_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.2, LRC.blk); c.strokeStyle = LRC.red; c.lineWidth = .9; c.beginPath(); for (let y = 13; y > -18; y -= 1) { const x = Math.sin(y * .55) * 1.1; y === 13 ? c.moveTo(x, y) : c.lineTo(x, y) } c.stroke();
      for (const y of [-16.4, -13]) { lineC(-1.9, y, 1.9, y + .6, INK, 2.4); lineC(-1.9, y, 1.9, y + .6, YG, 1.2) }
      const w = Math.sin(t * 2.2) * .05; glow(0, -32, 8 + g * 8, 'rgba(255,130,40,.9)', .25 + g * .45);
      blackFeather(0, -22, w, 15, 3.4, t, 0); flameT(Math.sin(w) * 15, -37.2, 2.4 + .6 * Math.sin(t * 6), LRC.ember, '#ffe0a0');
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .6, -20.5); c.quadraticCurveTo(sg * 2.6, -22, sg * 3.6, -25.4); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = sg < 0 ? LRC.red : LRC.blk; c.lineWidth = 2.2; c.stroke(); magpie(sg * 3.8, -26.6, sg, 2.6, sg < 0 ? LRC.red : LRC.blk, sg < 0 ? '#ffd25a' : LRC.ember, t, 0) }
      poly([-3, -19, 3, -19, 2.2, -21.6, -2.2, -21.6], YG, 1); ygem(0, -20.3, 1.1, t);
    },
    /* 四目长弓：焦黄的弓臂一道道龟裂纹，弓梢各垂两根赭色枭羽；握把是一张人脸似的枭面——一圈赭羽的面盘、一对耳羽、四只眼一齐睁着（一明一暗、会眨）、额上嵌紫晶 */
    r7_bow(s, t, d) {
      const h = 23; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8, -9, 4, 0); c.quadraticCurveTo(8, 9, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.7; c.stroke(); c.strokeStyle = YGC.yelL; c.lineWidth = .7; c.stroke();
      const q = (k, sg) => { const a = 1 - k; return [a * a * -1.5 + 2 * a * k * 8 + k * k * 4, sg * (a * a * h + 2 * a * k * 9)] };
      for (const sg of [-1, 1]) for (const k of [.15, .32, .62]) { const [x, y] = q(k, sg); lineC(x - .9, y - .4 * sg, x + .4, y + .6 * sg, YGC.crack, .7); lineC(x + .4, y + .6 * sg, x + 1.2, y + .2 * sg, YGC.crack, .6) }
      for (const sg of [-1, 1]) for (const [dx, l, col] of [[-.4, 7, YGC.och], [.6, 5.6, YGC.yel]]) feather(-1.5 + dx, sg * h, PI + .1 * sg + Math.sin(t * 2.6 + dx * 3 + sg) * .12, l, 1.8, col, YGC.ochD);
      bowString(-1.5, h, d, 'rgba(240,220,170,.95)', YGC.och);
      limb([4, -3, 4, 3], 2.8, YGC.ochD); for (const y of [-2, 0, 2]) lineC(3, y, 5, y + .6, YG, .6);
      const fx = 5.8, fy = -8.6; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; feather(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4.7, a + PI / 2, 3, 1.8, i % 2 ? YGC.och : YGC.ochD, null) }
      for (const sg of [-1, 1]) feather(fx + sg * 2.6, fy - 4.8, sg * .5, 5, 1.8, YGC.och, YGC.yelL);
      ell(fx, fy, 4.4, 5.3, YGC.face, 1.1); c.beginPath(); c.ellipse(fx, fy, 3.1, 3.9, 0, PI * 1.1, PI * 1.9); c.strokeStyle = 'rgba(160,90,40,.5)'; c.lineWidth = .7; c.stroke();
      for (const [ex, ey, r, ph] of [[-1.7, -1.6, 1.1, 0], [1.7, -1.6, 1.1, .3], [-1.5, 1.2, .85, .6], [1.5, 1.2, .85, .9]]) owlEye(fx + ex, fy + ey, r, t, ph, 0);
      for (const sg of [-1, 1]) lineC(fx + sg * .6, fy - 3, fx + sg * 2.8, fy - 2.6, YGC.ochD, .8); poly([fx - .7, fy + 2.8, fx + .7, fy + 2.8, fx, fy + 4.2], YGC.ochD, .5); ygem(fx, fy - 3.9, .95, t);
      poly([fx - 4.6, fy + 5, fx + 2.4, fy + 4.2, 4.6, -3.4], YGC.yelD, .8);
    },
  });

  /* —— 颙：鞋 —— */
  Object.assign(UBOOT, {
    /* 旱地布履（布）：焦黄翘头布鞋，鞋面绣龟裂的旱地纹；鞋头两只小小的赭色眼睛（一明一暗）；脚踝一圈枭羽，鞋底描金 */
    r7_feet(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.62, .86, 4.6, ca); H.toe(ca, .4, 1);
      if (!far) cracks(fx - 1.6 * L, fy - 3, 6 * L, 2.4, fx * .13, YGC.crack, .6);
      lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, INK, 2.6); lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, s.c3, 1.3);
      if (!far) for (const [dx, ph] of [[4.3, 0], [5.6, .4]]) owlEye(fx + dx * L, fy - 2.6 - (dx - 4.3) * .4, .55, t, ph, 1);
      const x = lerp(kx, fx, .6), y = lerp(ky, fy, .6); for (let i = 0; i < 5; i++) feather(x - 2.6 * L + i * 1.3 * L, y - .4, PI + (i - 2) * .22, 3.4 * L, 1.5, i % 2 ? YGC.och : YGC.yelD, far ? null : YGC.yelL);
    },
  });

  /* ================= 天倾墟紫装（帮手「卯」第五轮，2026-12-15）：比幽都狱再高一档 =================
     轮廓更大、层次更多；每件嵌一粒「天倾晶」（qgem：幽都紫晶外面一圈慢慢转的金芒），金边上走一点流光（glint），会动的东西更讲究（落叶、蛇信、铃摆、旋风）。
     犀渠 青黑、骨白、一线暗金｜犀角、牛蹄、被踏碎的古木年轮（裂缝透暗金、一明一暗）、飘落的枯叶
     鲲鹏 深海蓝、云白、霜银｜鱼鳞一层层化成羽毛、垂天之翼、小旋风
     相柳 墨黑、毒绿、腥红｜九个蛇首、蛇颈、毒涎（会滴）、赭黄封土
     沉渊三祝 墨蓝、苍白、潮银｜三枚祝铃（会摆）、竖瞳（会眨）、往回卷的潮纹、锁链；人形祭司，带一点「咒」的味道 */
  const XQ = { blk: '#26363a', blkD: '#151e22', blkL: '#42585e', bone: '#eee6cc', boneD: '#b8ac8a', gold: '#c8a040', goldL: '#ffd870', wood: '#6a5236', woodL: '#a2825a', leaf: '#b08a3c', vine: '#4e5e2e' };
  const KP = { sea: '#1a3a6e', seaD: '#0f2448', seaL: '#3a64a4', cloud: '#eef2f8', cloudD: '#c2cad8', frost: '#cfe2f0', frostL: '#f6fbff' };
  const XL = { blk: '#1c1a22', blkL: '#363244', grn: '#62e050', grnD: '#2a8a2a', scale: '#24402a', red: '#c81e3a', redL: '#ff5a6a', clay: '#b8862a', clayD: '#7a561a' };
  const CZ = { blue: '#1e2a4a', blueD: '#121a30', blueL: '#3a4c78', pale: '#e8ecef', paleD: '#b8c0c8', silver: '#a8c0c8', silverL: '#e4f2f6', grn: '#6ae0b0' };
  Object.assign(WEAR_U, {
    q1_feet: { u: 'q1_feet', pal: [XQ.blk, XQ.blkD, XQ.gold, XQ.bone] }, q1_feet2: { u: 'q1_feet2', pal: [XQ.blk, XQ.blkD, XQ.gold, XQ.bone] }, q1_feet3: { u: 'q1_feet3', pal: [XQ.blkL, XQ.blkD, XQ.gold, XQ.bone] },
    q1_mace: { u: 'q1_mace', pal: [XQ.blk, XQ.blkD, XQ.gold, XQ.bone] },
    q2_legs: { u: 'q2_legs', pal: [KP.sea, KP.seaD, KP.frost, KP.cloud], x: { pants: KP.sea, pantsF: KP.seaD } }, q2_legs2: { u: 'q2_legs2', pal: [KP.sea, KP.seaD, KP.frost, KP.cloud], x: { pants: KP.seaD, pantsF: '#0a1830' } }, q2_legs3: { u: 'q2_legs3', pal: [KP.seaL, KP.seaD, KP.frost, KP.cloud], x: { pants: KP.seaD, pantsF: '#0a1830' } },
    q2_bow: { u: 'q2_bow', pal: [KP.sea, KP.seaD, KP.frost, KP.cloud] },
    q3_head: { u: 'q3_head', pal: [XL.blk, XL.scale, XL.grn, XL.red] }, q3_head2: { u: 'q3_head2', pal: [XL.scale, '#16281a', XL.grn, XL.red] }, q3_head3: { u: 'q3_head3', pal: [XL.blk, XL.blkL, XL.grn, XL.red] },
    q3_staff: { u: 'q3_staff', pal: [XL.blk, XL.blkL, XL.grn, XL.red] },
    q4_hands: { u: 'q4_hands', pal: [CZ.blue, CZ.blueD, CZ.silver, CZ.pale] }, q4_hands2: { u: 'q4_hands2', pal: [CZ.blueL, CZ.blueD, CZ.silver, CZ.pale] }, q4_hands3: { u: 'q4_hands3', pal: [CZ.blue, CZ.blueD, CZ.silver, CZ.pale] },
    q4_dagger: { u: 'q4_dagger', pal: [CZ.silver, CZ.blueD, CZ.silverL, CZ.blue] },
  });
  Object.assign(UHM, { q3_head: ['hood', 2.45], q3_head2: ['helm', 2.3], q3_head3: ['helm', 2.75] });

  /* —— 天倾墟的小零件 —— */
  const qgem = (x, y, r, t, far) => { if (!far) { glow(x, y, r * 4.2, 'rgba(255,214,120,.9)', .14); for (let i = 0; i < 4; i++) { const b = t * .5 + i * PI / 2; lineC(x + Math.cos(b) * r * 1.45, y + Math.sin(b) * r * 1.45, x + Math.cos(b) * r * 2.4, y + Math.sin(b) * r * 2.4, 'rgba(255,224,140,.9)', .6) } } ygem(x, y, r, t, far) };      // 天倾晶：紫晶外面一圈慢慢转的金芒
  const glint = (pts, t, sp, ph) => { const n = pts.length / 2 - 1, seg = []; let tot = 0; for (let i = 0; i < n; i++) { const l = Math.hypot(pts[i * 2 + 2] - pts[i * 2], pts[i * 2 + 3] - pts[i * 2 + 1]); seg.push(l); tot += l } let d = frac(t * sp + (ph || 0)) * tot * 1.8; if (d > tot) return; for (let i = 0; i < n; i++) { if (d <= seg[i]) { const k = d / (seg[i] || 1), x = lerp(pts[i * 2], pts[i * 2 + 2], k), y = lerp(pts[i * 2 + 1], pts[i * 2 + 3], k); glow(x, y, 3.4, 'rgba(255,244,210,.95)', .5); spark(x, y, 1.1, '#fffbe8'); return } d -= seg[i] } };      // 金边上走过一点流光
  const treeRings = (x, y, rx, ry, t, far) => { ell(x, y, rx, ry, far ? dk(XQ.wood, .7) : XQ.wood, .9); c.strokeStyle = far ? 'rgba(0,0,0,.3)' : XQ.woodL; c.lineWidth = .6; for (let i = 1; i <= 3; i++) { c.beginPath(); c.ellipse(x + i * .15, y, rx * (1 - i * .24), ry * (1 - i * .24), 0, .4, TAU - .3); c.stroke() } if (far) return; const g = .55 + .35 * Math.sin(t * 2.2 + x * .3); c.beginPath(); c.moveTo(x - rx * .1, y - ry); c.lineTo(x + rx * .25, y - ry * .3); c.lineTo(x - rx * .15, y + ry * .2); c.lineTo(x + rx * .1, y + ry); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(); c.strokeStyle = 'rgba(255,206,96,' + g.toFixed(2) + ')'; c.lineWidth = .9; c.stroke(); glow(x, y, rx * 1.8, 'rgba(255,200,90,.85)', .16 * g) };      // 一块被踏碎的古木年轮，裂缝里透一线暗金
  const leafD = (x, y, t, ph, s) => { const k = frac(t * .32 + ph), lx = x - k * 8 * s, ly = y - Math.sin(k * PI) * 4.5 * s + k * 2; c.save(); c.globalAlpha *= Math.sin(k * PI); c.translate(lx, ly); c.rotate(k * 5 + ph * 6); c.beginPath(); c.moveTo(-1.7 * s, 0); c.quadraticCurveTo(0, -1.3 * s, 1.7 * s, 0); c.quadraticCurveTo(0, 1.3 * s, -1.7 * s, 0); c.closePath(); fs(XQ.leaf, .5); c.restore() };      // 一片飘起来的枯叶
  const snakeH = (x, y, ang, r, col, eye, open, far, t) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(-r * .7, -r * .5); c.quadraticCurveTo(r * .8, -r * .78, r * 1.5, -r * .14); if (open) { c.lineTo(r * .55, r * .06); c.lineTo(r * 1.35, r * .62) } else c.lineTo(r * 1.5, r * .12); c.quadraticCurveTo(r * .6, r * .62, -r * .7, r * .48); c.closePath(); fs(col, .9);
    if (open) { c.fillStyle = '#3a0a10'; c.beginPath(); c.moveTo(r * .55, r * .04); c.lineTo(r * 1.42, -r * .1); c.lineTo(r * 1.3, r * .52); c.closePath(); c.fill(); for (const [a, b] of [[1.2, -.1], [1.15, .48]]) poly([r * a - r * .1, r * b, r * a, r * b + (b < 0 ? r * .34 : -r * .34), r * a + r * .08, r * b], '#f4f0e0', 0) } else if (!far && t !== undefined && frac(t * .4 + x * .05) < .25) { lineC(r * 1.5, 0, r * 2.2, r * .05, XL.red, .5) }
    if (!far) glow(r * .5, -r * .28, r * .8, 'rgba(98,224,80,.9)', .35); ell(r * .5, -r * .28, r * .2, r * .15, far ? '#2a6a22' : XL.grn, 0); c.restore() };      // 一只蛇首（ang 是嘴朝的方向）；不张嘴的偶尔吐一下信子
  const bellP = (x, y, r, col, a, far) => { c.save(); c.translate(x, y); c.rotate(a || 0); lineC(0, -r * 1.45, 0, -r * .85, far ? '#3a4048' : CZ.silver, .7); c.beginPath(); c.moveTo(-r * .5, -r * .9); c.quadraticCurveTo(-r * .66, r * .15, -r, r * .62); c.lineTo(r, r * .62); c.quadraticCurveTo(r * .66, r * .15, r * .5, -r * .9); c.quadraticCurveTo(0, -r * 1.15, -r * .5, -r * .9); c.closePath(); fs(col, .7); if (!far) lineC(-r * .55, r * .22, r * .55, r * .22, 'rgba(255,255,255,.4)', .5); ell(0, r * .8, r * .2, r * .2, CZ.pale, .4); c.restore() };      // 一枚祝铃（a 摆的角度）
  const slitEye = (x, y, w, h, t, ph, far) => { const bl = frac(t * .19 + ph) > .93 ? .12 : 1; if (!far) glow(x, y, w * 2.4, 'rgba(106,224,176,.9)', .3); c.beginPath(); c.moveTo(x, y - h * bl); c.quadraticCurveTo(x + w, y, x, y + h * bl); c.quadraticCurveTo(x - w, y, x, y - h * bl); c.closePath(); fs(CZ.pale, .6); if (bl > .5) ell(x, y, w * .2, h * .74, far ? '#2a6a50' : CZ.grn, 0), ell(x, y, w * .07, h * .6, INK, 0) };      // 一只苍白的竖瞳（会眨）
  const tideCurl = (x, y, l, r, col, lw, dir) => { c.save(); c.translate(x, y); c.scale(dir || 1, 1); c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * .4, -r * .6, 0, -r * .3); for (let i = 0; i <= 14; i++) { const a = -PI / 2 + i * .45, rr = r * (1 - i / 18); c.lineTo(Math.cos(a) * rr + r * .1, Math.sin(a) * rr + r * .7 - r) } c.strokeStyle = col; c.lineWidth = lw || .8; c.lineCap = 'round'; c.stroke(); c.restore() };      // 一道往回卷的潮纹
  const scaleRows = (x0, y0, x1, y1, rows, w, col, edge) => { for (let j = 0; j < rows; j++) { const k = (j + .5) / rows, cx = lerp(x0, x1, k), cy = lerp(y0, y1, k); for (const o of [-1, 0, 1]) { const xx = cx + o * w * .62 + (j % 2 ? w * .31 : 0); if (Math.abs(xx - cx) > w * 1.1) continue; c.beginPath(); c.arc(xx, cy, w * .34, .15, PI - .15); c.strokeStyle = col; c.lineWidth = .9; c.stroke(); if (edge) { c.beginPath(); c.arc(xx, cy + .3, w * .34, .3, PI - .3); c.strokeStyle = edge; c.lineWidth = .5; c.stroke() } } } };      // 沿腿一行行鱼鳞

  /* —— 犀渠：鞋 —— */
  Object.assign(UBOOT, {
    /* 撼林布履（布）：青黑厚布履，鞋头一枚弯弯的骨白犀角往上翘；鞋帮绣一圈碎裂的古木年轮、裂缝透暗金；鞋底描金、金边上走流光；走一步脚边飘起两片枯叶 */
    q1_feet(s, K, P, far, H) {
      const L = K.lim, fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.6, .86, 4.9, ca); H.toe(ca, .6);
      taper([fx + 4.6 * L, fy - 2.6, fx + 7.4 * L, fy - 3, fx + 9.4 * L, fy - 4.4, fx + 10.2 * L, fy - 7], 1.7 * L, .2, far ? dk(XQ.bone, .7) : XQ.bone, .9, [.3], 'rgba(120,100,60,.5)');
      treeRings(fx + .8 * L, fy - 2.1, 2.2 * L, 1.35, t, far);
      lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, INK, 2.6); lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, s.c3, 1.3);
      if (!far) { glint([fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5], t, .3, fx * .01); leafD(fx - 1, fy - 1.6, t, 0, L * .9); leafD(fx + 1.4, fy - .8, t, .5, L * .8) }
    },
    /* 渠蹄皮靴（皮）：青黑犀皮高靴，靴底做成分趾的牛蹄；踝上三道骨白皮绳、绳头各坠一截磨亮的断角（会晃）；靴筒外侧压一块年轮纹 */
    q1_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.24, .84, 5.4, ca); H.toe(ca, .7);
      poly([fx - 3.2 * L, fy - 1.4, fx + 6.6 * L, fy - 1.8, fx + 7 * L, fy + .6, fx - 3.4 * L, fy + .6], far ? '#0c1012' : XQ.blkD, 1); poly([fx + 3.4 * L, fy - 3.6, fx + 4.4 * L, fy + .6, fx + 3 * L, fy + .6], INK, 0); if (!far) lineC(fx - 3 * L, fy - 1.3, fx + 6.4 * L, fy - 1.7, s.c3, .7);
      treeRings(lerp(kx, fx, .38), lerp(ky, fy, .38), 2.2 * L, 2.6 * L, t, far);
      for (let i = 0; i < 3; i++) { const k = .62 + i * .08, x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, INK, 2); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, far ? XQ.boneD : XQ.bone, 1); if (!far || i === 1) { const a = PI * .62 + Math.sin(t * 2.6 + i * 1.3) * .2; taper([x - 2.6 * L, y + .4, x - 2.6 * L + Math.cos(a) * 1.4, y + .4 + Math.sin(a) * 1.4, x - 2.6 * L + Math.cos(a) * 2.6, y + .4 + Math.sin(a) * 2.6, x - 2.6 * L + Math.cos(a) * 3.4 * L, y + .4 + Math.sin(a) * 3.4 * L], .9 * L, .15, far ? XQ.boneD : XQ.bone, .7) } }
      H.ring(.24, 2.9, INK, 3.2); H.ring(.24, 2.85, s.c3, 1.6);
    },
    /* 踏柱重靴（板）：乌青重靴，靴面一整块犀角磨的护甲、前端一根短角往前冲；护胫嵌一圈踏碎的古木年轮、碎缝透暗金；后跟两枚骨白蹄钉；靴口金边走流光 */
    q1_feet3(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], m = far ? s.caf : s.ca, t = K.t;
      H.shaft(0, .78, 5.9, m); H.toe(m, 1.1);
      poly([fx - .8 * L, fy - 4, fx + 5 * L, fy - 3.7, fx + 6.6 * L, fy - 1.4, fx + .2 * L, fy - 1.2], far ? '#141c1e' : XQ.blkD, 1); if (!far) lineC(fx + .4 * L, fy - 3.4, fx + 4.6 * L, fy - 3.2, 'rgba(255,255,255,.25)', .8);
      taper([fx + 5.2 * L, fy - 2.8, fx + 7 * L, fy - 3.2, fx + 8.6 * L, fy - 4, fx + 9.8 * L, fy - 5.6], 1.5 * L, .2, far ? dk(XQ.bone, .7) : XQ.bone, .9, [.3], 'rgba(120,100,60,.5)');
      treeRings(lerp(kx, fx, .34) + .6 * L, lerp(ky, fy, .34), 2.6 * L, 3.1 * L, t, far);
      for (const dy of [-1.1, -2.9]) ell(fx - 3 * L, fy + dy, .75 * L, .75 * L, far ? XQ.boneD : XQ.bone, .5);
      H.ring(.05, 3.05, INK, 3.4); H.ring(.05, 3, s.c3, 1.9); H.ring(.62, 2.95, INK, 2.6); H.ring(.62, 2.9, s.c3, 1.2);
      if (!far) { const x = lerp(kx, fx, .05), y = lerp(ky, fy, .05) + (.05 < .1 ? 1 : 0); glint([x - 3 * L, y, x + 3 * L, y + .3], t, .28, kx * .01) }
    },
  });
  /* —— 鲲鹏：腿 —— */
  Object.assign(ULEG, {
    /* 化羽长裤（布）不穿长袍时：深海蓝长裤，小腿上一行行鱼鳞，往上一层层化成云白的羽毛；裤脚一圈霜银羽尖（会飘） */
    q2_legs(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], t = K.t;
      if (!far) scaleRows(lerp(kx, fx, .35), lerp(ky, fy, .35), lerp(kx, fx, .78), lerp(ky, fy, .78), 3, 4.6 * lim, 'rgba(0,0,0,.45)', KP.frost);
      for (let i = 0; i < 3; i++) { const k = .2 + i * .25, x = lerp(P[0], kx, k) - 1.8 * lim, y = lerp(P[1], ky, k); feather(x, y, PI + .55 + Math.sin(t * 2.6 + i) * .05, (4.6 - i * .3) * lim, 1.8, far ? KP.cloudD : KP.cloud, KP.frost) }
      for (let i = 0; i < 3; i++) feather(lerp(kx, fx, .86) - 2 * lim + i * 2 * lim, lerp(ky, fy, .86), PI + (i - 1) * .3 + Math.sin(t * 3 + i) * .1, 3.6 * lim, 1.5, far ? KP.cloudD : KP.cloud, KP.frostL);
    },
    /* 鲲鳞皮裤（皮）：深蓝鲲鳞缀的皮裤，每片鳞镶霜银边；膝上一片展开的云白小翼；外侧一道云白旋风纹卷到腰 */
    q2_legs2(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], t = K.t;
      limb([P[0], P[1] + 2, lerp(P[0], kx, .9), lerp(P[1], ky, .9)], 5 * lim, far ? KP.seaD : KP.sea);
      scaleRows(lerp(P[0], kx, .1), lerp(P[1], ky, .1) + 2, lerp(P[0], kx, .85), lerp(P[1], ky, .85), 3, 5 * lim, 'rgba(0,0,0,.45)', far ? null : KP.frost);
      if (!far) { c.beginPath(); c.moveTo(P[0] - 2.4 * lim, P[1] + 1); c.quadraticCurveTo(lerp(P[0], kx, .5) - 3.4 * lim, lerp(P[1], ky, .5), kx - 2.2 * lim, ky - 1); c.strokeStyle = KP.cloud; c.lineWidth = 1; c.stroke(); swirlP(kx - 2 * lim, ky - 1.6, 1.8, KP.cloud, .8, t * 1.4) }
      wingP(kx + .4, ky - .6, -PI / 2 - .2, 5.4 * lim, far ? KP.cloudD : KP.cloud, far ? null : KP.frost, 3, t, 1);
      ell(kx + .6, ky, 2.4 * lim, 2.2 * lim, far ? KP.seaD : KP.seaL, 1); if (!far) ell(kx + .6, ky, .8, .8, KP.frostL, .5);
    },
    /* 垂天腿甲（板）：深海蓝鳞甲，下半截一行行鱼鳞、往上化成羽片；膝甲是一对收拢的大鹏翅膀（云白、霜银边）；甲边一圈霜银流光 */
    q2_legs3(s, K, P, far) {
      const lim = K.lim, kx = P[2], ky = P[3], t = K.t, a = [P[0], P[1] + 2], b = [lerp(P[0], kx, .86), lerp(P[1], ky, .86)];
      limb([a[0], a[1], b[0], b[1]], 5.6 * lim, far ? KP.seaD : s.c1);
      scaleRows(lerp(a[0], b[0], .5), lerp(a[1], b[1], .5), b[0], b[1], 2, 5.4 * lim, 'rgba(0,0,0,.45)', far ? null : KP.frost);
      for (let i = 0; i < 3; i++) { const k = .1 + i * .14; feather(lerp(a[0], b[0], k) + (i - 1) * 1.6 * lim, lerp(a[1], b[1], k) - 1, PI + (i - 1) * .2, 4.6 * lim, 2, far ? KP.seaD : KP.seaL, far ? null : KP.frost) }
      for (const [ang, l, ph] of [[PI + .5, 9.6, 0], [-PI / 2 - .35, 7.6, .7]]) wingP(kx + .2, ky - .6, ang, l * lim, far ? KP.cloudD : KP.cloud, far ? null : KP.frost, 5, t + ph, 1);
      ell(kx + .6, ky, 3.1 * lim, 2.9 * lim, far ? KP.seaD : KP.seaL, 1.1);
      if (!far) { c.beginPath(); c.arc(kx + .6, ky, 2.1 * lim, PI * 1.05, PI * 1.95); c.strokeStyle = KP.frostL; c.lineWidth = 1; c.stroke(); glint([kx - 1.5 * lim, ky - 1.2, kx + .6, ky - 2.1 * lim, kx + 2.7 * lim, ky - 1.2], t, .35, kx * .01) }
    },
  });
  Object.assign(UFLAP, {
    /* 化羽长裤不穿长袍时：腰下一圈云白长羽像收拢的翅尖、羽尖霜银，腰上一道鳞纹带 */
    q2_legs(s, K, wy) { const { hw, leg, ph, mv, t } = K; for (let i = 0; i < 6; i++) { const u = i / 5; feather(lerp(-hw * .95, hw * .9, u), wy + .6, PI + (u - .5) * .45 + Math.sin(t * 2.6 + i) * .05 + Math.sin(ph + i) * mv * .08, leg * (.44 + (i % 2) * .06), 2.4, i % 2 ? KP.cloudD : KP.cloud, KP.frostL) } lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, INK, 3); lineC(-hw * 1.02, wy + .9, hw * 1.02, wy + .9, KP.sea, 1.8); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(lerp(-hw * .8, hw * .8, i / 4), wy + .4, 1, .2, PI - .2); c.strokeStyle = KP.frost; c.lineWidth = .6; c.stroke() } },
    /* 鲲鳞皮裤：两片鲲鳞皮裙，鳞镶霜银边，下沿一排云白短羽；一道旋风纹 */
    q2_legs2(s, K, wy) { const { hw, leg, ph, mv, t } = K, len = .44 * leg; for (let i = 0; i < 2; i++) { const x0 = lerp(-hw * .95, hw * .95, i / 2), x1 = lerp(-hw * .95, hw * .95, (i + 1) / 2), off = (i - .5) * .9 + Math.sin(ph + i) * mv * 1.2, y1 = wy + len; poly([x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1], i ? KP.seaD : KP.sea, 1.1); scaleRows((x0 + x1) / 2, wy + 1.4, (x0 + x1) / 2 + off, y1 - 1, 3, (x1 - x0) * .9, 'rgba(0,0,0,.4)', KP.frost); for (let j = 0; j < 3; j++) feather(lerp(x0 + off, x1 + off, (j + .5) / 3), y1 - .6, PI + (j - 1) * .2 + Math.sin(t * 3 + j + i) * .06, 3.4, 1.4, KP.cloud, KP.frostL) } swirlP(hw * .35, wy + len * .4, 1.6, KP.cloud, .8, t * 1.4); lineC(-hw, wy + .9, hw, wy + .9, KP.frost, 1.1) },
    /* 垂天腿甲：三片深海蓝裙甲，下截鱼鳞、上截羽片，下沿收成羽尖描霜银；身后一片长羽甲；腰上霜银流光、嵌天倾晶 */
    q2_legs3(s, K, wy) {
      const { hw, leg, ph, mv, t } = K, n = 3, len = .4 * leg;
      feather(-hw * .9, wy + 1, PI + .5 + Math.sin(ph) * mv * .1 + Math.sin(t * 2.2) * .04, len * 1.2, 2.8, KP.cloud, KP.frostL);
      for (let i = 0; i < n; i++) { const x0 = lerp(-hw, hw, i / n), x1 = lerp(-hw, hw, (i + 1) / n), off = (i - 1) + Math.sin(ph + i) * mv * 1.2, y1 = wy + len, xm = (x0 + x1) / 2 + off;
        poly([x0, wy + .6, x1, wy + .6, x1 + off, y1 - 2.4, xm, y1 + 1.2, x0 + off, y1 - 2.4], i % 2 ? KP.seaD : s.c1, 1.1);
        scaleRows((x0 + x1) / 2 + off * .4, wy + len * .35, xm, y1 - 2, 2, (x1 - x0) * .9, 'rgba(0,0,0,.45)', null);
        c.strokeStyle = 'rgba(207,226,240,.75)'; c.lineWidth = .7; c.beginPath(); c.moveTo(x1 + off - .6, y1 - 2.6); c.lineTo(xm, y1 - .1); c.lineTo(x0 + off + .6, y1 - 2.6); c.stroke() }
      lineC(-hw, wy + .9, hw, wy + .9, INK, 3); lineC(-hw, wy + .9, hw, wy + .9, KP.frostL, 1.4); glint([-hw, wy + .9, hw, wy + .9], t, .3, .4); qgem(0, wy + len * .26, .9, t);
    },
  });
  Object.assign(UPAN, {
    /* 化羽长裤穿在长袍里：前襟里的下裳深海蓝，下半截一行行鱼鳞，往上化成云白的羽，羽尖霜银 */
    q2_legs(s, K, px, py) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const u = (i + .5 + (j % 2) * .5) / 6.4, v = .66 + j * .12; c.beginPath(); c.arc(px(u, v), py(v), 1.6, .15, PI - .15); c.strokeStyle = KP.frost; c.lineWidth = .7; c.stroke() } for (let i = 0; i < 6; i++) { const u = (i + .5) / 6; feather(px(u, .12), py(.12), PI + (u - .5) * .3 + Math.sin(K.t * 3 + i) * .06, (py(.6) - py(.12)), 1.9, i % 2 ? KP.cloudD : KP.cloud, KP.frostL) } },
  });

  /* —— 相柳：头 —— */
  Object.assign(UHEAD, {
    /* 九首兜帽（布）：墨黑兜帽，帽身一片片暗绿蛇鳞，帽檐一圈九个小蛇首往前探、眼睛一点毒绿；帽尖垂一滴凝住的腥红毒涎（隔一会儿滴下一滴）；帽前嵌天倾晶 */
    q3_head(s, t, B, r) {
      const A = s.c1, hx = X(0), hy = Y(0);
      S('M-.92 -.72Q-1.5 -.8 -1.62 -.2Q-1.4 -.1 -1.16 -.2Z', A, 1.1); { const tx = X(-1.58), ty = Y(-.14), k = frac(t * .4); ell(tx, ty + 1, r * .09, r * .12, XL.red, .6); if (k < .6) { ell(tx, ty + 2 + k * r * 1.6, r * .06, r * .09, XL.redL, 0) } }
      for (const [x0, a, l, open] of [[-.5, -1.95, 1.05, 0], [-.15, -1.62, 1.2, 1], [.2, -1.3, .95, 0]]) { const sx = X(x0), sy = Y(-1.12), sw = Math.sin(t * 1.9 + x0 * 5) * .05, ex = sx + Math.cos(a + sw) * r * l, ey = sy + Math.sin(a + sw) * r * l; taper([sx, sy + r * .1, sx + Math.cos(a) * r * l * .4 - r * .15, sy + Math.sin(a) * r * l * .45, ex - r * .12, ey + r * .15, ex, ey], r * .2, r * .1, A, 1, [.45], XL.red); snakeH(ex, ey, a + 1.15, r * .22, XL.blkL, XL.grn, open, 0, t + x0 * 3) }
      S(HOOD, A, 1.3); inside(HOOD, () => { dark(-1.5, -1.5, .7, 2.6, .2); for (let j = 0; j < 4; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.2 + j * .26), KX * .15, .2, PI - .2); c.strokeStyle = 'rgba(80,160,70,.4)'; c.lineWidth = .8; c.stroke() } });
      c.fillStyle = 'rgba(10,20,10,.3)'; P('M1.08 -.1Q.5 -.78 -.26 -.5Q-.36 -.24 -.3 -.06Q.4 -.36 1.04 .1Z'); c.fill();
      TI(HOODRIM, YG, 2.2); TI(HOODRIM, XL.red, .7);
      const rim = [[1.06, -.12], [.86, -.36], [.62, -.54], [.36, -.62], [.1, -.6], [-.12, -.52], [-.28, -.36], [-.36, -.1], [-.4, .2]];
      rim.forEach(([u, v], i) => { const a = -.15 - i * .14 + Math.sin(t * 2.2 + i) * .05; snakeH(X(u) + Math.cos(a) * r * .12, Y(v) - r * .06, a, r * .2, i % 2 ? '#4a4658' : '#2c2a36', XL.grn, i === 4, 0, t + i) });
      qgem(X(.4), Y(-.92), 1.05, t);
    },
    /* 相柳皮盔（皮）：毒绿鳞皮盔，额前一只张口的蛇首当护额、獠牙垂到眉骨；脑后分出八条短蛇颈像散开的发辫，每条颈尖一点腥红（会轻轻摆） */
    q3_head2(s, t, B, r) {
      for (let i = 0; i < 8; i++) { const a0 = PI + .75 - i * .21, sw = Math.sin(t * 2 + i * .8) * .07, l = r * (1 + (i % 2) * .25), x0 = X(-.7), y0 = Y(-1 + i * .16), x3 = x0 + Math.cos(a0 + sw) * l, y3 = y0 + Math.sin(a0 + sw) * l; taper([x0, y0, x0 + Math.cos(a0) * l * .35, y0 + Math.sin(a0) * l * .35 + r * .1, x3 + r * .1, y3 - r * .1, x3, y3], r * .16, r * .08, i % 2 ? s.c2 : s.c1, .9, [.6], XL.red); snakeH(x3, y3, a0 + sw, r * .14, i % 2 ? s.c2 : s.c1, XL.grn, 0, 0, t + i) }
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .24); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .32 + (j % 2 ? .16 : 0)), Y(-1.16 + j * .24), KX * .15, .2, PI - .2); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.arc(X(i * .32 + (j % 2 ? .16 : 0)), Y(-1.2 + j * .24), KX * .1, PI * 1.2, PI * 1.6); c.strokeStyle = 'rgba(140,240,110,.35)'; c.lineWidth = .6; c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); TI('M-1.02 -.5Q0 -.86 1.02 -.44', YG, 1.5); TI('M-1.02 -.5Q0 -.86 1.02 -.44', XL.red, .5);
      const mx = X(.36), my = Y(-.9), k = r * .42; c.save(); c.translate(mx, my); S2(); function S2() { c.beginPath(); c.moveTo(-k * 1.2, -k * .3); c.quadraticCurveTo(-k * .2, -k * 1.1, k * 1.1, -k * .4); c.lineTo(k * 1.5, k * .05); c.lineTo(k * .3, k * .15); c.lineTo(-k * .9, k * .25); c.closePath(); fs(s.c1, 1.1); c.fillStyle = '#3a0a10'; c.beginPath(); c.moveTo(-k * .6, k * .2); c.lineTo(k * 1.4, k * .05); c.lineTo(k * 1.1, k * .5); c.lineTo(-k * .4, k * .45); c.closePath(); c.fill(); for (const x of [.1, .9]) poly([x * k, k * .12, x * k + k * .12, k * .9, x * k + k * .24, k * .12], '#f4f0e0', .5); ell(k * .2, -k * .55, k * .16, k * .12, XL.grn, 0); glow(k * .2, -k * .55, k * .6, 'rgba(98,224,80,.9)', .35) } c.restore();
      qgem(X(-.6), Y(-.2), 1, t);
    },
    /* 九首重盔（板）：墨黑重盔，面甲是一只大蛇首张开的嘴（上颚压在额上、獠牙垂下、下颚护着下巴）；盔顶左右各四条蛇颈弯成一顶冠，九双眼都点毒绿；鳞边镶腥红，眉沿金线走流光 */
    q3_head3(s, t, B, r) {
      const A = s.c1;
      for (const j of [3, 2, 1, 0]) for (const side of [-1, 1]) { const i = j * 2 + (side > 0), sw = Math.sin(t * 1.8 + i * .9) * .05, x0 = X(-.12 + side * .14), y0 = Y(-1.12), ang = -PI / 2 + side * (.3 + j * .32), l = r * (1.15 - j * .14), x3 = x0 + Math.cos(ang + sw) * l, y3 = y0 + Math.sin(ang + sw) * l, bend = side * r * .25;
        taper([x0, y0, x0 + Math.cos(ang) * l * .35 - bend, y0 + Math.sin(ang) * l * .35, x3 - bend * .6, y3 + r * .12, x3, y3], r * .22, r * .1, j % 2 ? XL.blkL : A, 1, [.4, .7], XL.red);
        snakeH(x3, y3, ang + side * .9, r * .22, j % 2 ? XL.blkL : A, XL.grn, j === 0, 0, t + i) }
      const HM = 'M-1.12 .82C-1.48 -1.7 1.42 -1.76 1.18 -.46Q.7 -.66 .1 -.6L-.4 -.5Q-.34 .3 -.5 .86Z';
      S(HM, A, 1.3); inside(HM, () => { dark(-1.6, -1.8, .62, 2.8, .3); for (let j = 0; j < 4; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .36 + (j % 2 ? .18 : 0)), Y(-1.3 + j * .26), KX * .16, .2, PI - .2); c.strokeStyle = 'rgba(200,30,58,.45)'; c.lineWidth = .8; c.stroke() } c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.04), Y(-.42), KX * .8, PI * 1.24, PI * 1.56); c.stroke() });
      const J = 'M-.42 -.5Q.5 -.86 1.46 -.36L1.32 -.22Q.6 -.48 -.3 -.36Z'; S(J, XL.blkL, 1.1); for (const u of [.3, .7, 1.1]) poly([X(u - .06), Y(-.42 + (u - .3) * .1), X(u), Y(-.1 + (u - .3) * .1), X(u + .06), Y(-.42 + (u - .3) * .1)], '#f4f0e0', .5);
      for (const u of [.2, .62]) { ell(X(u), Y(-.72), r * .1, r * .07, XL.grn, 0); glow(X(u), Y(-.72), r * .3, 'rgba(98,224,80,.9)', .35) }
      S('M-.5 .86Q.2 1.06 .7 .84L.62 .7Q.1 .86 -.4 .66Z', XL.blkL, 1); TI('M-.42 -.5Q.5 -.86 1.46 -.36', s.c3 === XL.grn ? YG : YG, 1.1);
      glint([X(-.42), Y(-.5), X(.5), Y(-.72), X(1.46), Y(-.36)], t, .3, .2); qgem(X(-.66), Y(.04), 1.1, t);
    },
  });

  /* —— 沉渊三祝：手 —— */
  Object.assign(UHAND, {
    /* 沉祝缠手（布）：墨蓝长绢一圈圈斜缠到小臂，绢上苍白的祝纹；腕口潮银箍嵌天倾晶（不亮）；绢尾两条像水草一样飘（拳上三枚潮银小铃、指尖苍白，UHAND2） */
    q4_hands(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .08), w = 2.7 * lim;
      for (const [ph, l] of [[0, 8], [1.7, 6.4]]) ribbonP(p0[0] + d.nx * .6, p0[1] + d.ny * .6, l * lim, 1.9, K.t + (far ? .8 : 0), far ? CZ.blueD : s.c1, far ? null : CZ.silver, ph, .7, Math.atan2(d.uy, d.ux) + .4);
      limb([p0[0], p0[1], hx, hy], 5 * lim, far ? s.caf : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.35)' : 'rgba(232,236,239,.55)'; c.lineWidth = .8; c.lineCap = 'round';
      for (let i = 1; i < 7; i++) { const k = i / 7.4, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); c.beginPath(); c.moveTo(x - d.nx * w - d.ux * 1.4, y - d.ny * w - d.uy * 1.4); c.lineTo(x + d.nx * w + d.ux * .7, y + d.ny * w + d.uy * .7); c.stroke() }
      if (!far) { const m = along(A, .5); c.strokeStyle = CZ.pale; c.lineWidth = .7; c.beginPath(); c.moveTo(m[0] - d.nx * 1.4, m[1] - d.ny * 1.4); c.lineTo(m[0] + d.nx * 1.4, m[1] + d.ny * 1.4); c.moveTo(m[0] - d.ux * 1.2, m[1] - d.uy * 1.2); c.lineTo(m[0] + d.ux * 1.2, m[1] + d.uy * 1.2); c.stroke(); c.beginPath(); c.arc(m[0], m[1], 1.1, 0, TAU); c.stroke() }
      cuffBand(A, .86, 2.85 * lim, INK, 3.2); cuffBand(A, .86, 2.8 * lim, s.c3, 1.7);
      if (!far) { const m = along(A, .86); qgem(m[0], m[1], .75, K.t, 1) }
    },
    /* 腥瞳护手（皮）：深蓝鱼皮护手，一片片细鳞；手背一只苍白的竖瞳（UHAND2）；腕上绕一截潮银细链；腕口嵌天倾晶（不亮） */
    q4_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .2);
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      if (!far) for (let i = 1; i < 6; i++) { const k = i / 6, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); for (const o of [-1, 0, 1]) { c.beginPath(); c.arc(x + d.nx * o * 1.6 * lim, y + d.ny * o * 1.6 * lim, 1, d.a - PI / 2 + .3, d.a + PI / 2 - .3); c.strokeStyle = 'rgba(200,220,230,.35)'; c.lineWidth = .6; c.stroke() } }
      for (let i = 0; i < 6; i++) { const k = .72 + (i % 2) * .05, m = along(A, k), o = (i - 2.5) / 2.5; c.beginPath(); c.ellipse(m[0] + d.nx * o * 2.8 * lim, m[1] + d.ny * o * 2.8 * lim, .75, .5, d.a + (i % 2 ? PI / 2 : 0), 0, TAU); c.strokeStyle = far ? '#3a4a50' : CZ.silverL; c.lineWidth = .7; c.stroke() }
      cuffBand(A, .22, 2.9 * lim, INK, 3.2); cuffBand(A, .22, 2.85 * lim, s.c3, 1.6);
      if (!far) { const m = along(A, .22); qgem(m[0], m[1], .75, K.t, 1) }
    },
    /* 三祝铁掌（板）：墨蓝重手甲，喇叭口护腕两层，外层刻一道往回卷的潮银潮纹；腕口潮银边走流光、嵌天倾晶（不亮）；三片指甲铸成祝铃、指节链环拴一枚会摆的小铃（UHAND2） */
    q4_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .12), 4.8 * lim), a1 = P2([hx, hy], 2.8 * lim); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], far ? s.caf : s.ca, 1.2);
      const b0 = P2(along(A, .5), 4 * lim); poly([b0[0], b0[1], b0[2], b0[3], a1[2], a1[3], a1[0], a1[1]], far ? dk(s.c1, .7) : CZ.blueL, 1);
      if (!far) { const m = along(A, .3); c.save(); c.translate(m[0], m[1]); c.rotate(d.a + PI / 2); tideCurl(0, 0, 2.6 * lim, 1.6 * lim, CZ.silverL, .8, 1); c.restore() }
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 3.2); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.7);
      if (!far) { glint([a0[0], a0[1], a0[2], a0[3]], K.t, .35, hx * .01); const g = along(A, .14); qgem(g[0], g[1], .8, K.t, 1) }
    },
  });
  Object.assign(UHAND2, {
    q4_hands(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, -.4, .4, 1.2]) ell(hx + d.ux * r * .8 + d.nx * k * 1.1, hy + d.uy * r * .8 + d.ny * k * 1.1, .5, .5, far ? CZ.paleD : CZ.pale, 0); if (far) return; for (const [k, ph] of [[-1, 0], [0, .7], [1, 1.4]]) bellP(hx - d.ux * .4 + d.nx * k * 1.3, hy - d.uy * .4 + d.ny * k * 1.3 - .8, .8, CZ.silver, Math.sin(K.t * 4 + ph) * .3, 0) },
    q4_hands2(s, K, A, far, r) { const hx = A[4], hy = A[5]; slitEye(hx, hy - .2, r * .55, r * .78, K.t, hx * .01, far) },
    q4_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1, 0, 1]) { c.save(); c.translate(hx + d.ux * r * .75 + d.nx * k * 1.3, hy + d.uy * r * .75 + d.ny * k * 1.3); c.rotate(d.a + PI / 2); bellP(0, 0, .85, far ? CZ.blueD : CZ.silver, PI, far); c.restore() } if (far) return; c.beginPath(); c.ellipse(hx + d.nx * r * .6, hy + d.ny * r * .6 + .6, .9, .6, 0, 0, TAU); c.strokeStyle = CZ.silverL; c.lineWidth = .7; c.stroke(); bellP(hx + d.nx * r * .6, hy + d.ny * r * .6 + 2.6, .85, CZ.blue, Math.sin(K.t * 3.6 + hx * .1) * .35, 0) },
  });

  /* —— 兵器：犀渠角槌、扶摇长弓、腥涎之杖、逆潮双刺 —— */
  Object.assign(UWP, {
    /* 撼林角槌：槌头是一只完整的青黑犀渠头骨，一根骨白长角往前挺出、角根缠断藤，眼窝里一点暗金；柄上金箍、嵌天倾晶；配年轮纹圆木盾（USHD） */
    q1_mace(s, t, g) {
      limb([0, 8, 0, -21], 2.3, '#3a2a1e'); c.strokeStyle = XQ.vine; c.lineWidth = .9; c.beginPath(); for (let y = 6; y > -19; y -= 1) { const x = Math.sin(y * .6) * 1.3; y === 6 ? c.moveTo(x, y) : c.lineTo(x, y) } c.stroke();
      for (const y of [-17.4, -13.4]) { lineC(-2, y, 2, y + .6, INK, 2.6); lineC(-2, y, 2, y + .6, XQ.gold, 1.3) }
      c.save(); c.translate(0, -27); glow(2, -1, 9 + g * 8, 'rgba(255,200,90,.85)', .12 + g * .4);
      taper([4.6, -3.4, 9, -6, 13.4, -9.6, 16.6, -14.6], 2.8, .3, XQ.bone, 1.1, [.12, .26], 'rgba(120,100,60,.5)'); c.strokeStyle = XQ.vine; c.lineWidth = 1.1; for (const k of [0, 1.6]) { c.beginPath(); c.arc(5.4 + k, -4.4 - k * .6, 1.7, PI * .1, PI * 1.3); c.stroke() }
      c.beginPath(); c.moveTo(-6.4, 2.6); c.quadraticCurveTo(-7.4, -4.8, -1.4, -5.8); c.quadraticCurveTo(4.6, -6.4, 7.6, -2.6); c.lineTo(9.6, -.6); c.lineTo(9.4, 2); c.lineTo(5, 3.2); c.lineTo(2, 5.4); c.lineTo(-2.6, 5); c.closePath(); fs(XQ.blk, 1.3);
      c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.1; c.beginPath(); c.arc(-.6, -1, 4.2, PI * 1.1, PI * 1.6); c.stroke(); for (const [x, y] of [[-4, 1], [-2.4, 3], [6.6, 1.6]]) lineC(x, y, x + 1, y + .8, 'rgba(0,0,0,.4)', .7);
      ell(3, -2, 1.6, 1.3, '#0a0e10', .6); ell(3.2, -2, .55, .55, XQ.goldL, 0); glow(3.2, -2, 3, 'rgba(255,200,90,.9)', .4 + g * .4);
      for (const x of [6.8, 8.4]) poly([x - .5, 2.6, x, 4.4, x + .5, 2.4], XQ.bone, .5); taper([-2, -5.2, -3.6, -8.4, -5.8, -9.4, -7.6, -8.6], 1.4, .25, XQ.bone, .9);
      c.restore(); sheen(() => { c.beginPath(); c.moveTo(4.6, -30.4); c.lineTo(16.6, -41.6); c.lineTo(15, -40); c.closePath() }, -42, -30, t, '255,250,230', 2);
      qgem(0, -19.6, 1.1, t); ell(0, 9.6, 1.9, 1.9, XQ.gold, .9);
    },
    /* 扶摇长弓：弓身是一对张开的垂天之翼——外层云白长羽、内层深海蓝鳞羽（从鳞化成羽）；握把一节深蓝鲲鱼脊骨、嵌天倾晶；弓梢挂云白长羽；一拉弦，弦上卷起一缕霜银小旋风 */
    q2_bow(s, t, d) {
      const h = 24, q = (k, sg) => { const a = 1 - k; return [a * a * -1.5 + 2 * a * k * 8.4 + k * k * 4, sg * (a * a * h + 2 * a * k * 9.4)] };
      for (const sg of [-1, 1]) { for (let i = 6; i >= 0; i--) { const k = .04 + i * .13, p = q(k, sg), dir = sg < 0 ? lerp(-PI / 2 - .25, -.55, k) : lerp(PI / 2 + .25, .55, k), l = 14.4 - i * 1.2, fl = Math.sin(t * 2.8 + i * .6 + sg) * .04; feather(p[0] + .8, p[1], dir + PI / 2 + fl, l, 4.2, i % 2 ? KP.cloudD : KP.cloud, KP.frostL) }
        for (let i = 5; i >= 0; i--) { const k = .12 + i * .14, p = q(k, sg), dir = sg < 0 ? lerp(-PI / 2, -.3, k) : lerp(PI / 2, .3, k); feather(p[0] + .4, p[1], dir + PI / 2, 7 - i * .5, 2.4, i % 2 ? KP.seaD : KP.sea, KP.frost); c.beginPath(); c.arc(p[0] + .2, p[1], 1, 0, PI); c.strokeStyle = 'rgba(207,226,240,.6)'; c.lineWidth = .5; c.stroke() } }
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8.4, -9.4, 4, 0); c.quadraticCurveTo(8.4, 9.4, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.8; c.stroke(); c.strokeStyle = KP.seaD; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = KP.frostL; c.lineWidth = .7; c.stroke();
      for (const sg of [-1, 1]) for (const [dx, l, ph] of [[0, 9, 0], [1, 7, 1]]) feather(-1.5 + dx, sg * h, PI + .4 * sg + Math.sin(t * 2.4 + ph + sg) * .14, l, 1.9, KP.cloud, KP.frostL);
      for (let i = -2; i <= 2; i++) { ell(4.3, i * 1.5, 1.6, .7, KP.sea, .7); poly([5.6, i * 1.5 - .3, 7.2, i * 1.5 - .6, 5.6, i * 1.5 + .3], KP.seaL, .4) } qgem(4.3, -4.3, 1.1, t);
      bowString(-1.5, h, d, 'rgba(230,242,250,.95)', KP.frostL);
      if (d > .1) { const x = -1.5 - d * 9; c.save(); c.globalAlpha *= Math.min(1, d * 2); swirlP(x - 1, 0, 3.4, KP.frostL, 1, t * 6); swirlP(x - 2.4, -1.4, 2, KP.frost, .7, -t * 5); c.restore() }
    },
    /* 腥涎之杖：杖身是一条盘绕上去的墨黑蛇颈（一节节鳞、一圈圈盘），杖头分出三个蛇首——中间那只衔一颗发毒绿光的珠子，左右两只张着嘴；杖尾隔一会儿滴一滴腥红涎；颈上镶腥红鳞边、嵌天倾晶 */
    q3_staff(s, t, g) {
      c.beginPath(); for (let y = 15; y >= -20; y -= .5) { const x = Math.sin(y * .32) * 1.4; y === 15 ? c.moveTo(x, y) : c.lineTo(x, y) } c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.strokeStyle = XL.blk; c.lineWidth = 3.2; c.stroke();
      for (let y = 13; y > -19; y -= 2.4) { const x = Math.sin(y * .32) * 1.4; c.beginPath(); c.arc(x, y, 1.5, .3, PI - .3); c.strokeStyle = XL.red; c.lineWidth = .6; c.stroke() }
      { const k = frac(t * .35); ell(Math.sin(15 * .32) * 1.4, 16.4, .6, .8, XL.red, .4); if (k < .5) ell(Math.sin(15 * .32) * 1.4, 17.4 + k * 9, .4, .6, XL.redL, 0) }
      for (const [sg, ang, l] of [[-1, -PI / 2 - .7, 8], [1, -PI / 2 + .7, 8]]) { const x3 = Math.cos(ang) * l, y3 = -20 + Math.sin(ang) * l; taper([0, -19, sg * 1.4, -22, x3 - sg * 1, y3 + 2, x3, y3], 2.2, .7, XL.blkL, .9, [.5], XL.red); snakeH(x3, y3, ang + sg * .9, 2.6, XL.blk, XL.grn, 1, 0, t) }
      taper([0, -19, .6, -23, -.4, -26, 0, -29], 2.4, .8, XL.blk, 1); snakeH(0, -30, -PI / 2 + .1, 3, XL.blk, XL.grn, 0, 0, t);
      glow(.3, -34.4, 6 + g * 8, 'rgba(98,224,80,.9)', .4 + g * .4); ell(.3, -34.4, 1.8, 1.8, XL.grn, .9); ell(-.2, -35, .6, .5, '#eaffd8', 0);
      qgem(0, -18.6, 1.05, t);
    },
    /* 逆潮双刺：一对波浪形的潮银长刺，刃上一道道潮纹往回卷（像倒流的水），刃上走一道流光；护手是两道卷浪、嵌天倾晶；柄尾坠一枚会摆的墨蓝小铃 */
    q4_dagger(s, t, g, off) {
      const bl = () => { c.beginPath(); c.moveTo(-1.6, -2.4); for (let i = 0; i <= 6; i++) { const y = -2.4 - i * 2.6; c.quadraticCurveTo(-1.6 + (i % 2 ? -1.2 : .4), y - 1.3, -1.4 + (i % 2 ? .2 : -.6), y - 2.6) } c.lineTo(.3, -22); for (let i = 6; i >= 0; i--) { const y = -2.4 - i * 2.6; c.quadraticCurveTo(1.6 + (i % 2 ? 1.2 : -.4), y - 1.3, 1.4 + (i % 2 ? -.2 : .6), y) } c.closePath() };
      bl(); fs(s.c1, 1); c.save(); bl(); c.clip(); for (let i = 0; i < 4; i++) tideCurl(.2, -5 - i * 4.4, 1.2, 1.2, 'rgba(240,250,255,.7)', .6, i % 2 ? 1 : -1); c.fillStyle = 'rgba(20,30,60,.2)'; c.fillRect(0, -23, 3, 21); c.restore(); bl(); fs(null, 1); sheen(bl, -2.4, -22, t + (off ? .8 : 0), '220,240,255', 2.6);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(0, -2.2); c.quadraticCurveTo(sg * 3.4, -1.6, sg * 3.8, -3.8); c.quadraticCurveTo(sg * 3.6, -5.4, sg * 2.4, -4.8); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.6; c.stroke() }
      limb([0, -1.6, 0, 3.4], 1.9, s.c2); bellP(0, 5.6, 1.1, CZ.blue, Math.sin(t * 4.2 + (off ? 1 : 0)) * .35, 0); if (!off) qgem(0, -2.4, .85, t);
    },
  });
  USHD.q1_mace = (s, t) => { ell(0, 0, 8.8, 9.8, XQ.wood, 1.3); c.strokeStyle = XQ.woodL; c.lineWidth = .7; for (const k of [.8, .62, .44, .26]) { c.beginPath(); c.ellipse(.3, .2, 8.8 * k, 9.8 * k, 0, .3, TAU - .2); c.stroke() } c.beginPath(); c.moveTo(-1, -9.6); c.lineTo(1, -5); c.lineTo(-.6, -1); c.moveTo(1.4, 2); c.lineTo(-.4, 5.6); c.lineTo(1, 9.6); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.strokeStyle = 'rgba(255,206,96,.8)'; c.lineWidth = .7; c.stroke(); c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, TAU); c.strokeStyle = XQ.gold; c.lineWidth = 1.1; c.stroke();
    const gl = .6 + .3 * Math.sin(t * 2.4); glow(0, .4, 6, 'rgba(255,200,90,.9)', .3 * gl); c.beginPath(); c.moveTo(-2.6, -2.6); c.quadraticCurveTo(-3.4, 2.8, 0, 3.4); c.quadraticCurveTo(3.4, 2.8, 2.6, -2.6); c.lineTo(1.4, -2.6); c.quadraticCurveTo(1.8, 1.8, 0, 2); c.quadraticCurveTo(-1.8, 1.8, -1.4, -2.6); c.closePath(); fs(XQ.goldL, .9); for (const [x, y] of [[-2, -1], [2, -1], [-1.4, 2], [1.4, 2]]) ell(x, y, .3, .3, INK, 0) };      // 年轮纹圆木盾：一圈圈年轮、一道裂缝透暗金，盾心一枚发暗金光的牛蹄铁

  /* ================= 天倾墟后四个首领的紫装（帮手「卯」第六轮，2026-12-15）：全游戏最高的一档 =================
     照第五轮的规格（天倾晶 qgem、金边流光 glint、更大的轮廓、讲究的会动的光）。
     祝融 赤金、焦黑、熔岩橙｜火焰鬃、烈日纹、熔岩裂纹（一明一暗）、火种
     烬甲·叔戈 乌铁、烬红、灰白｜断戟（月牙刃）、烧焦的军旗、甲片缝里的余火、虎符
     兵主·蚩尤 青铜、血红、乌金｜铜头铁额、牛角、五兵（戈矛戟斧钺）、血红的雾
     怒触·共工 深渊青、浪白、赭石｜折断的天柱、蛇尾（赤发）、倒灌的洪水（翻卷的浪）、往西北斜——三件胸甲是全游戏最帅的胸甲 */
  const ZR = { gold: '#e8a020', goldL: '#ffd060', goldD: '#9a6410', char: '#2a201c', charL: '#4a3a32', lava: '#ff7a1a', lavaL: '#ffc060' };
  const SG = { iron: '#3a3e44', ironD: '#22252a', ironL: '#5e646c', ember: '#e04a24', emberL: '#ff8a4a', ash: '#d8d4cc', ashD: '#a8a49a' };
  const CY = { brz: '#9a7a3a', brzL: '#c8a85a', brzD: '#5e4a22', blood: '#b8141e', bloodL: '#ff4a4a', wj: '#2a2420', wjL: '#4a4038' };
  const GG = { aby: '#123a44', abyD: '#0a242c', abyL: '#2a6070', foam: '#f0f6f6', foamD: '#b8d0d4', och: '#a8582e', ochD: '#6e3418', ochL: '#d08a58', hair: '#c8281e' };
  Object.assign(WEAR_U, {
    q5_hands: { u: 'q5_hands', pal: [ZR.char, ZR.charL, ZR.gold, ZR.lava] }, q5_hands2: { u: 'q5_hands2', pal: [ZR.gold, ZR.goldD, ZR.char, ZR.lava] }, q5_hands3: { u: 'q5_hands3', pal: [ZR.gold, ZR.goldD, ZR.goldL, ZR.lava] },
    q5_staff: { u: 'q5_staff', pal: [ZR.char, ZR.charL, ZR.gold, ZR.lava] },
    q6_feet: { u: 'q6_feet', pal: [SG.ash, SG.ashD, SG.iron, SG.ember] }, q6_feet2: { u: 'q6_feet2', pal: [SG.ironD, '#141618', SG.ember, SG.ash] }, q6_feet3: { u: 'q6_feet3', pal: [SG.iron, SG.ironD, SG.ember, SG.ash] },
    q6_sword: { u: 'q6_sword', pal: [SG.ironL, SG.ironD, SG.ember, SG.ash] },
    q7_head: { u: 'q7_head', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] }, q7_head2: { u: 'q7_head2', pal: [CY.wj, CY.wjL, CY.brz, CY.blood] }, q7_head3: { u: 'q7_head3', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] },
    q7_mace: { u: 'q7_mace', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] }, q7_dagger: { u: 'q7_dagger', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] }, q7_bow: { u: 'q7_bow', pal: [CY.brz, CY.brzD, CY.blood, CY.brzL] },
    q8_chest: { u: 'q8_chest', pal: [GG.aby, GG.abyD, GG.abyL, GG.och], x: { acc: GG.abyD } }, q8_chest2: { u: 'q8_chest2', pal: [GG.aby, GG.abyD, GG.foam, GG.och], x: { acc: GG.abyD } }, q8_chest3: { u: 'q8_chest3', pal: [GG.abyL, GG.aby, GG.foam, GG.och], x: { cape: 3, acc: GG.aby } },
  });
  Object.assign(UHM, { q7_head: ['band', 2.05], q7_head2: ['helm', 2.3], q7_head3: ['helm', 2.95] });

  /* —— 小零件 —— */
  const pulse = (t, ph) => .55 + .45 * Math.sin(t * 2.6 + (ph || 0));
  const lavaCrack = (x0, y0, x1, y1, t, ph, w) => { const n = 4, pts = []; for (let i = 0; i <= n; i++) { const k = i / n; pts.push(lerp(x0, x1, k) + (i % 2 ? 1.1 : -.9), lerp(y0, y1, k)) } c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = (w || 1) + 1.2; c.stroke(); const p = pulse(t, ph); c.strokeStyle = 'rgba(255,' + (120 + p * 80 | 0) + ',30,1)'; c.lineWidth = w || 1; c.stroke(); glow((x0 + x1) / 2, (y0 + y1) / 2, 4, 'rgba(255,140,40,.9)', .18 * p) };      // 一道发亮的熔岩裂纹
  const sunDisc = (x, y, r, t, fl) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .2, x1 = x + Math.cos(a) * r * 1.9, y1 = y + Math.sin(a) * r * 1.9; poly([x + Math.cos(a - .22) * r * 1.05, y + Math.sin(a - .22) * r * 1.05, x1, y1, x + Math.cos(a + .22) * r * 1.05, y + Math.sin(a + .22) * r * 1.05], ZR.gold, .6); if (fl) flameT(x1, y1 + .6, 1.6 + .5 * Math.sin(t * 7 + i), ZR.lava, ZR.lavaL) } ell(x, y, r, r, ZR.goldL, .8); ell(x, y, r * .55, r * .55, ZR.lava, 0) };      // 烈日纹（fl：日芒尖上冒火）
  const lavaCore = (x, y, r, t, ph) => { const p = pulse(t * 1.3, ph); glow(x, y, r * 3, 'rgba(255,140,40,.95)', .2 + .3 * p); ell(x, y, r, r, ZR.char, .6); ell(x, y, r * .62, r * .62, p > .6 ? ZR.lavaL : ZR.lava, 0) };      // 一颗熔岩核（一明一暗）
  const flameMane = (x, y, ang, l, t, ph) => { const w = Math.sin(t * 6 + ph) * .12; c.save(); c.translate(x, y); c.rotate(ang + w); c.beginPath(); c.moveTo(-1.4, 0); c.quadraticCurveTo(-1.6, -l * .5, .3, -l); c.quadraticCurveTo(.4, -l * .55, 1.4, 0); c.closePath(); fs(ZR.gold, .7); c.beginPath(); c.moveTo(-.6, -l * .35); c.quadraticCurveTo(-.4, -l * .7, .3, -l); c.quadraticCurveTo(.2, -l * .6, .7, -l * .35); c.closePath(); c.fillStyle = ZR.lava; c.fill(); c.restore() };      // 一绺火焰形的鬃
  const banner2 = (x, y, ang, l, w, t, col) => { const e = ribbonP(x, y, l, w, t, col || SG.ash, SG.ember, 0, .4, ang); c.save(); c.globalAlpha *= .8; glow(e[0], e[1], 3, 'rgba(255,120,50,.9)', .5); c.restore(); poly([e[0] - 1.2, e[1] - 1, e[0] + .2, e[1] + 1.6, e[0] + 1.2, e[1] - .6], SG.ironD, 0) };      // 一截烧焦的旗穗：灰白、边上烬红、梢头焦黑
  const crescent = (x, y, ang, r, col, edge) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.arc(0, 0, r, -PI * .55, PI * .55); c.arc(-r * .35, 0, r * .82, PI * .5, -PI * .5, true); c.closePath(); fs(col, .9); c.beginPath(); c.arc(0, 0, r - .4, -PI * .45, PI * .45); c.strokeStyle = edge; c.lineWidth = .8; c.stroke(); c.restore() };      // 戟的月牙刃
  const tigerFace = (x, y, r, far) => { for (const sg of [-1, 1]) poly([x + sg * r * .5, y - r * .6, x + sg * r * .95, y - r * 1.2, x + sg * r * 1, y - r * .35], far ? SG.ironD : SG.iron, .6); ell(x, y, r, r * .9, far ? SG.ironD : SG.ironL, .9); if (far) return; for (const sg of [-1, 1]) { poly([x + sg * r * .2, y - r * .2, x + sg * r * .7, y - r * .35, x + sg * r * .62, y - r * .05], SG.ember, 0); lineC(x + sg * r * .5, y + r * .2, x + sg * r * .9, y + r * .1, SG.ash, .5) } lineC(x - r * .25, y - r * .7, x + r * .25, y - r * .7, SG.ash, .6); lineC(x, y - r * .7, x, y - r * .45, SG.ash, .6); poly([x - r * .3, y + r * .35, x + r * .3, y + r * .35, x, y + r * .7], SG.ironD, .4) };      // 破军的虎头
  const wuBing = (x, y, s, col, lw) => { const W = lw || .8; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = W / s; c.lineCap = 'round';
    const pole = (a, f) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 3); c.lineTo(0, -3.4); c.stroke(); f(); c.restore() };
    pole(-.7, () => { c.beginPath(); c.moveTo(0, -3.4); c.lineTo(1.4, -3); c.lineTo(0, -2.6); c.fill() });      // 戈
    pole(-.35, () => { c.beginPath(); c.moveTo(-.5, -3.2); c.lineTo(0, -4.4); c.lineTo(.5, -3.2); c.fill() });      // 矛
    pole(0, () => { c.beginPath(); c.moveTo(-.4, -3.4); c.lineTo(0, -4.4); c.lineTo(.4, -3.4); c.fill(); c.beginPath(); c.arc(.4, -2.6, .7, -PI / 2, PI / 2); c.stroke() });      // 戟
    pole(.35, () => { c.beginPath(); c.moveTo(0, -3.4); c.lineTo(1.3, -3.6); c.lineTo(1.3, -2.2); c.lineTo(0, -2.4); c.fill() });      // 斧
    pole(.7, () => { c.beginPath(); c.moveTo(0, -3.6); c.quadraticCurveTo(1.8, -3.4, 1.6, -2); c.lineTo(0, -2.2); c.fill() });      // 钺
    c.restore() };      // 五兵：戈矛戟斧钺五根并在一起（扇开）
  const oxHorn = (x, y, dir, l, w, col, tip, up, far) => { taper([x, y, x + dir * l * .35, y - l * .05 * up, x + dir * l * .75, y - l * .45 * up, x + dir * l * .55, y - l * .95 * up], w, .3, far ? dk(col, .75) : col, 1, [.18, .32], 'rgba(0,0,0,.3)', tip) };      // 一只牛角（dir 朝哪边，up 往上弯多少）
  const redMist = (x, y, r, t, ph) => { for (let i = 0; i < 3; i++) { const k = frac(t * .3 + i / 3 + (ph || 0)); c.save(); c.globalAlpha *= Math.sin(k * PI) * .55; c.beginPath(); c.ellipse(x - k * r * 1.2, y - k * r * .8, r * (.5 + k * .6), r * (.3 + k * .3), -.3, 0, TAU); c.fillStyle = 'rgba(200,30,40,.6)'; c.fill(); c.restore() } };      // 一缕缕往外飘的血雾
  const waveCrest = (x, y, w, h, col, edge, ph) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .2, y - h * 1.1, x + w * .62, y - h); c.quadraticCurveTo(x + w * .92, y - h * .92, x + w * .8, y - h * .5); c.quadraticCurveTo(x + w * .66, y - h * .62, x + w * .66, y - h * .38); c.quadraticCurveTo(x + w * .8, y - h * .12, x + w, y); c.closePath(); fs(col, .7); c.beginPath(); c.arc(x + w * .7, y - h * .58, h * .18, PI * 1.1, PI * 2.3); c.strokeStyle = edge; c.lineWidth = .7; c.stroke() };      // 一个翻卷的浪头（往右卷）
  const waveRows = (x0, x1, y, h, rows, t, colA, colB) => { for (let j = rows - 1; j >= 0; j--) { const n = Math.max(2, Math.round((x1 - x0) / (h * 2.2))), w = (x1 - x0) / n, yy = y - j * h * .85, off = Math.sin(t * 1.6 + j) * w * .18 + j * w * .3; for (let i = -1; i < n; i++) waveCrest(x0 + i * w + off, yy, w * 1.05, h, j % 2 ? colB : colA, GG.foamD, j) } };      // 一层层翻上来的浪（洪水倒灌）
  const brokenPillar = (x, y0, y1, w, t, tilt, far) => { c.save(); c.translate(x, y1); c.rotate(-(tilt || .18)); const h = y1 - y0, P = [-w / 2, 0, w / 2, 0, w / 2, -h * .78, w * .15, -h * .92, -w * .1, -h * .7, -w / 2, -h]; poly(P, far ? GG.ochD : GG.och, 1.1); if (!far) { c.save(); c.beginPath(); c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]); c.closePath(); c.clip(); c.fillStyle = GG.ochD; c.fillRect(w * .15, -h - 1, w, h + 2); for (const k of [-.22, .02, .26]) lineC(w * k, -1, w * k, -h, 'rgba(0,0,0,.3)', .6); lineC(-w * .3, -h * .3, w * .1, -h * .45, 'rgba(255,220,180,.35)', .7); c.restore(); lineC(-w * .1, -h * .7, w * .05, -h * .45, INK, .8); lineC(w * .05, -h * .45, -w * .15, -h * .3, INK, .7) } c.restore(); return [x + Math.sin(tilt || .18) * h * .85, y1 - Math.cos(tilt || .18) * h * .85] };      // 一根折断的赭石天柱（往西北斜）；返回断口的位置
  const waterBurst = (x, y, r, t, n) => { glow(x, y, r * 2, 'rgba(220,245,250,.9)', .3); for (let i = 0; i < (n || 5); i++) { const a = -PI / 2 + (i - ((n || 5) - 1) / 2) * .45, k = frac(t * .9 + i * .23), l = r * (.6 + k * .9); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .9, x + Math.cos(a) * l, y + Math.sin(a) * l * .7 + k * r * .4); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = GG.foam; c.lineWidth = 1.2; c.stroke(); ell(x + Math.cos(a) * l * 1.08, y + Math.sin(a) * l * .7 + k * r * .6, .55, .7, GG.foam, .4) } };      // 断口迸出来的水
  const snakeTail = (x0, y0, x1, y1, bend, w, t, hairDir, far) => { const sw = Math.sin(t * 2 + x0) * 1.2; taper([x0, y0, x0 + bend, y0 + (y1 - y0) * .3, x1 - bend * .6 + sw, y1 - (y1 - y0) * .25, x1 + sw, y1], w, .2, far ? GG.abyD : GG.aby, 1, [.3, .5, .7], GG.foamD); if (far) return; const hx = x1 + sw; for (let i = 0; i < 5; i++) { const a = hairDir + (i - 2) * .3 + Math.sin(t * 4 + i) * .1; c.beginPath(); c.moveTo(hx, y1); c.quadraticCurveTo(hx + Math.cos(a) * 2, y1 + Math.sin(a) * 2, hx + Math.cos(a) * 4, y1 + Math.sin(a) * 4 + 1); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = GG.hair; c.lineWidth = .9; c.stroke() } };      // 一截蛇尾，梢上一撮赤发

  /* —— 祝融：手、杖 —— */
  Object.assign(UHAND, {
    /* 回禄缠手（布）：焦黑长绢一圈圈缠到肘弯，绢上一道道熔岩橙的裂纹一明一暗；腕口赤金箍嵌天倾晶（不亮）；指尖各挑一簇赤金小火苗、拖一道光尾（UHAND2） */
    q5_hands(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .02), w = 2.8 * lim;
      limb([p0[0], p0[1], hx, hy], 5.2 * lim, far ? '#1a1412' : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.4)' : 'rgba(90,70,60,.8)'; c.lineWidth = .8; c.lineCap = 'round';
      for (let i = 1; i < 8; i++) { const k = i / 8.4, x = lerp(p0[0], hx, k), y = lerp(p0[1], hy, k); c.beginPath(); c.moveTo(x - d.nx * w - d.ux * 1.3, y - d.ny * w - d.uy * 1.3); c.lineTo(x + d.nx * w + d.ux * .7, y + d.ny * w + d.uy * .7); c.stroke() }
      if (!far) for (const [k, o] of [[.25, -.4], [.5, .3], [.72, -.2]]) { const m = along(A, k); lavaCrack(m[0] + d.nx * o * w - d.ux * 1.2, m[1] + d.ny * o * w - d.uy * 1.2, m[0] + d.nx * o * w + d.ux * 1.6, m[1] + d.ny * o * w + d.uy * 1.6, K.t, k * 4, .8) }
      cuffBand(A, .86, 2.9 * lim, INK, 3.4); cuffBand(A, .86, 2.85 * lim, s.c3, 1.8);
      if (!far) { const m = along(A, .86); qgem(m[0], m[1], .75, K.t, 1); glint([m[0] - d.nx * w, m[1] - d.ny * w, m[0] + d.nx * w, m[1] + d.ny * w], K.t, .4, hx * .01) }
    },
    /* 炎鬃护手（皮）：赤金兽皮护手，小臂背上竖一排火焰形的鬃（鬃尖熔岩橙、跟着火苗抖）；腕口一圈烧焦的黑边；手背烙一轮烈日纹（UHAND2） */
    q5_hands2(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), p0 = along(A, .16);
      const back = Math.atan2(-d.ux, d.uy) + PI;
      if (!far) for (let i = 0; i < 5; i++) { const m = along(A, .22 + i * .14); flameMane(m[0] - d.nx * 2.4 * lim, m[1] - d.ny * 2.4 * lim, back - .3, (4.2 + (i % 2) * 1.6) * lim, K.t, i) }
      limb([p0[0], p0[1], hx, hy], 5.3 * lim, far ? s.caf : s.ca);
      c.strokeStyle = far ? 'rgba(0,0,0,.3)' : 'rgba(255,230,160,.35)'; c.lineWidth = .9; c.beginPath(); c.moveTo(p0[0] + d.nx * 1.4, p0[1] + d.ny * 1.4); c.lineTo(hx + d.nx * 1.4, hy + d.ny * 1.4); c.stroke();
      cuffBand(A, .9, 2.85 * lim, INK, 3.6); cuffBand(A, .9, 2.8 * lim, ZR.char, 2.2); if (!far) { const m = along(A, .9); for (const sg of [-1, 1]) spark(m[0] + d.nx * sg * 2 * lim, m[1] + d.ny * sg * 2 * lim, .8, ZR.lava) }
      if (!far) { const m = along(A, .3); qgem(m[0], m[1], .75, K.t, 1) }
    },
    /* 熔铸火拳（板）：赤金重拳套，喇叭口护腕两层、金边走流光；外层手背一轮烈日纹、日芒尖上冒细火；腕口嵌天倾晶（不亮）；指节四颗熔岩核（UHAND2） */
    q5_hands3(s, K, A, far, q) {
      const lim = K.lim, hx = A[4], hy = A[5], d = dirA(A), P2 = (p, w) => [p[0] - d.nx * w, p[1] - d.ny * w, p[0] + d.nx * w, p[1] + d.ny * w];
      const a0 = P2(along(A, .1), 5 * lim), a1 = P2([hx, hy], 2.9 * lim); poly([a0[0], a0[1], a0[2], a0[3], a1[2], a1[3], a1[0], a1[1]], far ? s.caf : s.ca, 1.2);
      const b0 = P2(along(A, .48), 4.2 * lim); poly([b0[0], b0[1], b0[2], b0[3], a1[2], a1[3], a1[0], a1[1]], far ? dk(s.c1, .7) : lt(s.c1, .12), 1);
      lineC(a0[0], a0[1], a0[2], a0[3], INK, 3.4); lineC(a0[0], a0[1], a0[2], a0[3], s.c3, 1.8);
      if (!far) { const m = along(A, .66); sunDisc(m[0], m[1], 1.3 * lim, K.t, 1); glint([a0[0], a0[1], a0[2], a0[3]], K.t, .35, hx * .01); const g = along(A, .14); qgem(g[0], g[1], .8, K.t, 1) }
    },
  });
  Object.assign(UHAND2, {
    q5_hands(s, K, A, far, r) { if (far) return; const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) { const x = hx + d.ux * r * .85 + d.nx * k * 1.1, y = hy + d.uy * r * .85 + d.ny * k * 1.1; c.save(); c.globalAlpha *= .45; lineC(x, y, x - d.ux * 4 - 1.4, y - d.uy * 4 + .6, ZR.lavaL, 1.2); c.restore(); flameT(x, y, 2 + .6 * Math.sin(K.t * 8 + k * 3), ZR.gold, ZR.lavaL) } },
    q5_hands2(s, K, A, far, r) { if (far) return; sunDisc(A[4], A[5], r * .34, K.t, 0) },
    q5_hands3(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.35, -.45, .45, 1.35]) lavaCore(hx + d.ux * r * .62 + d.nx * k * 1.15, hy + d.uy * r * .62 + d.ny * k * 1.15, .75, far ? 0 : K.t, k) },
  });

  /* —— 烬甲·叔戈：鞋 —— */
  Object.assign(UBOOT, {
    /* 烬行布履（布）：灰白麻布履，鞋面缝满乌铁小甲片、甲片缝里压一线烬红余火（一明一暗）；鞋跟拖一截烧焦的旗穗（会飘） */
    q6_feet(s, K, P, far, H) {
      const L = K.lim, fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      if (!far) banner2(fx - 2.6 * L, fy - 2.6, 0, 9 * L, 2.4, t + fx * .02);
      H.shaft(.62, .86, 4.8, ca); H.toe(ca, .5);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = fx - 1.4 * L + i * 1.8 * L + (j ? .9 * L : 0), y = fy - 3.2 + j * 1.3; poly([x - .8 * L, y - .6, x + .8 * L, y - .6, x + .8 * L, y + .5, x - .8 * L, y + .5], far ? SG.ironD : SG.iron, .5) }
      if (!far) { const p = pulse(t, fx * .1); lineC(fx - 2 * L, fy - 2.6, fx + 5.4 * L, fy - 2.6, 'rgba(255,' + (90 + p * 70 | 0) + ',40,.9)', .6); glow(fx + 1.6 * L, fy - 2.6, 4, 'rgba(255,110,50,.9)', .14 * p) }
      lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, INK, 2.4); lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, SG.iron, 1.2);
      if (!far) glint([fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5], t, .3, fx * .01);
    },
    /* 叛营皮靴（皮）：乌黑高靴，靴筒绑一截断戟的月牙刃当护胫（刃口烬红），两道皮带；靴底一圈烧焦的军旗纹 */
    q6_feet2(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], ca = far ? s.caf : s.ca, t = K.t;
      H.shaft(.1, .84, 5.4, ca); H.toe(ca, .7);
      crescent(lerp(kx, fx, .42) + 2.4 * L, lerp(ky, fy, .42), 0, 4.2 * L, far ? SG.ironD : SG.ironL, far ? 'rgba(120,40,20,.6)' : SG.ember);
      for (const k of [.3, .58]) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, INK, 2.2); lineC(x - 2.8 * L, y, x + 2.8 * L, y + .3, '#4a3a30', 1.1) }
      poly([fx - 3.2 * L, fy - 1.5, fx + 6.6 * L, fy - 1.7, fx + 7 * L, fy + .6, fx - 3.4 * L, fy + .6], far ? '#3a3632' : SG.ashD, 1); if (!far) { c.beginPath(); for (let i = 0; i <= 8; i++) { const x = fx - 3 * L + i * 1.2 * L, y = fy - .5 + (i % 2 ? -.6 : .4); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = SG.ember; c.lineWidth = .6; c.stroke() }
      H.ring(.1, 2.9, INK, 3.2); H.ring(.1, 2.85, s.c3, 1.4); if (!far) { const x = lerp(kx, fx, .1); glint([x - 3 * L, lerp(ky, fy, .1) + 1, x + 3 * L, lerp(ky, fy, .1) + 1.3], t, .3, kx * .01) }
    },
    /* 烬甲战靴（板）：乌铁重靴，甲片一层层叠到膝下、每片边上透烬红的光（一明一暗）；膝甲一枚破军的虎头（虎眼烬红）；靴口嵌天倾晶 */
    q6_feet3(s, K, P, far, H) {
      const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], m = far ? s.caf : s.ca, t = K.t;
      H.shaft(0, .8, 5.9, m); H.toe(m, 1.1);
      for (let i = 0; i < 5; i++) { const k = .1 + i * .15, x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 3 * L, y, x + 3 * L, y + .3, INK, 2.2); lineC(x - 3 * L, y, x + 3 * L, y + .3, far ? '#7a2a14' : 'rgba(255,' + (80 + pulse(t, i) * 80 | 0) + ',40,1)', .8) }
      if (!far) glow(lerp(kx, fx, .4), lerp(ky, fy, .4), 6, 'rgba(255,100,40,.85)', .12 + .08 * Math.sin(t * 2.6));
      poly([fx - .8 * L, fy - 3.8, fx + 5.2 * L, fy - 3.4, fx + 6.4 * L, fy - 1.4, fx, fy - 1.2], far ? SG.ironD : SG.ironL, 1);
      tigerFace(kx + .8, ky + .4, 2.9 * L, far);
      if (!far) qgem(lerp(kx, fx, .86) - 2.4 * L, lerp(ky, fy, .86) - .4, .8, t, 0);
    },
  });

  /* —— 兵主·蚩尤：头 —— */
  Object.assign(UHEAD, {
    /* 兵主迷雾冠（布）：青铜额箍立一对短牛角；额前垂一层半透明的血红雾纱（遮到眉下）、鼻梁以下再蒙一层，只露一双眼；纱上绣五兵纹；脑后一缕缕血雾往外飘 */
    q7_head(s, t, B, r) {
      const hx = X(0), hy = Y(0); redMist(X(-.9), Y(-.6), r * .5, t, 0);
      for (const [dx, dir] of [[-.42, -1], [.42, 1]]) oxHorn(X(dx), Y(-1.02), dir, r * .62, r * .14, s.c4, CY.wj, .9);
      c.save(); c.globalAlpha *= .5; S('M-.98 -.62Q0 -.96 1.06 -.58L1.1 -.42Q.4 -.56 -.3 -.48Q-.8 -.46 -.98 -.4Z', CY.blood, 0); c.restore();
      for (let i = 0; i < 7; i++) { const u = -.6 + i * .27, sw = Math.sin(t * 2 + i) * .02; TI('M' + u + ' -.62L' + (u + sw) + ' -.44', 'rgba(255,90,90,.55)', .6) }
      TI('M-1.02 -.62Q0 -.98 1.06 -.6', INK, 3.4); TI('M-1.02 -.62Q0 -.98 1.06 -.6', s.c1, 2.2); TI('M-1.02 -.66Q0 -1.02 1.06 -.64', s.c4, .6);
      const V = 'M-.72 .3Q.2 .46 1.02 .26C1 .7 .52 1.08 .08 1.08C-.42 1.08 -.74 .8 -.72 .3Z'; S(V, s.c3, 1.1); inside(V, () => { c.strokeStyle = 'rgba(255,200,200,.35)'; c.lineWidth = 1.1; c.beginPath(); c.arc(X(.3), Y(.96), KX * .5, PI * 1.25, PI * 1.6); c.stroke() }); wuBing(X(.2), Y(.74), r * .055, '#e8c890', .7); TI('M-.72 .3Q.2 .46 1.02 .26', s.c4, .9);
      qgem(X(.16), Y(-.8), 1.05, t);
    },
    /* 铜头盔（皮）：乌金皮盔外包一层青铜，额前铸一块方正的「铜头」（四颗铆钉、一道流光）；两侧一对往外往上弯的牛角，角根缠血红皮绳 */
    q7_head2(s, t, B, r) {
      oxHorn(X(-.7), Y(-1.02), -1, r * .95, r * .2, CY.brzL, '#f4e8c8', 1);
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .22); c.fillStyle = 'rgba(154,122,58,.55)'; for (let j = 0; j < 2; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.rect(X(i * .36 + (j % 2 ? .18 : 0)), Y(-1.24 + j * .3), KX * .32, KY * .26); c.fill() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', CY.brzD, 1.1);
      const F_ = 'M-.2 -1.22L.86 -1.1L.96 -.5L-.14 -.56Z'; S(F_, s.c3, 1.2); inside(F_, () => { lite(-.2, -1.3, .4, .9, .25) }); for (const [u, v] of [[-.08, -1.08], [.76, -1], [-.04, -.66], [.84, -.6]]) dot(u, v, .55, CY.brzL, .3); glint([X(-.2), Y(-1.22), X(.86), Y(-1.1)], t, .3, .1);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c3, 1.6);
      oxHorn(X(.42), Y(-1.12), 1, r * .9, r * .19, CY.brzL, '#f4e8c8', 1); for (const [u, v] of [[.42, -1.12], [-.7, -1.02]]) { for (let i = 0; i < 3; i++) lineC(X(u) - r * .12, Y(v) - r * .04 + i * r * .07, X(u) + r * .12, Y(v) + i * r * .07, s.c4, .9) }
      qgem(X(-.62), Y(-.2), 1, t);
    },
    /* 铁额兽盔（板）：整块青铜铸的兽面重盔——铜头铁额，眉沿铸成一张兽面（两只血红的眼、一道透血光的口缝、一排獠牙）；一对巨大的牛角往后弯；盔顶插五片小兵刃当冠（戈矛戟斧钺）；脑后一缕缕血雾 */
    q7_head3(s, t, B, r) {
      redMist(X(-1), Y(-.9), r * .6, t, .3);
      const cx = X(-.05), cy = Y(-1.2); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .36, x = cx + Math.cos(a) * r * .1, y = cy + Math.sin(a) * r * .1; c.save(); c.translate(x, y); c.rotate(a + PI / 2); lineC(0, 0, 0, -r * .55, INK, 2); lineC(0, 0, 0, -r * .55, CY.wjL, 1); const h = r * .55; if (i === 0) poly([0, -h, r * .2, -h + r * .06, 0, -h + r * .14], s.c4, .5); else if (i === 1) poly([-r * .08, -h + r * .08, 0, -h - r * .14, r * .08, -h + r * .08], s.c4, .5); else if (i === 2) { poly([-r * .06, -h + r * .05, 0, -h - r * .12, r * .06, -h + r * .05], s.c4, .5); crescent(r * .06, -h + r * .14, 0, r * .1, s.c4, CY.blood) } else if (i === 3) poly([0, -h, r * .2, -h - r * .02, r * .2, -h + r * .2, 0, -h + r * .16], s.c4, .5); else poly([0, -h - r * .02, r * .22, -h + r * .02, r * .2, -h + r * .22, 0, -h + r * .16], s.c4, .5); c.restore() }
      oxHorn(X(-.55), Y(-.95), -1, r * 1.45, r * .26, CY.brzL, '#f4e8c8', -.35);
      const HM = 'M-1.12 .82C-1.48 -1.7 1.42 -1.76 1.18 -.36Q.7 -.56 .1 -.52L-.4 -.46Q-.34 .3 -.5 .86Z'; S(HM, s.c1, 1.3);
      inside(HM, () => { dark(-1.6, -1.8, .62, 2.8, .28); c.strokeStyle = 'rgba(255,240,200,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(X(.04), Y(-.5), KX * .8, PI * 1.24, PI * 1.56); c.stroke(); leiwen(X(-1.1), X(1.1), Y(-1.36), KX * .16, 'rgba(60,40,10,.45)', .6) });
      const BR = 'M-.42 -.46Q.4 -.84 1.26 -.38L1.2 -.18Q.5 -.5 -.36 -.26Z'; S(BR, s.c2, 1.1);
      for (const u of [.18, .74]) { glow(X(u), Y(-.6), r * .35, 'rgba(255,60,60,.9)', .4 + .2 * Math.sin(t * 2.4 + u)); ell(X(u), Y(-.6), r * .1, r * .06, CY.bloodL, 0) }
      const p = .6 + .4 * Math.sin(t * 2.2); TI('M-.3 -.3Q.4 -.5 1.2 -.22', INK, 1.6); TI('M-.3 -.3Q.4 -.5 1.2 -.22', 'rgba(255,' + (40 + p * 60 | 0) + ',50,1)', .9); for (const u of [.05, .4, .75, 1.08]) poly([X(u - .05), Y(-.33 - u * .1), X(u), Y(-.18 - u * .1), X(u + .05), Y(-.33 - u * .1)], '#f4e8c8', .4);
      oxHorn(X(.5), Y(-1.18), 1, r * 1.35, r * .25, CY.brzL, '#f4e8c8', -.3);
      glint([X(-.42), Y(-.46), X(.4), Y(-.84), X(1.26), Y(-.38)], t, .3, .5); qgem(X(-.66), Y(.04), 1.1, t);
    },
  });

  /* —— 共工：胸 —— */
  const ggK = (K, wy) => Math.min(K.sw / 8.4, (wy - K.shY) / 15);
  /* 胸前那根天柱：底在腰前、往西北（身后上方）斜，ph 0 画柱身（在胸甲里面），ph 1 只画露出肩线的断头和迸出来的水 */
  const pillarChest = (K, wy, k, t, ph, w, top, burst) => {
    const bx = X(.05), by = Y(1.02), tx = X(-.62), ty = Y(top), dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux, W = w * KX / 2;
    const Q = (s, o) => [bx + ux * l * s + nx * W * o, by + uy * l * s + ny * W * o];
    const col = () => { const a = Q(0, -1), b2 = Q(0, 1), c2 = Q(.94, 1), d2 = Q(.8, .2), e2 = Q(.98, -.3), f2 = Q(.86, -1); c.beginPath(); c.moveTo(a[0], a[1]); for (const p of [b2, c2, d2, e2, f2]) c.lineTo(p[0], p[1]); c.closePath() };
    if (ph === 1) { c.save(); c.beginPath(); c.rect(-200, -400, 400, Y(.06) + 400); c.clip() }
    col(); fs(GG.och, 1.2); c.save(); col(); c.clip(); for (const o of [-.45, 0, .45]) { const p0 = Q(0, o), p1 = Q(1, o); lineC(p0[0], p0[1], p1[0], p1[1], 'rgba(60,20,8,.4)', .8) } { const p0 = Q(0, .6), p1 = Q(1, .6); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p1[0] + nx * W, p1[1] + ny * W); c.lineTo(p0[0] + nx * W, p0[1] + ny * W); c.closePath(); c.fillStyle = 'rgba(60,20,8,.3)'; c.fill() } { const p0 = Q(.1, -.7), p1 = Q(.7, -.7); lineC(p0[0], p0[1], p1[0], p1[1], 'rgba(255,220,180,.35)', .8) } c.restore();
    { const p0 = Q(.56, -.2), p1 = Q(.7, .3), p2 = Q(.8, -.1); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.strokeStyle = INK; c.lineWidth = 1; c.stroke() }
    for (const s of [.08, .9]) { const p0 = Q(s, -1.12), p1 = Q(s, 1.12); lineC(p0[0], p0[1], p1[0], p1[1], INK, 2.6); lineC(p0[0], p0[1], p1[0], p1[1], GG.ochL, 1.2) }
    if (ph === 1) { c.restore(); const tp = Q(.96, 0); if (burst) waterBurst(tp[0], tp[1] - 1, burst * k, t, 7); glint([Q(.9, -1.12)[0], Q(.9, -1.12)[1], Q(.9, 1.12)[0], Q(.9, 1.12)[1]], t, .35, .3) }
  };
  Object.assign(UCH, {
    /* 怒触水袍（布）：深渊青长袍，领口一道浪白；胸前绣一根折断的赭石天柱（往西北斜、断口迸水）；下摆一层层翻卷的浪从下往上倒灌（USKIRT）；袖口拖蛇尾似的长带（UARM）；肩上一卷大浪头（UPAUL）；腰上嵌天倾晶 */
    q8_chest(s, K, wy, ph) {
      const { sw, shY, hw } = K, k = ggK(K, wy);
      if (ph) { pillarChest(K, wy, k, K.t, 1, .62, -.12, 2.6); ell(hw * .2, wy - .8, 2.4, 2, GG.ochD, 1); qgem(hw * .2, wy - .9, 1, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .22); lite(.3, -.3, .26, 1.6, .08);
      for (let i = 0; i < 3; i++) TI('M-1 ' + (.3 + i * .22) + 'Q0 ' + (.24 + i * .22) + ' 1 ' + (.3 + i * .22), 'rgba(184,208,212,.22)', .8);
      pillarChest(K, wy, k, K.t, 0, .62, -.12, 0);
      if (s.E) collarY(s, K, wy, GG.foam, 2); else { c.beginPath(); c.moveTo(-sw * .55, shY + 1.4); c.quadraticCurveTo(0, shY + 4.2, sw * .5, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = GG.foam; c.lineWidth = 1.9; c.stroke() }
    },
    /* 共工鳞甲（皮）：深青蛇鳞皮甲（鳞镶浪白边）；腰前一圈浪白的大漩涡，漩涡里斜插一截赭石断柱、柱头往西北顶出肩线；肩上盘一条赤发蛇尾（UPAUL），背后垂另一截（UBACK） */
    q8_chest2(s, K, wy, ph) {
      const { hw } = K, k = ggK(K, wy);
      if (ph) { pillarChest(K, wy, k, K.t, 1, .5, -.32, 2.4); ell(hw * .2, wy - .8, 2.3, 2, GG.ochD, 1); qgem(hw * .2, wy - .9, .95, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .22);
      for (let j = 0; j < 5; j++) for (let i = -4; i <= 4; i++) { const u = i * .3 + (j % 2 ? .15 : 0), v = .1 + j * .19; c.beginPath(); c.arc(X(u), Y(v), KX * .16, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .9; c.stroke(); c.beginPath(); c.arc(X(u), Y(v) + .4, KX * .16, .3, PI - .3); c.strokeStyle = 'rgba(240,246,246,.3)'; c.lineWidth = .5; c.stroke() }
      const x = X(-.25), y = Y(.66); glow(x, y, 8 * k, 'rgba(220,245,250,.9)', .25); ell(x, y, 5.6 * k, 4.4 * k, GG.abyD, 0); for (let i = 0; i < 4; i++) swirlP(x, y, (5.4 - i * 1.2) * k, i % 2 ? GG.foamD : GG.foam, 1.4 - i * .2, K.t * (.8 + i * .3));
      pillarChest(K, wy, k, K.t, 0, .5, -.32, 0);
    },
    /* 不周断柱甲（板）：深渊青重甲，整片胸甲铸成一根折断的赭石天柱——柱身刻棱、两道描边的柱箍、往西北斜，断头顶出肩线、迸出浪白的水；领口浪白护颈；腰下一层浪；两肩各一只撞柱的大蛇首（UPAUL 近肩往前下方撞、UBACK 远肩从脑后昂起）；背后一道洪水披风（UCAPE）。东土穿是札甲 */
    q8_chest3(s, K, wy, ph) {
      const { sw, shY, hw } = K, k = ggK(K, wy);
      if (ph) { c.beginPath(); c.moveTo(-sw * .62, shY + 1.4); c.quadraticCurveTo(0, shY + 4.8, sw * .56, shY + 1.2); c.strokeStyle = INK; c.lineWidth = 3.8; c.stroke(); c.strokeStyle = GG.foam; c.lineWidth = 2.1; c.stroke(); pillarChest(K, wy, k, K.t, 1, .95, -.55, 4.4); ell(hw * .2, wy - .7, 2.6, 2.3, GG.ochD, 1); qgem(hw * .2, wy - .8, 1.05, K.t); return }
      box(-1.3, -.3, 2.6, 1.6, s.c1); dark(-1.3, -.3, .62, 1.6, .26); lite(.28, -.3, .3, 1.6, .1);
      if (s.E) { const y0 = shY + 2.5; c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .8; for (let yy = y0; yy < wy; yy += 3.4) { c.beginPath(); c.moveTo(-sw, yy); c.lineTo(sw, yy); c.stroke() } }
      pillarChest(K, wy, k, K.t, 0, .95, -.55, 0);
      waveRows(-sw * 1.1, sw * 1.1, wy - .4, 3 * k, 1, K.t, GG.foam, GG.foamD);
    },
  });
  Object.assign(USKIRT, {
    /* 怒触水袍：下摆一层层翻卷的浪从下往上倒灌（三层，浪白和浅青相间，慢慢往上涌） */
    q8_chest(ch, K, hem, sway, fl, hemY, wy) { const { hw, leg, t } = K; waveRows(-hw * 2.2 + sway, hw * 2.2 + sway, hemY + 1.2, 3.2, 3, t, GG.foam, GG.foamD); c.save(); c.globalAlpha *= .5; waveRows(-hw * 2 + sway, hw * 2 + sway, hemY - leg * .42, 2.2, 1, t + 1, GG.abyL, GG.abyL); c.restore() },
  });
  Object.assign(UARM, {
    /* 怒触水袍：袖口拖一条蛇尾似的长带（深渊青、浪白边、梢上一撮赤发） */
    q8_chest(ch, K, A, far) { const body = K.G.body; if (body !== 'robe' && body !== 'hanfu') return; const hx = A[4], hy = A[5], d = dirA(A), e = ribbonP(hx - d.ux * 1.6, hy - d.uy * 1.6 + 1, 9 * K.lim, 2.2, K.t + (far ? .9 : 0), far ? GG.abyD : GG.aby, far ? null : GG.abyL, far ? 1.3 : 0, .9, Math.atan2(d.uy, d.ux) + .6); if (!far) for (let i = 0; i < 3; i++) lineC(e[0], e[1], e[0] - 1 + i, e[1] + 2.6, GG.hair, .7) },
    q8_chest3(ch, K, A, far) { if (K.G.hands) return; cuffBand(A, .55, 2.9 * K.lim, INK, 3); cuffBand(A, .55, 2.8 * K.lim, GG.foam, 1.6) },
  });
  /* 一只撞柱的大蛇首（ang 嘴朝的方向，s 大小）：鳞镶浪白、眉骨隆起、赭红的眼、张着嘴、獠牙，信子一伸一缩 */
  const ggSnake = (x, y, ang, s, t, far) => { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    c.beginPath(); c.moveTo(-3.4, -2.2); c.quadraticCurveTo(1.4, -3.6, 5.4, -1.4); c.lineTo(6.4, -.6); c.lineTo(2.6, .2); c.lineTo(5.8, 1.4); c.quadraticCurveTo(1.6, 3, -3.4, 2.1); c.closePath(); fs(far ? GG.abyD : GG.aby, 1.2 / s);
    c.fillStyle = '#2a0a08'; c.beginPath(); c.moveTo(2.6, .1); c.lineTo(6.2, -.5); c.lineTo(5.6, 1.3); c.closePath(); c.fill();
    if (!far) { for (const [a, b] of [[5, -.6], [4.6, 1.2]]) poly([a - .35, b, a, b + (b < 0 ? 1 : -1), a + .35, b], '#f4f0e0', 0); if (frac(t * .5 + x * .03) < .3) { c.beginPath(); c.moveTo(4.2, .4); c.lineTo(7.4, .5); c.lineTo(8, .1); c.moveTo(7.4, .5); c.lineTo(8, .9); c.strokeStyle = GG.hair; c.lineWidth = .5 / s; c.stroke() }
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-2.2 + i * 1.5, -.4, .9, PI * 1.1, PI * 1.9); c.strokeStyle = 'rgba(240,246,246,.5)'; c.lineWidth = .5 / s; c.stroke() }
      c.beginPath(); c.moveTo(-.4, -2.7); c.quadraticCurveTo(1.8, -3.6, 3.6, -2.2); c.strokeStyle = GG.abyL; c.lineWidth = 1 / s; c.stroke(); glow(1.4, -1.6, 2, 'rgba(255,150,80,.9)', .35); ell(1.4, -1.6, .75, .55, GG.ochL, .4 / s); ell(1.5, -1.6, .22, .45, INK, 0); ell(5.6, -1.4, .2, .2, INK, 0) }
    c.restore() };
  Object.assign(UPAUL, {
    /* 怒触水袍：肩上两层往后翻的大浪头（浪白、浅青），浪尖甩出几滴水，压一片深渊青的小肩甲 */
    q8_chest(ch, K, px, py) { const L = K.lim, t = K.t; ell(px + .4, py + .6, 4.8 * L, 3.3 * L, GG.abyL, 1.1); c.beginPath(); c.ellipse(px + .4, py + .6, 4.8 * L - 1, 3.3 * L - 1, 0, .2, PI - .2); c.strokeStyle = GG.och; c.lineWidth = .9; c.stroke(); for (const [dx, dy, s2, col] of [[2.6, 1.8, 1, GG.foamD], [3.4, .6, .8, GG.foam]]) { c.save(); c.translate(px + dx * L, py + dy * L); c.scale(-1, 1); waveCrest(-1, 0, 9 * L * s2, 5.6 * L * s2, col, GG.foamD, 0); c.restore() } for (let i = 0; i < 3; i++) { const k = frac(t * .7 + i * .33); ell(px - 5 * L - k * 3, py - 4 * L - Math.sin(k * PI) * 3, .55, .7, GG.foam, .4) } },
    /* 共工鳞甲：肩上一片镶浪白边的鳞甲，一条赤发蛇尾斜斜缠过肩头、尾梢往身后甩，梢上一撮赤发会飘 */
    q8_chest2(ch, K, px, py) { const L = K.lim; ell(px, py + .4, 5.2 * L, 3.7 * L, GG.abyL, 1.1); c.save(); c.beginPath(); c.ellipse(px, py + .4, 5.2 * L - .6, 3.7 * L - .6, 0, 0, TAU); c.clip(); for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(px + i * 2.2 * L + (j % 2 ? 1.1 * L : 0), py - 2.2 * L + j * 1.8 * L, 1.2 * L, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke() } c.restore(); c.beginPath(); c.ellipse(px, py + .4, 5.2 * L - 1.1, 3.7 * L - 1.1, 0, .1, PI - .1); c.strokeStyle = GG.foam; c.lineWidth = 1; c.stroke(); taper([px + 4.6 * L, py + 3 * L, px + 1 * L, py - 1.6 * L, px - 4 * L, py - 1 * L, px - 9 * L, py - 6 * L], 2 * L, .4, GG.aby, 1, [.3, .55, .8], GG.foamD); snakeTail(px - 9 * L, py - 6 * L, px - 13 * L, py - 9 * L, -1 * L, .9 * L, K.t, PI * 1.15, 0) },
    /* 不周断柱甲：近肩两层描浪白的重肩甲，肩前探出一只撞柱的大蛇首、往前下方顶（不挡脸） */
    q8_chest3(ch, K, px, py) {
      const L = K.lim;
      taper([px - 2 * L, py - 1, px + 1 * L, py + 1.6 * L, px + 3.6 * L, py + 3.4 * L, px + 5.6 * L, py + 5.6 * L], 3 * L, 2.2 * L, GG.aby, 1.1, [.35, .65], GG.foamD);
      ell(px + .6, py + 3.4, 5.4 * L, 3.3 * L, ch.c2, 1.1); c.beginPath(); c.ellipse(px + .6, py + 3.4, 5.4 * L - 1.1, 3.3 * L - 1, 0, .1, PI - .1); c.strokeStyle = GG.foam; c.lineWidth = .9; c.stroke();
      ell(px, py + .4, 6.6 * L, 4.6 * L, ch.c1, 1.3); c.beginPath(); c.ellipse(px, py + .4, 6.6 * L - 1.2, 4.6 * L - 1.2, 0, PI, TAU); c.strokeStyle = GG.foam; c.lineWidth = 1.3; c.stroke();
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(px + i * 2.2 * L, py - .4, 1.3 * L, .2, PI - .2); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke() }
      ggSnake(px + 5 * L, py + 5 * L, .38 + Math.sin(K.t * 1.6) * .04, 1.3 * L, K.t, 0);
      glint([px - 5.4 * L, py + .4, px, py - 4.2 * L, px + 5.4 * L, py + .4], K.t, .3, .6);
    },
  });
  Object.assign(UBACK, {
    /* 共工鳞甲：背后垂另一截赤发蛇尾，一摆一摆 */
    q8_chest2(ch, K) { const { sw, shY, hipY, lim } = K; snakeTail(-sw * .6, shY + 2, -sw - 7 * lim, hipY + 9 * lim, -3 * lim, 2.2 * lim, K.t + 1, PI * .6, 0) },
    /* 怒触水袍：断柱迸出来的水在脑后冲起一道浪柱 */
    q8_chest(ch, K) { const { sw, shY, lim, t } = K; waterBurst(-sw * .9, shY - 2, 4.4 * lim, t, 5) },
    /* 不周断柱甲：远肩那只蛇首从脑后昂起（粗蛇颈一节节鳞、镶浪白），张口朝前上方；脑后断柱迸出的水冲起一道浪柱 */
    q8_chest3(ch, K) { const { sw, shY, lim, t } = K, L = lim, bx = -sw * .8, by = shY + 1.6, sw2 = Math.sin(t * 1.8) * .06; waterBurst(-sw * 1.05, shY - 4, 6 * L, t + .4, 7); taper([bx, by, bx - 4 * L, by - 4 * L, bx - 7.4 * L, by - 9 * L, bx - 6 * L, by - 14 * L], 3.2 * L, 2.2 * L, GG.abyD, 1.1, [.3, .55, .8], GG.foamD); ggSnake(bx - 6.2 * L, by - 14.6 * L, -1.15 + sw2, 1.3 * L, t, 0) },
  });
  const floodCape = (ch, K, len) => {
    const { t, mv, flut, sw, hw, hipY, shY } = K, w = Math.sin(t * 2.4) * 1.7 + mv * 3.2 + flut * 2.6;
    const Ax = -hw * .1 - w * .3, Ay = lerp(hipY + 4, -2.2, len) - flut * 2, Bx = -hw - 6 - 4 * len - w * (1.2 + .6 * len), By = lerp(hipY + 3, -1.2, len) - flut * 4 * len, Mx = (Ax + Bx) / 2, My = Math.max(Ay, By) + 1.8;
    const path = () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.lineTo(sw * .32, shY + 1); c.quadraticCurveTo(hw * .3, lerp(shY, hipY, .6), Ax, Ay); c.quadraticCurveTo(Mx, My, Bx, By); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), -sw * .82, shY + 1); c.closePath() };
    path(); fs(GG.aby, 1.3); c.save(); path(); c.clip();
    c.fillStyle = GG.abyD; c.beginPath(); c.moveTo(-sw * .82, shY + 1); c.quadraticCurveTo(-sw - 6 - w * .7, lerp(shY + 8, hipY, len), Bx, By); c.lineTo(Bx + 3, By - 1); c.quadraticCurveTo(-sw - 4 - w * .65, lerp(shY + 9, hipY, len), -sw * .7, shY + 2.6); c.closePath(); c.fill();
    for (let j = 0; j < 3; j++) { const k = .3 + j * .22; c.beginPath(); c.moveTo(lerp(-sw * .6, sw * .1, k), shY + 4 + j * 2); c.quadraticCurveTo(lerp(-sw - 3 - w, -hw, k), lerp(shY + 12, hipY + 5, len), lerp(Bx, Ax, k), lerp(By, Ay, k) - 3); c.strokeStyle = j % 2 ? 'rgba(184,208,212,.35)' : 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke() }
    for (let i = 0; i < 6; i++) { const k = i / 6, a = 1 - k, x = a * a * Ax + 2 * a * k * Mx + k * k * Bx, y = a * a * Ay + 2 * a * k * My + k * k * By, off = Math.sin(t * 2 + i) * .6; c.save(); c.translate(x + off, y + 1); c.scale(-1, 1); waveCrest(-2.4, 0, 6.4, 4.8 + (i % 2) * 1.2, i % 2 ? GG.foamD : GG.foam, GG.foamD, i); c.restore() }
    c.restore(); path(); fs(null, 1.3);
  };      // 洪水披风：深渊青、里子更深，下摆一排翻卷的浪头
  Object.assign(UCAPE, { q8_chest(ch, K) { floodCape(ch, K, .8) }, q8_chest2(ch, K) { floodCape(ch, K, .6) }, q8_chest3(ch, K) { floodCape(ch, K, 1) } });

  /* —— 兵器 —— */
  Object.assign(UWP, {
    /* 赤帝之杖：焦黑杖身一道道裂纹里透赤金的光；杖头一团盘成龙形的火焰（龙身两圈、龙首朝前、鬃是火），龙口衔一颗熔岩橙的火核；金托嵌天倾晶；杖尾燃一簇不灭的火 */
    q5_staff(s, t, g) {
      limb([0, 14, 0, -19], 2.3, ZR.char); for (const [y0, y1, ph] of [[10, 4, 0], [1, -6, 1], [-9, -15, 2]]) lavaCrack(0, y0, 0, y1, t, ph, .7);
      flameT(0, 16.4, 3.4 + .6 * Math.sin(t * 7), ZR.lava, ZR.lavaL);
      c.save(); c.translate(0, -20); glow(1, -10, 11 + g * 9, 'rgba(255,150,40,.9)', .3 + g * .4); const sw = Math.sin(t * 2.4) * .6;
      const B = [0, 0, -7 + sw, -4, 6 - sw, -9, -1 + sw, -15]; for (let i = 0; i < 7; i++) { const k = .15 + i * .12, a = 1 - k, x = a * a * a * B[0] + 3 * a * a * k * B[2] + 3 * a * k * k * B[4] + k * k * k * B[6], y = a * a * a * B[1] + 3 * a * a * k * B[3] + 3 * a * k * k * B[5] + k * k * k * B[7]; flameT(x - 2.2, y + .4, 2.6 + .8 * Math.sin(t * 6 + i), ZR.lava, ZR.lavaL) }
      taper(B, 3.2, 1.6, ZR.gold, 1.1, [.25, .45, .65], ZR.goldD, null); c.strokeStyle = ZR.lavaL; c.lineWidth = .7; c.beginPath(); for (let i = 0; i <= 20; i++) { const k = i / 20, a = 1 - k, x = a * a * a * B[0] + 3 * a * a * k * B[2] + 3 * a * k * k * B[4] + k * k * k * B[6] + .8, y = a * a * a * B[1] + 3 * a * a * k * B[3] + 3 * a * k * k * B[5] + k * k * k * B[7]; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.stroke();
      c.save(); c.translate(-1 + sw, -15.4); for (let i = 0; i < 4; i++) flameMane(-1.6 - i * .4, -1.2 + i * .5, -1.1 - i * .25, 4 - i * .5, t, i); c.beginPath(); c.moveTo(-2.4, 1.4); c.quadraticCurveTo(-2.4, -2.4, 1.6, -2.6); c.quadraticCurveTo(4.4, -2.6, 6.4, -1); c.lineTo(3.8, -.2); c.lineTo(6, 1); c.quadraticCurveTo(2.4, 2.6, -2.4, 1.4); c.closePath(); fs(ZR.gold, 1); ell(1.6, -1.4, .55, .45, INK, 0); ell(1.8, -1.5, .2, .2, ZR.lavaL, 0); taper([.4, -2.4, -.6, -4.6, -2.4, -5.6, -3.6, -5.2], .9, .2, ZR.goldL, .7); lavaCore(6.4, .1, 1.7, t, 0); c.restore(); c.restore();
      poly([-3, -19, 3, -19, 2.2, -21.6, -2.2, -21.6], ZR.gold, 1); qgem(0, -20.3, 1.1, t); glint([-3, -19, 3, -19], t, .4, .3);
    },
    /* 断戟改剑：一截断戟磨成的阔剑，剑身一侧留着戟的月牙刃、刃口烬红（一明一暗），断口还看得出原来的戟杆；护手一道乌铁箍嵌天倾晶；配一面乌铁盾，盾面是半面烧焦的军旗（USHD） */
    q6_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.8, -3); c.lineTo(-2.8, -26); c.lineTo(-.4, -31); c.lineTo(2.8, -27.4); c.lineTo(2.8, -3); c.closePath() };
      crescent(3, -17, 0, 6.2, s.c1, 'rgba(255,' + (80 + pulse(t) * 80 | 0) + ',40,1)'); glow(7, -17, 6, 'rgba(255,100,40,.85)', .15 + g * .3);
      bl(); fs(s.c1, 1.2); c.save(); bl(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, -32, 3, 30); c.restore(); lineC(2.6, -4, 2.6, -26.6, 'rgba(255,' + (80 + pulse(t, 1) * 80 | 0) + ',40,1)', .9); bl(); fs(null, 1.2); sheen(bl, -3, -31, t, '255,200,160', 2.6);
      poly([-4.6, -3.6, 4.6, -3.6, 3.8, -1.2, -3.8, -1.2], SG.ironD, 1); lineC(-4.4, -2.4, 4.4, -2.4, SG.ember, .6); qgem(0, -2.4, .9, t); limb([0, -1, 0, 4.6], 2, '#3a2a22'); ell(0, 5.8, 1.9, 1.9, SG.ironL, 1);
    },
    /* 兵主铜槌：槌头一颗青铜铸的牛首（两角往前挺、额上铸五兵纹、眼里嵌血红珠子会亮），口里吐一缕血雾；柄上青铜箍、嵌天倾晶；配五兵交叉的乌金盾（USHD） */
    q7_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.2, CY.wj); for (const y of [-16, -12.6]) { lineC(-2, y, 2, y + .6, INK, 2.6); lineC(-2, y, 2, y + .6, s.c4, 1.3) }
      c.save(); c.translate(0, -26); redMist(7, 2, 3, t, 0);
      for (const sg of [-1, 1]) oxHorn(sg * 2.6 + 1.6, -4, 1, 9, 1.6, CY.brzL, '#f4e8c8', .55);
      c.beginPath(); c.moveTo(-5, 3); c.quadraticCurveTo(-6.4, -4.4, -1, -5.6); c.quadraticCurveTo(4.6, -6, 7, -2.4); c.lineTo(9.2, .6); c.lineTo(8.4, 3.4); c.lineTo(4, 4.6); c.quadraticCurveTo(-1, 6, -5, 3); c.closePath(); fs(s.c1, 1.3); c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-6, 1.4, 16, 6); c.restore(); lineC(-3, -3.2, 3, -4.4, 'rgba(255,240,200,.35)', 1);
      wuBing(1.4, -1.8, .42, CY.brzD, .9);
      for (const x of [3.8]) { glow(x, -1.4, 3 + g * 4, 'rgba(255,60,60,.9)', .4 + g * .4); ell(x, -1.4, 1, .8, CY.blood, .5); ell(x - .2, -1.6, .3, .25, '#ffd0d0', 0) }
      ell(8.6, 1.8, 1, 1.2, CY.brzD, .6); for (const y of [1.2, 2.4]) ell(8.4, y, .25, .25, INK, 0);
      c.restore(); qgem(0, -19, 1.05, t); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
    /* 五兵短刃：一对青铜短刃——主手那把刃形是矛头、副手那把是钺口；柄缠血红绳；刃上走一道流光、一挥冒一缕青雾 */
    q7_dagger(s, t, g, off) {
      const bl = off ? () => { c.beginPath(); c.moveTo(-1.4, -2.4); c.lineTo(-1.4, -9); c.quadraticCurveTo(-4.8, -10, -5, -14.6); c.quadraticCurveTo(0, -17.6, 4.6, -14.4); c.quadraticCurveTo(4.4, -10, 1.4, -9); c.lineTo(1.4, -2.4); c.closePath() } : () => { c.beginPath(); c.moveTo(-1.2, -2.4); c.lineTo(-1.2, -8); c.lineTo(-3, -10); c.lineTo(0, -20); c.lineTo(3, -10); c.lineTo(1.2, -8); c.lineTo(1.2, -2.4); c.closePath() };
      bl(); fs(s.c1, 1.1); c.save(); bl(); c.clip(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, -21, 6, 19); lineC(0, -3, 0, off ? -15 : -18, s.c4, .7); c.restore(); bl(); fs(null, 1.1); sheen(bl, -2.4, off ? -17 : -20, t + (off ? .8 : 0), '220,255,230', 2.4);
      c.save(); c.globalAlpha *= .4 + .3 * Math.sin(t * 3 + (off ? 1 : 0)); const k = frac(t * .5 + (off ? .5 : 0)); c.beginPath(); c.ellipse(-2 - k * 4, (off ? -14 : -16) + k * 3, 1.6 + k * 2, 1 + k, -.4, 0, TAU); c.fillStyle = 'rgba(150,220,190,.7)'; c.fill(); c.restore();
      poly([-3, -2.6, 3, -2.6, 2.4, -1, -2.4, -1], s.c2, .8); limb([0, -1, 0, 3.4], 1.9, CY.blood); for (const y of [0, 1.4, 2.8]) lineC(-1, y, 1, y + .6, '#6a0a10', .6); ell(0, 4.4, 1.2, 1.2, s.c4, .7); if (!off) qgem(0, -1.8, .8, t);
    },
    /* 涿野铜弓：青铜铸的弓臂，两头各一只往外弯的牛角；弓背刻五兵纹；握把乌金缠血红绳、嵌天倾晶；弓弦是血红的筋，拉满时弦上起一层薄雾 */
    q7_bow(s, t, d) {
      const h = 23; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8.4, -9.4, 4, 0); c.quadraticCurveTo(8.4, 9.4, -1.5, h); c.strokeStyle = INK; c.lineWidth = 5.2; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = .8; c.stroke();
      for (const sg of [-1, 1]) oxHorn(-1.5, sg * h, 1, 7, 1.5, CY.brzL, '#f4e8c8', sg * .9);
      for (const sg of [-1, 1]) wuBing(5.4, sg * 9, .38, CY.brzD, .8);
      limb([4, -3.4, 4, 3.4], 3, CY.wj); for (const y of [-2.4, -.8, .8, 2.4]) lineC(2.8, y, 5.2, y + .6, CY.blood, .7); qgem(4.6, 0, 1.1, t);
      bowString(-1.5, h, d, CY.blood, CY.bloodL);
      if (d > .1) { c.save(); c.globalAlpha *= Math.min(1, d * 1.6) * .6; for (let i = 0; i < 3; i++) { const y = (i - 1) * 7; c.beginPath(); c.ellipse(-1.5 - d * 9 * (1 - Math.abs(y) / h) - 1, y, 3, 1.6, 0, 0, TAU); c.fillStyle = 'rgba(230,200,200,.5)'; c.fill() } c.restore() }
      glint([-1.5, -h, 4, -h * .4, 4, 0], t, .3, .1);
    },
  });
  USHD.q6_sword = (s, t) => { ell(0, 0, 8.8, 9.8, SG.iron, 1.3); c.save(); c.beginPath(); c.ellipse(0, 0, 8.8, 9.8, 0, 0, TAU); c.clip(); const fl = Math.sin(t * 2.2) * .5; c.beginPath(); c.moveTo(-6, -6.4); c.lineTo(4.4 + fl, -5.6); c.lineTo(3, -2); c.lineTo(5.2 + fl, .6); c.lineTo(2, 2.4); c.lineTo(3.6, 5); c.lineTo(-.4, 6); c.lineTo(-6, 5.6); c.closePath(); fs(SG.ash, .9); c.beginPath(); c.moveTo(4.4 + fl, -5.6); c.lineTo(3, -2); c.lineTo(5.2 + fl, .6); c.lineTo(2, 2.4); c.lineTo(3.6, 5); c.lineTo(-.4, 6); c.strokeStyle = SG.ember; c.lineWidth = 1; c.stroke(); glow(3, 0, 5, 'rgba(255,100,40,.85)', .25 + .15 * Math.sin(t * 2.6)); c.strokeStyle = '#2a1a14'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-4, -3.4); c.lineTo(-1, -3.4); c.moveTo(-2.5, -4.4); c.lineTo(-2.5, 3); c.moveTo(-4, 0); c.lineTo(-1, 0); c.moveTo(-4, 2.4); c.lineTo(-.6, 3.2); c.stroke(); lineC(-6, -6.4, -6, 8, '#4a3a2a', 1.4); c.restore(); c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, TAU); c.strokeStyle = SG.ironL; c.lineWidth = 1.2; c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .4; ell(Math.cos(a) * 8, Math.sin(a) * 9, .55, .55, SG.ashD, .4) } qgem(0, -7.6, .95, t) };      // 乌铁盾，盾面半面烧焦的军旗（旗边烬红、旗上的字烧去一半）
  USHD.q7_mace = (s, t) => { ell(0, 0, 8.8, 9.8, CY.wj, 1.3); c.beginPath(); c.ellipse(0, 0, 7.4, 8.4, 0, 0, TAU); c.strokeStyle = CY.brz; c.lineWidth = 1.4; c.stroke(); leiwen(-6, 6, -8.4, 1.2, 'rgba(200,168,90,.5)', .5); glow(0, 1, 6, 'rgba(255,60,60,.8)', .2 + .12 * Math.sin(t * 2.4)); wuBing(0, 2.4, 1.2, CY.brzL, 1); ell(0, 2.4, 1.4, 1.4, CY.blood, .7); qgem(0, -6.6, 1, t) };      // 乌金盾，盾心五兵交叉——戈矛戟斧钺
  /* ================= 蓝装逐件、高档绿装（帮手「卯」第二轮，2026-12-15） =================
     DECO：在通用画法上面再叠一层（不替换）——蓝装按 id（WEAR_U 写 dk: id），十档以上的绿装按档次（dk 自动是 'gh'）。
     一件的装饰按部位分：head 头、chest 胸（ph 0 胸口、1 外面）、paul 近侧肩、back 身后、arm 手臂、hand 手（拳头上面）、leg 腿、flap 腰下的裙甲、pan 长袍里的下裳、skirt 袍子下摆、boot 鞋、wp 兵器、shd 盾。
     挂进旧流程的地方都是一行 deco(…)（搜「deco(」）。头盔和兵器这种最显眼的，跟紫装一样整件单独画（UHEAD / UWP，u 写 id）。
     蓝装比紫装低一档：没有紫晶，嵌的是一粒青蓝的星骸（bgem）；轮廓小一圈，没有大披风。 */
  const DECO = {};
  const deco = (s, k, ...a) => { const D = s && s.dk && DECO[s.dk]; if (D && D[k]) D[k](...a) };
  const bgem = (x, y, r, far) => { if (!far) glow(x, y, r * 2.6, 'rgba(120,210,255,.85)', .35); poly([x, y - r * 1.35, x + r, y, x, y + r * 1.35, x - r, y], far ? '#4a7aa0' : '#7fd0ff', .6); if (!far) poly([x, y - r * 1.35, x + r * .45, y - r * .35, x, y - r * .1], 'rgba(255,255,255,.8)', 0) };
  const dirP = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; return { ux: dx / l, uy: dy / l, nx: -dy / l, ny: dx / l } };

  /* ===== 十档以上的绿装：一档添一样东西 ——十 寒（白毛、霜点）｜十一 玄（银钉）｜十二 雪（白羽）｜十三 幽（青绿鬼火）｜十四 寒星（星晶、星光） ===== */
  const GLv = s => Math.max(1, Math.min(5, (s.gt || 10) - 9));
  const snow = (x, y, w, h, n, sd) => { for (let i = 0; i < n; i++) { const a = Math.sin(i * 12.9 + sd) * 43758.5, b = Math.sin(i * 7.3 + sd * 3.1) * 24634.6; spark(x + (a - Math.floor(a)) * w, y + (b - Math.floor(b)) * h, i % 2 ? .9 : 1.3, i % 3 ? '#f4fbff' : '#bfe8ff') } };
  const wisp = (x, y, h, t) => { const w = Math.sin(t * 4 + x) * .8; glow(x, y - h * .4, h * 1.4, 'rgba(110,240,200,.9)', .35); c.beginPath(); c.moveTo(x - h * .35, y); c.quadraticCurveTo(x - h * .5 + w, y - h * .6, x + w * 1.4, y - h); c.quadraticCurveTo(x + h * .25, y - h * .5, x + h * .35, y); c.closePath(); fs('#7ae8d0', .6); c.beginPath(); c.moveTo(x - h * .14, y); c.quadraticCurveTo(x - h * .15 + w * .5, y - h * .4, x + w, y - h * .66); c.quadraticCurveTo(x + h * .1, y - h * .3, x + h * .14, y); c.closePath(); c.fillStyle = '#e8fff6'; c.fill() };
  const star5 = (x, y, r, t) => { glow(x, y, r * 3, 'rgba(200,230,255,.9)', .35 + .2 * Math.sin(t * 2.6 + x)); poly([x, y - r * 1.5, x + r * .4, y - r * .4, x + r * 1.5, y, x + r * .4, y + r * .4, x, y + r * 1.5, x - r * .4, y + r * .4, x - r * 1.5, y, x - r * .4, y - r * .4], '#e8f6ff', .6); ell(x, y, r * .3, r * .3, '#ffffff', 0) };
  DECO.gh = {
    head(s, t, B, r) { const L = GLv(s);
      if (L >= 3) { const a = Math.sin(t * 2.2) * .06; feather(X(-.78), Y(-.78), -1.05 + a, r * 1.25, 2.1, '#f4f6f8', '#bcd4e8') }
      fur(X(-1.02), Y(-.3), X(-.7), Y(-.86), 3, 2.2, '#f2f4f6', -1, -.2, .8);
      if (L >= 2) for (const x of [.08, .38, .68]) dot(x, -.5 - x * .04, .7, '#dfe4ec', .5);
      if (L >= 4) wisp(X(-1.06), Y(-.86), r * .4, t);      /* 鬼火别在脑后，不放头顶（免得像任务标记） */
      if (L >= 5) star5(X(.4), Y(-.82), 1.3, t);
    },
    chest(s, K, wy, ph) { const L = GLv(s);
      if (!ph) { snow(X(-.9), Y(.1), KX * 1.7, KY * .8, 3 + L, s.gt); if (L >= 2) for (const v of [.28, .48, .68]) dot(.12, v, .7, '#dfe4ec', .5); if (L >= 4) { c.beginPath(); c.arc(X(-.42), Y(.5), 2.4, 0, TAU); c.strokeStyle = 'rgba(122,232,208,.8)'; c.lineWidth = .8; c.stroke(); glow(X(-.42), Y(.5), 5, 'rgba(110,240,200,.8)', .3 + .15 * Math.sin(K.t * 2)) } if (L >= 5) star5(X(.12), Y(.36), 1.6, K.t); return }
      const { sw, shY } = K; fur(-sw * .9, shY + 1.4, sw * .7, shY + 1.2, 7, 2.4, '#f2f4f6', 0, 1, .8);
    },
    paul(ch, K, px, py) { const L = GLv(ch), lim = K.lim; fur(px - 4.6 * lim, py + 2.6, px + 4.4 * lim, py + 2.8, 5, 2.4, '#f2f4f6', 0, 1, .8); if (L >= 3) { feather(px - 2.6, py - 1.4, -1.25 + Math.sin(K.t * 2.3) * .05, 7.5 * lim, 1.8, '#f4f6f8', '#bcd4e8') } if (L >= 2) ell(px + 1.6, py - .4, .8, .8, '#dfe4ec', .5); if (L >= 5) star5(px, py - .6, 1.2, K.t) },
    hand(s, K, A, far, r, only) { if (only) return; const L = GLv(s), d = dirA(A), q = along(A, .5), w = 2.8 * K.lim; fur(q[0] - d.nx * w, q[1] - d.ny * w, q[0] + d.nx * w, q[1] + d.ny * w, 4, 2.2, far ? '#c0c6cc' : '#f2f4f6', -d.ux, -d.uy, .8); if (L >= 2 && !far) ell(A[4] - d.ux * .4, A[5] - d.uy * .4, .7, .7, '#dfe4ec', .4); if (L >= 5 && !far) star5(A[4], A[5], .9, K.t) },
    flap(lg, K, wy, len) { const L = GLv(lg), { hw } = K; if (L >= 2) for (const x of [-.6, 0, .6]) ell(hw * x, wy + 2, .7, .7, '#dfe4ec', .5); if (L >= 3) feather(-hw * .95, wy + 1, PI + .55, len * .9, 1.8, '#f4f6f8', '#bcd4e8'); if (L >= 4) wisp(hw * .3, wy + len * .7, 3.4, K.t); if (L >= 5) star5(0, wy + len * .5, 1.2, K.t) },
    pan(lg, K, px, py) { const L = GLv(lg); snow(px(.1, .1), py(.1), px(.9, .1) - px(.1, .1), py(.9) - py(.1), 2 + L, lg.gt); if (L >= 4) wisp(px(.5, .7), py(.7), 3.6, K.t); if (L >= 5) star5(px(.5, .35), py(.35), 1.3, K.t) },
    boot(ft, K, P, far, H) { const L = GLv(ft), kx = P[2], ky = P[3], fx = P[4], fy = P[5], x = lerp(kx, fx, .58), y = lerp(ky, fy, .58); fur(x - 2.8 * K.lim, y, x + 2.8 * K.lim, y, 4, 2.2, far ? '#c0c6cc' : '#f2f4f6', 0, 1, .8); if (L >= 2 && !far) ell(fx + 2 * K.lim, fy - 2.2, .7, .7, '#dfe4ec', .4); if (L >= 5 && !far) star5(x, y + 2.4, .9, K.t) },
    wp(s, t, g, off) { const L = GLv(s); snow(-2.4, -26, 4.8, 18, 2 + L, s.gt + (off ? 3 : 0)); if (L >= 2) { lineC(-2, -2, 2, -1.6, INK, 2.6); lineC(-2, -2, 2, -1.6, '#dfe4ec', 1.3) } if (L >= 3 && !off) { const w = Math.sin(t * 2.6) * .15; feather(0, 3.4, PI + .25 + w, 6, 1.5, '#f4f6f8', '#bcd4e8') } if (L >= 4) wisp(0, -27, 4.4, t); if (L >= 5) { const a = t * 2.2; star5(Math.cos(a) * 5, -20 + Math.sin(a) * 2, 1, t) } },
    shd(s, t) { const L = GLv(s); if (L >= 2) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; ell(Math.cos(a) * 6.6, Math.sin(a) * 7.4, .6, .6, '#dfe4ec', .4) } if (L >= 5) star5(0, 0, 1.6, t); else snow(-5, -6, 10, 12, 4, 3) },
  };
  /* ===== 十五档以上的绿装（涿鹿之野，30–40 级）：古战场的味道，一档添一样，前面的都留着 ——
     十五 赤缨、铜钉｜十六 铜护心镜｜十七 金云飘带｜十八 背上一面小令旗｜十九 金焰（护心镜也亮起来）。十到十四档那层（霜、银钉、白羽、鬼火、星晶）不再叠。 */
  const ZLv = s => Math.max(1, Math.min(5, (s.gt || 15) - 14));
  const BRZ = '#c8964a', BRZL = '#ecc47a', TAS = '#d8322a', ZG = '#f2c452';
  const tassel = (x, y, ang, l, t, far) => { const w = Math.sin(t * 3 + x * .7) * .12; c.save(); c.translate(x, y); c.rotate(ang + w); c.beginPath(); c.moveTo(-l * .2, 0); c.quadraticCurveTo(-l * .38, l * .62, -l * .14, l); c.lineTo(0, l * .84); c.lineTo(l * .14, l); c.quadraticCurveTo(l * .38, l * .62, l * .2, 0); c.closePath(); fs(far ? dk(TAS, .7) : TAS, .8); if (!far) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-l * .06, l * .25); c.lineTo(-l * .1, l * .86); c.moveTo(l * .08, l * .25); c.lineTo(l * .1, l * .86); c.stroke() } ell(0, 0, l * .2, l * .16, BRZ, .7); c.restore() };      // 一束红缨：一颗铜珠下面一簇红丝（ang = 0 往下垂）
  const stud = (x, y, r, far) => { ell(x, y, r, r, far ? dk(BRZ, .7) : BRZ, .5); if (!far) ell(x - r * .3, y - r * .3, r * .35, r * .35, BRZL, 0) };      // 铜钉
  const mirror = (x, y, r, t, L) => { if (L >= 5) { glow(x, y, r * 3, 'rgba(255,210,110,.9)', .35 + .15 * Math.sin(t * 2.4)); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .3; lineC(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15, x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55, ZG, .7) } } ell(x, y, r, r, BRZ, 1); ell(x, y, r * .7, r * .7, L >= 5 ? '#fff0c0' : '#dfe6e4', .6); c.beginPath(); c.arc(x - r * .12, y - r * .12, r * .42, PI * 1.05, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .8; c.stroke(); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; stud(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86, r * .13) } };      // 铜护心镜
  const banner = (x, y, h, t, lim, lean) => { const w = Math.sin(t * 2.6) * 1.4, tx = x - lean, ty = y - h; lineC(x, y, tx, ty, INK, 2.6); lineC(x, y, tx, ty, '#6a4424', 1.2); const fy = ty + 1.2; c.beginPath(); c.moveTo(tx, fy); c.quadraticCurveTo(tx - 4.6 * lim, fy + 1.4 + w * .4, tx - 9.6 * lim - w, fy + 3.6 + w * .5); c.lineTo(tx + .6, fy + 8 * lim); c.closePath(); fs(TAS, .9); c.beginPath(); c.moveTo(tx - .3, fy + 1.2); c.lineTo(tx - 6.4 * lim - w * .6, fy + 3.7 + w * .3); c.lineTo(tx + .2, fy + 6.2 * lim); c.strokeStyle = ZG; c.lineWidth = .8; c.stroke(); ell(tx, ty - 1, 1.1, 1.1, ZG, .6) };      // 背上一面小令旗：旗杆往后斜，红三角旗、金边、顶上一颗金珠（斜出去，帽子、头盔挡不住）
  const zflame = (x, y, h, t) => { glow(x, y - h * .4, h * 1.4, 'rgba(255,190,80,.9)', .35 + .15 * Math.sin(t * 5 + x)); flameT(x, y, h * (1 + .08 * Math.sin(t * 7 + x)), '#ffb43a', '#fff0b0') };      // 金焰
  DECO.gz = {
    head(s, t, B, r) { const L = ZLv(s);
      if (L >= 2) for (const x of [-.1, .3, .7]) dot(x, -.52 - x * .04, .62, BRZ, .5);
      tassel(X(-.6), Y(-.92), 2.3, r * .55, t);      /* 红缨别在脑后上方，贴着头，不浮在头顶 */
    },
    chest(s, K, wy, ph) { const L = ZLv(s);
      if (!ph) { for (const v of L >= 2 ? [.22, .76] : [.28, .5, .72]) stud(X(.12), Y(v), 1); if (L >= 2) mirror(X(.12), Y(.48), Math.min(3.2, KX * .36), K.t, L); return }
    },
    paul(ch, K, px, py) { const L = ZLv(ch), lim = K.lim; tassel(px - 2.2 * lim, py + 2.6 * lim, .25, 5.4 * lim, K.t); stud(px + .4, py - .6, 1); if (L >= 2) stud(px + 2.6 * lim, py + .4, .8); if (L >= 5) zflame(px + 1.6, py - 2.4, 3, K.t) },
    back(ch, K) { const L = ZLv(ch), { sw, hw, hipY, shY, t, lim } = K; if (L >= 4) { const hd = K.hd || 12.2, x = -sw * .6, top = shY - 2.1 * hd, lean = hd * .95; banner(x, hipY - 1, hipY - 1 - top, t, lim, lean); if (L >= 5) zflame(x - lean, top - 1.8, 3.6, t) } if (L >= 3) { ribbonP(-hw * .5, hipY + 1, 13 * lim, 2.6, t, ZG, '#b5802a', 0, .5, -.25); ribbonP(-hw * .3, hipY + 1.6, 10 * lim, 2.2, t, ZG, '#b5802a', 1.4, .62, -.05) } },
    hand(s, K, A, far, r, only) { if (only) return; const L = ZLv(s); cuffBand(A, .42, 2.7 * K.lim, far ? dk(TAS, .7) : TAS, 1.3); if (L >= 2) { const q = along(A, .56); stud(q[0], q[1], .8, far) } },
    flap(lg, K, wy, len) { const L = ZLv(lg), { hw } = K; for (const x of [-.6, -.2, .2, .6]) stud(hw * x, wy + 1.8, .75); if (L >= 3) tassel(hw * .45, wy + 2.4, 0, len * .62, K.t) },
    pan(lg, K, px, py) { const L = ZLv(lg); for (const u of [.2, .5, .8]) stud(px(u, .12), py(.12), .8); if (L >= 3) tassel(px(.5, .14), py(.14), 0, (py(.9) - py(.1)) * .5, K.t) },
    boot(ft, K, P, far, H) { const L = ZLv(ft), kx = P[2], ky = P[3], fx = P[4], fy = P[5], x = lerp(kx, fx, .45), y = lerp(ky, fy, .45); lineC(x - 2.8 * K.lim, y, x + 2.8 * K.lim, y, far ? dk(BRZ, .7) : BRZ, 1.3); if (L >= 2) stud(x, y, .8, far); if (L >= 5 && !far) zflame(fx - 1.2 * K.lim, fy - 1, 2.6, K.t) },
    wp(s, t, g, off) { const L = ZLv(s); tassel(1.2, 1.6, -.35, 6.4, t); if (L >= 2) { lineC(-1.9, 4.2, 1.9, 4.2, INK, 2.6); lineC(-1.9, 4.2, 1.9, 4.2, BRZ, 1.3) } if (L >= 3 && !off) ribbonP(-.6, 1.2, 9, 1.8, t, ZG, '#b5802a', .6, .4, -.6); if (L >= 5) zflame(0, -24, 4.6, t) },
    shd(s, t) { const L = ZLv(s); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .4; stud(Math.cos(a) * 6.4, Math.sin(a) * 7.2, .6) } if (L >= 2) mirror(0, 0, 2.8, t, L) },
  };

  /* ===== 蓝装的配色和装饰 ===== */
  const BFX = { fire: '#e0452e', ember: '#ff8a3a', teal: '#2f9a8e', jet: '#2a2630', gold: '#e8b83a', fox: '#7ae8c8', moon: '#f4f0e6', bone: '#e8e0cc', ink: '#1a1614' };
  Object.assign(WEAR_U, {
    /* 凶水泽 · 毕方（独足火鸟：青羽红斑、一只脚） */
    e1_hands: { dk: 'e1_hands', pal: ['#2f9a8e', '#1e6a62', '#e0452e', '#ffb040'] }, e1_feet: { dk: 'e1_feet', pal: ['#2a7a70', '#1a524c', '#e0452e', '#3a2a20'] }, e1_legs: { dk: 'e1_legs', pal: ['#4a4440', '#2c2826', '#ff8a3a', '#e0452e'] },
    e1_feet2: { dk: 'e1_feet2', pal: ['#3a3230', '#241e1c', '#e8642e', '#2f9a8e'] }, e1_hands2: { dk: 'e1_hands2', pal: ['#2f8a80', '#1e5c56', '#e0452e', '#f2c452'] }, e1_feet3: { dk: 'e1_feet3', pal: ['#5a5450', '#38322e', '#ff7a2a', '#e0452e'] },
    /* 凶水泽 · 钦䲹与鼓（黑羽黄斑的大鹗） */
    e2_legs: { dk: 'e2_legs', pal: ['#2a2630', '#18161c', '#e8b83a', '#e8b83a'] }, e2_chest: { dk: 'e2_chest', pal: ['#2e2a30', '#1a181c', '#e8b83a', '#c88a2a'] }, e2_hands: { dk: 'e2_hands', pal: ['#4a4650', '#2e2c34', '#e8b83a', '#f4e4a0'] },
    e2_chest2: { dk: 'e2_chest2', pal: ['#2a2630', '#18161c', '#e8b83a', '#e8b83a'] }, e2_legs2: { dk: 'e2_legs2', pal: ['#3a3036', '#221c20', '#e8b83a', '#c83a2a'] }, e2_chest3: { dk: 'e2_chest3', pal: ['#5a5866', '#3a3844', '#e8b83a', '#2a2630'] },
    /* 黑水玄宫 · 蛊雕、九尾狐、窫窳 */
    x1_head: { u: 'x1_head', pal: ['#4a3628', '#2e2018', '#f2c452', '#8a6a4a'] }, x1_feet: { dk: 'x1_feet', pal: ['#1e3a40', '#12262a', '#d8ccb0', '#3a2a20'] }, x1_hands: { dk: 'x1_hands', pal: ['#5a5a60', '#3a3a40', '#c08a40', '#1e1a1c'] },
    x2_chest: { dk: 'x2_chest', pal: ['#3a8a8a', '#26605e', '#f4f0e6', '#7ae8c8'] }, x2_legs: { dk: 'x2_legs', pal: ['#8a3a26', '#5c2418', '#7ae8c8', '#f4f0e6'] }, x2_chest2: { dk: 'x2_chest2', pal: ['#d4dce4', '#9aa6b4', '#e8442e', '#f4f0e6'] },
    x3_legs: { dk: 'x3_legs', pal: ['#1e4a52', '#123238', '#bfe8f0', '#4a8a7a'] }, x3_head: { u: 'x3_head', pal: ['#c8402a', '#8a2418', '#1a1614', '#f4ecd8'] }, x3_feet: { dk: 'x3_feet', pal: ['#7a6a3a', '#4e4426', '#c8322a', '#b89a5a'] },
    /* 幽都山 · 乌鬣（玄虎：黑底白纹、颈上一圈竖着的黑鬣）——精英任务给的五把兵器 */
    b_y8_staff: { u: 'b_y8_staff', pal: [BFX.bone, '#2a2622', '#f2ece0', '#c8a050'] }, b_y8_bow: { u: 'b_y8_bow', pal: ['#2a2622', '#141210', '#f2ece0', '#c8a050'] }, b_y8_dagger: { u: 'b_y8_dagger', pal: ['#f2ece0', '#2a2622', '#cdbf9e', '#c8a050'] },
    b_y8_sword: { u: 'b_y8_sword', pal: ['#c8ccd2', '#2a2622', '#f2ece0', '#c8a050'] }, b_y8_mace: { u: 'b_y8_mace', pal: ['#2a2622', '#141210', '#f2ece0', '#c8a050'] },
    /* 流波海墟 · 夔（独足苍牛、雷、鼓）、大蟹、鲲 */
    l1_head: { u: 'l1_head', pal: ['#8a8c88', '#5c5e5a', '#c8322a', '#b8864a'] }, l1_chest: { dk: 'l1_chest', pal: ['#1e3038', '#121e24', '#f2c452', '#c8c8c0'] }, l1_hands: { dk: 'l1_hands', pal: ['#5a6068', '#3a4048', '#e8dcc0', '#c8864a'] }, l1_feet: { dk: 'l1_feet', pal: ['#2a5a78', '#1a3a50', '#c8864a', '#c8c8c0'] },
    l2_chest: { dk: 'l2_chest', pal: ['#8a2a22', '#5a1a16', '#f4ecd8', '#d8a050'] }, l2_legs: { dk: 'l2_legs', pal: ['#2a7a7a', '#1a5252', '#f4f8fa', '#bfe8f0'] }, l2_feet: { dk: 'l2_feet', pal: ['#c83a2a', '#8a2418', '#f4c070', '#5a1a16'] }, l2_hands: { dk: 'l2_hands', pal: ['#a8302a', '#6a1e1a', '#f4ecd8', '#5a5a5a'] },
    l3_staff: { u: 'l3_staff', pal: ['#1e3a6a', '#122648', '#7fd0ff', '#f4f4f0'] }, l3_bow: { u: 'l3_bow', pal: ['#dfe8e4', '#9ab4b4', '#5ab8f0', '#f4f4f0'] }, l3_dagger: { u: 'l3_dagger', pal: ['#f0f4f0', '#1a1a1e', '#7fd0ff', '#f4ece0'] },
    l3_sword: { u: 'l3_sword', pal: ['#2a4a58', '#d8e4ec', '#7fd0ff', '#c8b060'] }, l3_mace: { u: 'l3_mace', pal: ['#9a7a3a', '#6a5226', '#4ac0d8', '#c8b080'] },
    l3_head: { u: 'l3_head', pal: ['#1e4a5a', '#12303c', '#d8e4ec', '#f4f4f0'] }, l3_head2: { u: 'l3_head2', pal: ['#6a8090', '#44586a', '#b8c8d4', '#2a3a48'] }, l3_head3: { u: 'l3_head3', pal: ['#1e3a6a', '#122648', '#d8e4ec', '#7fd0ff'] },
  });
  Object.assign(UHM, { x1_head: ['helm', 1.95], x3_head: ['helm', 2.05], l1_head: ['band', 2], l3_head: ['band', 2.25], l3_head2: ['helm', 2.05], l3_head3: ['helm', 2.25] });

  /* —— 凶水泽 · 毕方 —— */
  DECO.e1_hands = { hand(s, K, A, far, r, only) { if (only || far) return; const hx = A[4], hy = A[5]; flameT(hx - .4, hy + .9, 3.4, BFX.ember, '#ffe08a'); cuffBand(A, .5, 2.6 * K.lim, s.c3, 1.4) } };      // 毕方翎手套：青布手套，袖口两根青羽红梢（主题自带），手背绣一团火
  DECO.e1_feet = { boot(ft, K, P, far) { const L = K.lim, fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) clawP(fx + (4.4 + i * .9) * L, fy - 2 + i * .6, .55 + i * .14, 2.6 * L, far ? '#1a1410' : '#2a2018', .7); if (!far) feather(lerp(P[2], fx, .4) - 2, lerp(P[3], fy, .4), PI + .9, 6, 1.6, BFX.teal, BFX.fire) } };      // 独足皮靴：青皮靴，靴头三只鸟爪，脚腕插一根青羽
  DECO.e1_legs = { leg(lg, K, P, far) { if (far) return; const k = .4, x = lerp(P[0], P[2], k), y = lerp(P[1], P[3], k); c.strokeStyle = BFX.ember; c.lineWidth = .8; c.beginPath(); c.moveTo(x - 1.6, y - 2); c.lineTo(x + .2, y); c.lineTo(x - .8, y + 2); c.stroke(); glow(x, y, 4, 'rgba(255,140,60,.8)', .35) }, flap(lg, K, wy, len) { const { hw } = K; c.strokeStyle = BFX.ember; c.lineWidth = .8; for (const x of [-.55, .1, .65]) { c.beginPath(); c.moveTo(hw * x, wy + 2); c.lineTo(hw * x + 1.2, wy + len * .45); c.lineTo(hw * x - .4, wy + len * .7); c.stroke() } glow(0, wy + len * .5, 8, 'rgba(255,140,60,.8)', .25) } };      // 焚林腿甲：焦黑的板甲，甲面裂开透着余烬
  DECO.e1_feet2 = { boot(ft, K, P, far) { if (far) return; const x = lerp(P[2], P[4], .72), y = lerp(P[3], P[5], .72); for (const [dx, a] of [[-1.2, -.5], [.8, -.1]]) feather(x + dx, y, a + Math.sin(K.t * 3 + dx) * .1, 6, 1.6, '#2a2220', BFX.ember) } };      // 焦羽布鞋：黑褐布鞋，脚腕插两根烧焦的羽毛、梢上还带着火
  DECO.e1_hands2 = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); c.save(); c.translate(hx + d.ux * r * .4, hy + d.uy * r * .4); c.rotate(d.a); poly([-1.2, -2.2, 5.4, -.4, -1.2, 1.4], far ? dk(s.c3, .7) : s.c3, .9); poly([-1, -2, 4.4, -.7, 1.2, -.6], 'rgba(255,240,200,.45)', 0); c.restore() } };      // 啄火护手：拳面一只朱红的鸟喙
  DECO.e1_feet3 = { boot(ft, K, P, far) { const L = K.lim, fx = P[4], fy = P[5]; lineC(fx - 2.6 * L, fy - .6, fx + 6 * L, fy - .6, BFX.ember, 1.6); if (!far) { glow(fx + 1.6 * L, fy - .6, 7, 'rgba(255,120,40,.85)', .45 + .15 * Math.sin(K.t * 5 + fx)); ell(fx + 4.6 * L, fy - 2.4, 1.4 * L, 1.2, BFX.fire, .6) } } };      // 踏烬战靴：鞋底一线烧红的余烬，靴头烧得发红

  /* —— 凶水泽 · 钦䲹与鼓 —— */
  DECO.e2_legs = { pan(lg, K, px, py) { for (const sg of [0, 1]) { const u0 = sg ? .62 : .32; for (let i = 0; i < 3; i++) feather(px(u0, .2 + i * .12), py(.2 + i * .12), PI + (sg ? .35 : -.35), 4.2 - i * .6, 1.3, BFX.gold, null) } }, leg(lg, K, P, far) { if (!far) feather(lerp(P[0], P[2], .5) - 2, lerp(P[1], P[3], .5), PI + .6, 5, 1.4, BFX.gold, null) } };      // 鼓翼长裤：黑裤，两边绣一对黄羽的翅膀
  DECO.e2_chest = { chest(s, K, wy, ph) { if (ph) return; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = -.8 + i * .4 + (j % 2) * .2, y = .2 + j * .2; c.beginPath(); c.arc(X(x), Y(y), KX * .16, .2, PI - .2); c.strokeStyle = j % 2 ? 'rgba(232,184,58,.7)' : 'rgba(0,0,0,.4)'; c.lineWidth = .9; c.stroke() } } };      // 钦䲹羽甲：黑皮甲上一层层鳞一样叠的羽，黄羽一排隔一排（肩上的羽是主题自带）
  DECO.e2_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, 0, 1.2]) clawP(hx + d.ux * r * .5 + d.nx * k * 1.3, hy + d.uy * r * .5 + d.ny * k * 1.3, d.a + k * .1, 4 * K.lim, far ? dk(BFX.gold, .7) : BFX.gold, .8) } };      // 大鹗爪甲：铁手甲的指尖是三只黄爪
  DECO.e2_chest2 = { chest(s, K, wy, ph) { if (ph) return; for (let i = 0; i < 7; i++) feather(X(-.9 + i * .3), Y(-.05), PI + (i - 3) * .06, KY * (.34 + (i % 2) * .08), 2, i % 2 ? BFX.gold : '#3a3440', i % 2 ? null : BFX.gold) }, paul(ch, K, px, py) { for (const [dx, a, l] of [[-1.6, -2.4, 7], [0, -2, 8], [1.6, -1.7, 6.5]]) feather(px + dx, py, a, l * K.lim, 1.9, l === 8 ? BFX.gold : '#3a3440', l === 8 ? null : BFX.gold) } };      // 钟山羽袍：黑袍，领下一圈黄黑相间的羽披，肩上一簇羽
  DECO.e2_legs2 = { flap(lg, K, wy, len) { const { hw, t } = K; for (let i = 0; i < 4; i++) feather(lerp(-hw * .9, hw * .85, i / 3), wy + .5, PI + (i - 1.5) * .12 + Math.sin(t * 2.4 + i) * .05, len * .8, 1.9, i % 2 ? BFX.gold : '#c83a2a', null) } };      // 鵕羽皮裤：腰下一圈黄红相间的鵕羽
  DECO.e2_chest3 = { chest(s, K, wy, ph) { if (ph) return; const x = X(.1), y = Y(.4); for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) feather(x + sg * 1.2, y, sg * (1.1 + i * .28) - PI * 0, (7 - i * .8) * K.lim, 1.6, i % 2 ? '#c8962a' : BFX.gold, null); ell(x, y, 2, 2.2, '#2a2630', .8); bgem(x, y, 1.2) }, paul(ch, K, px, py) { const lim = K.lim; for (let i = 0; i < 4; i++) feather(px - 3 + i * 1.6, py + 3.4, PI - .5 + i * .3, 5 * lim, 1.6, i % 2 ? BFX.gold : '#3a3440', null) } };      // 崖风胸甲：胸口一只展翅的金鹗，肩甲下沿垂一排羽

  /* —— 黑水玄宫 · 蛊雕 —— */
  DECO.x1_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 4; i++) { const k = .45 + i * .1; clawP(lerp(kx, fx, k) - 2.6 * L, lerp(ky, fy, k), PI + .3, 2.8 * L, far ? '#a89a80' : ft.c3, .7) } } };      // 啼渊皮靴：青黑兽皮靴，靴筒后沿一排雕爪、爪尖朝后
  DECO.x1_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.4, -.5, .5, 1.4]) clawP(hx + d.ux * r * .5 + d.nx * k * 1.2, hy + d.uy * r * .5 + d.ny * k * 1.2, d.a + k * .08, 3.6 * K.lim, far ? '#3a3a40' : '#2a2a30', .75); if (!far) { const m = along(A, .62); ell(m[0], m[1], 2.6 * K.lim, 1.9 * K.lim, s.c3, .8, d.a); for (const k of [-1, 0, 1]) feather(m[0] + d.nx * k * 1.2, m[1] + d.ny * k * 1.2, d.a + PI / 2, 2.6, .9, '#1e1a1c', null); const q = along(A, .3); taper([q[0], q[1], q[0] - d.nx * 2, q[1] - d.ny * 2, q[0] - d.nx * 4 - d.ux * 2, q[1] - d.ny * 4 - d.uy * 2, q[0] - d.nx * 5 - d.ux * 4, q[1] - d.ny * 5 - d.uy * 4], 1, .2, '#e8dcc0', .8) } } };      // 独角雕爪甲：指尖弯钩雕爪，手背一片黑羽纹的铜甲，护腕翘一支短角
  /* —— 黑水玄宫 · 九尾狐 —— */
  const foxfire = (x, y, h, t, far) => { const w = Math.sin(t * 5 + x * .7) * .6; if (!far) glow(x, y - h * .4, h * 1.3, 'rgba(120,240,200,.85)', .3); c.beginPath(); c.moveTo(x - h * .35, y); c.quadraticCurveTo(x - h * .45, y - h * .55, x + w, y - h); c.quadraticCurveTo(x + h * .15, y - h * .45, x + h * .35, y); c.closePath(); fs(far ? '#4aa890' : BFX.fox, .6); c.beginPath(); c.moveTo(x - h * .12, y); c.quadraticCurveTo(x - h * .14, y - h * .3, x + w * .5, y - h * .6); c.quadraticCurveTo(x + h * .06, y - h * .25, x + h * .12, y); c.closePath(); c.fillStyle = '#e8fff6'; c.fill() };
  const foxTail = (x, y, ang, l, w, col, tip, t, ph) => { const sw = Math.sin(t * 2.2 + (ph || 0)) * .12; c.save(); c.translate(x, y); c.rotate(ang + sw); c.beginPath(); c.moveTo(0, -w * .4); c.bezierCurveTo(l * .3, -w * 1.2, l * .75, -w * 1.1, l, -w * .2); c.bezierCurveTo(l * .8, w * .9, l * .35, w * .8, 0, w * .4); c.closePath(); fs(col, 1); c.beginPath(); c.moveTo(l * .7, -w * .95); c.bezierCurveTo(l * .88, -w * .8, l * .98, -w * .5, l, -w * .2); c.bezierCurveTo(l * .9, w * .5, l * .78, w * .55, l * .68, w * .55); c.closePath(); c.fillStyle = tip; c.fill(); c.restore() };
  DECO.x2_chest = {
    chest(s, K, wy, ph) { if (ph) { const { sw, shY } = K; fur(-sw * .9, shY + 1.4, sw * .7, shY + 1.2, 7, 2.6, s.c3, 0, 1, .8); return } T('M-.9 .1Q.1 .3 .9 .1', 'rgba(255,255,255,.18)', 1.2) },
    back(ch, K) { const { hw, hipY, t } = K; for (let i = 2; i >= 0; i--) foxTail(-hw * .55, hipY + .5, PI + .5 + i * .34, 17 - i * 1.4, 2.8, i % 2 ? dk(ch.c3, .9) : ch.c3, BFX.fox, t, i) },
    skirt(ch, K, hem, sway, fl, hemY) { const { hw } = K; for (let i = 0; i < 6; i++) foxfire(lerp(-hw * 1.5, hw * 1.5, i / 5) + sway * .5, hemY - 1, 3.4 + (i % 2), K.t) },
  };      // 青丘狐裘：青绿长袍、月白狐毛领，后摆是四条摇着的狐尾（九尾里看得见的那几条），下摆一圈狐火
  DECO.x2_legs = { leg(lg, K, P, far) { for (const k of [.3, .62]) foxfire(lerp(P[0], P[2], k) - 2.4, lerp(P[1], P[3], k) + 2, 3.6, K.t, far) }, back(lg, K) { const { hw, hipY, t } = K; foxTail(-hw * .7, hipY + 1.5, PI - .5, 12, 3.4, '#c8784a', lg.c4, t, 0) } };      // 九尾皮裤：赤褐皮裤，两腿外侧一溜青绿狐火，腰后垂一截白尖的狐尾
  DECO.x2_chest2 = {
    chest(s, K, wy, ph) { if (ph) return; const x = X(.1), y = Y(.42), k = Math.min(K.sw / 8.6, 1.1); c.save(); c.translate(x, y); c.scale(k, k); poly([-4.6, -3, -2.6, -6, -1, -2.4, 1, -2.4, 2.6, -6, 4.6, -3, 3.4, 1.6, 0, 4.4, -3.4, 1.6], s.c2, .9); for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * .8, -.6); c.quadraticCurveTo(sg * 2, -1.4, sg * 3, -.8); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); lineC(sg * 3, -.8, sg * 3.6, -1.4, s.c3, 1.1) } ell(0, 3, .8, .6, INK, 0); c.restore() },
    paul(ch, K, px, py) { const L = K.lim; c.save(); c.translate(px, py - .2); c.scale(L, L); poly([-3.4, -.6, -2.6, -3.3, -1.2, -1.3, 1.2, -1.3, 2.6, -3.3, 3.4, -.6, 2.4, 1.6, 0, 2.9, -2.4, 1.6], ch.c2, .9); poly([-2.5, -1, -2.3, -2.4, -1.5, -1.3], '#f0b0a0', 0); poly([2.5, -1, 2.3, -2.4, 1.5, -1.3], '#f0b0a0', 0); for (const sg of [-1, 1]) lineC(sg * .5, -.1, sg * 1.8, -.5, ch.c3, .8); ell(0, 2.1, .5, .4, INK, 0); c.restore() },
    back(ch, K) { const { sw, shY, lim } = K, x = -sw * .9; for (const [dx, k] of [[-2.2, .8], [0, 1]]) { poly([x + dx - 2 * k, shY + 1, x + dx - 1.2 * k, shY - 7 * k * lim, x + dx + 2 * k, shY + .6], dk(ch.c1, .8), 1); poly([x + dx - 1 * k, shY, x + dx - .9 * k, shY - 4.6 * k * lim, x + dx + .9 * k, shY], '#c88a80', 0) } },
  };      // 狐面胸甲：银白板甲，胸口錾一张半闭眼的狐脸、眼角一抹朱红，两边肩甲是一对翘起的狐耳
  /* —— 黑水玄宫 · 窫窳 —— */
  DECO.x3_legs = { pan(lg, K, px, py) { for (let i = 0; i < 4; i++) { const u = .15 + i * .23, v = .55 + (i % 2) * .12; c.beginPath(); c.moveTo(px(u - .06, v), py(v)); c.quadraticCurveTo(px(u, v + .12), py(v + .12), px(u + .06, v), py(v)); c.strokeStyle = lg.c3; c.lineWidth = .9; c.stroke(); ell(px(u, v + .2), py(v + .2), .9, 1.2, 'rgba(191,232,240,.8)', .4) } c.save(); c.globalAlpha *= .35 + .15 * Math.sin(K.t * 2); lineC(px(.2, .1), py(.1), px(.3, .9), py(.9), '#ffffff', 1.4); c.restore(); poly([px(.6, .2), py(.2), px(.72, .26), py(.26), px(.66, .38), py(.38), px(.54, .32), py(.32)], lg.c4, .7) }, leg(lg, K, P, far) { if (!far) ell(lerp(P[2], P[4], .5), lerp(P[3], P[5], .5), 1, 1.4, 'rgba(191,232,240,.8)', .4) } };      // 弱水长裤：深青泛水光，裤脚一圈往下坠的水纹和水珠，一片龙鳞
  DECO.x3_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5], x = lerp(kx, fx, .5) - 2.8 * L, y = lerp(ky, fy, .5); ell(fx + 4.2 * L, fy - 2.4, 2.6 * L, 1.8, far ? dk(ft.c4, .7) : ft.c4, .8); if (far) return; limb([x + 1.2, y - 2, x, y], .6, '#3a2a1a'); c.beginPath(); c.moveTo(x - 1.4, y); c.quadraticCurveTo(x - 1.8, y + 3, x, y + 3.2); c.quadraticCurveTo(x + 1.8, y + 3, x + 1.4, y); c.closePath(); fs('#d8c8a0', .7); poly([x - 1, y - .6, x + 1, y - .6, x + .8, y + .4, x - .8, y + .4], ft.c3, .6); lineC(fx - 2 * L, fy - .8, fx + 5 * L, fy - .8, '#c8322a', .7) } };      // 不死药战靴：青铜包头，靴侧挂一只朱砂封口的小药罐，鞋底刻符

  /* —— 流波海墟 · 夔 —— */
  const zig = (x0, y0, x1, y1, n, amp, col, lw) => { c.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k) + (i % 2 ? amp : -amp), y = lerp(y0, y1, k); i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = INK; c.lineWidth = lw + 1.6; c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke() };
  DECO.l1_chest = { chest(s, K, wy, ph) { if (ph) { const { sw, shY, hw } = K; fur(-sw * .9, shY + 1.2, sw * .7, shY + 1, 7, 2.4, s.c4, 0, 1, .8); ell(hw * .2, wy - .7, 2.2, 1.8, '#c8864a', .8); return } zig(X(-.7), Y(.1), X(-.1), Y(.95), 5, 1.6, s.c3, 1.1); zig(X(.35), Y(.1), X(.85), Y(.8), 4, 1.4, s.c3, 1) } };      // 流波雷纹甲：青黑短甲压着金色折线雷纹，领口一圈灰白兽毛，铜扣皮带
  DECO.l1_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.2, 0, 1.2]) { const x = hx + d.ux * r * .6 + d.nx * k * 1.2, y = hy + d.uy * r * .6 + d.ny * k * 1.2; ell(x, y, 1, .8, far ? '#b8ae98' : s.c3, .6, d.a) } if (far) return; const m = along(A, .5); for (let i = 0; i < 3; i++) cuffBand(A, .3 + i * .06, 2.9 * K.lim, s.c4, .6); spark(m[0] + d.nx * 2.6 + Math.sin(K.t * 9) * .6, m[1] + d.ny * 2.6, 1.2, '#bfe8ff') } };      // 雷骨护手：指节嵌兽骨，护腕缠铜丝、跳一点电火
  DECO.l1_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; lineC(fx - 2.6 * L, fy - .5, fx + 5.8 * L, fy - .5, ft.c3, 1.4); const x = lerp(kx, fx, .3), y = lerp(ky, fy, .3); fur(x - 2.6 * L, y, x + 2.6 * L, y, 3, 2.6, ft.c4, 0, 1, .8); if (!far) { const bx = lerp(kx, fx, .6), by = lerp(ky, fy, .6); c.beginPath(); c.moveTo(bx - 2, by + 1.4); c.quadraticCurveTo(bx, by, bx + 2, by + 1.4); c.strokeStyle = '#f4f8fa'; c.lineWidth = .8; c.stroke() } } };      // 独足踏浪靴：青布高靴绣浪头，靴底包铜，靴口垂两缕灰白牛毛
  /* —— 流波海墟 · 大蟹 —— */
  const pincer = (x, y, ang, l, col, far) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -1.6); c.quadraticCurveTo(l * .5, -l * .45, l, -l * .12); c.lineTo(l * .52, -.2); c.quadraticCurveTo(l * .7, l * .1, l * .82, l * .32); c.quadraticCurveTo(l * .4, l * .34, 0, 1.6); c.closePath(); fs(col, 1); if (!far) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .8; c.beginPath(); c.moveTo(l * .15, -1); c.quadraticCurveTo(l * .5, -l * .32, l * .9, -l * .14); c.stroke(); for (const k of [.3, .5]) lineC(l * k, -l * .1, l * k + .8, l * .1, 'rgba(0,0,0,.35)', .7) } c.restore() };
  const barn = (x, y, r) => { ell(x, y, r, r * .8, '#f4ecd8', .6); ell(x, y - r * .15, r * .4, r * .3, '#5a4a40', 0) };
  DECO.l2_chest = { chest(s, K, wy, ph) { if (ph) return; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .9; for (const v of [.35, .62]) { c.beginPath(); c.arc(X(.1), Y(v - .6), KX * (.9 + v), PI * .3, PI * .7); c.stroke() } for (const [x, y, r] of [[-.5, .3, 1.2], [.55, .55, 1], [-.2, .75, .9]]) barn(X(x), Y(y), r); c.fillStyle = '#f4ecd8'; for (let i = 0; i < 9; i++) { const x = X(-1 + i * .25); poly([x - .8, Y(1) - .2, x, Y(1) - 1.6, x + .8, Y(1) - .2], '#3a1a16', 0) } }, paul(ch, K, px, py) { pincer(px - 2.6, py - 1.4, -2.75, 7.5 * K.lim, ch.c1) }, back(ch, K) { const { sw, shY, lim } = K; pincer(-sw * .9, shY + 1, -1.9, 8.5 * lim, dk(ch.c1, .78), 1) } };      // 千里蟹甲：暗红蟹壳胸甲，壳边一圈锯齿，壳面几枚白藤壶，两边肩甲是一对翘起的大螯
  DECO.l2_legs = { pan(lg, K, px, py) { for (let i = 0; i < 5; i++) { const u = .1 + i * .2, v = .78 + (i % 2) * .08; c.beginPath(); c.arc(px(u, v), py(v), 2, PI * 1.1, PI * 1.9); c.strokeStyle = '#f4f8fa'; c.lineWidth = 1; c.stroke() } for (let i = 0; i < 6; i++) { const u = .08 + i * .17; ell(px(u, .95), py(.95) + 1.2, .9, .9, 'rgba(200,240,250,.85)', .5) } }, leg(lg, K, P, far) { if (!far) ell(lerp(P[2], P[4], .7), lerp(P[3], P[5], .7), .9, .9, 'rgba(200,240,250,.85)', .5) } };      // 潮沫长裙：海青长裙，下摆一圈翻卷的白浪、缀一颗颗透明琉璃珠
  DECO.l2_feet = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) { const x = lerp(kx, fx, .55 + i * .12) - 2.6 * L, y = lerp(ky, fy, .55 + i * .12); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 2.6, y + .4, x - 3, y + 2.4); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = far ? dk(ft.c1, .7) : ft.c3; c.lineWidth = 1.1; c.stroke() } if (!far) pincer(fx + 5.4 * L, fy - 2.6, -.5, 3.4 * L, ft.c1, 1) } };      // 横行皮靴：朱红短靴，两侧三片蟹腿似的弯甲，靴尖翘成一只小钳子
  DECO.l2_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); pincer(hx - d.ux * .6, hy - d.uy * .6, d.a, 7.2 * K.lim, far ? dk(s.c1, .75) : s.c1, far); if (!far) for (const k of [.4, .6]) cuffBand(A, k, 2.7 * K.lim, 'rgba(0,0,0,.35)', .7) } };      // 巨螯手甲：手套做成半只蟹螯，虎口一道锯齿，小臂一圈圈壳纹

  /* ===== 单独整件画的头盔 ===== */
  Object.assign(UHEAD, {
    /* 蛊雕翎帽（布）：黑褐翎羽一片片编的软帽，额前竖一支弯弯的短角、角尖包金，帽檐后头垂两根长翎 */
    x1_head(s, t, B, r) {
      for (const [dy, l, ph] of [[.1, 1.35, 1.2], [-.15, 1.55, 0]]) feather(X(-.86), Y(dy - .3), PI + .55 + Math.sin(t * 2.2 + ph) * .08, r * l, 2.2, ph ? s.c2 : s.c1, '#e8dcc0');
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .18); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .32 + (j % 2 ? .16 : 0)), Y(-1.18 + j * .24), KX * .16, .1, PI - .1); c.strokeStyle = j % 2 ? 'rgba(232,220,192,.35)' : 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c4, 1.4);
      taper([X(.34), Y(-.86), X(.42), Y(-1.3), X(.24), Y(-1.62), X(-.02), Y(-1.78)], r * .13, .3, '#e8dcc0', 1, [.4], 'rgba(0,0,0,.3)', s.c3); bgem(X(.36), Y(-.8), 1.1);
    },
    /* 窫窳龙首盔（皮）：朱红硬皮盔做成龙首——前沿是龙的上颚、一排白牙，两侧一只金眼，顶上两根短角、钉一枚骨符，脑后一圈黑鬃，嘴边垂两条白须 */
    x3_head(s, t, B, r) {
      const A = s.c1, w = Math.sin(t * 2.3) * .06;
      fur(X(-1.1), Y(-1.1), X(-.9), Y(.3), 5, 3.2, s.c3, -1, 0, .9);
      for (const [x, a, l] of [[-.5, -.7, .75], [-.05, -.4, .85]]) taper([X(x), Y(-1.1), X(x - .2), Y(-1.5), X(x - .5), Y(-1.7), X(x - .7), Y(-1.7 - l * .3)], r * .12, .3, s.c4, .9, [.5], 'rgba(0,0,0,.3)');
      const D = 'M-1.1 .5C-1.42 -1.7 1.2 -1.76 1.22 -.6L1.4 -.42 .9 -.36 .7 -.18 -.5 -.36 -.54 .6Z';
      S(D, A, 1.3); inside(D, () => { dark(-1.6, -1.8, .62, 2.6, .22); for (let j = 0; j < 3; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.2 + j * .24), KX * .16, .2, PI - .2); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; c.stroke() } });
      for (const x of [.95, 1.12, 1.28]) poly([X(x - .06), Y(-.42), X(x), Y(-.26), X(x + .06), Y(-.42)], s.c4, .5);
      ell(X(.42), Y(-.98), r * .14, r * .1, '#f2c452', .7); ell(X(.44), Y(-.98), r * .04, r * .08, INK, 0);
      poly([X(-.16), Y(-1.42), X(.12), Y(-1.46), X(.1), Y(-1.18), X(-.14), Y(-1.14)], '#e8dcc0', .7); lineC(X(-.04), Y(-1.4), X(.0), Y(-1.2), '#c8322a', .8);
      for (const [dx, ph] of [[0, 0], [.12, 1]]) { c.beginPath(); c.moveTo(X(1.3 - dx), Y(-.36)); c.quadraticCurveTo(X(1.5 - dx) + Math.sin(t * 2.6 + ph), Y(.2), X(1.2 - dx) + Math.sin(t * 2.6 + ph) * 1.6, Y(.8)); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1; c.stroke() }
      bgem(X(-.7), Y(.1), 1);
    },
    /* 夔皮鼓冠（布）：苍灰夔皮蒙的一顶圆冠，冠顶绷得像一面小鼓、朱砂画一圈雷纹，冠沿上下两圈铜钉，脑后斜插一截白骨鼓槌 */
    l1_head(s, t, B, r) {
      limb([X(-1.15), Y(-2.05), X(-.2), Y(-.9)], 1.5, '#e8e0cc'); ell(X(-1.18), Y(-2.1), r * .12, r * .12, '#e8e0cc', .9);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c2, 1.8);
      const sideP = 'M-.86 -.62L-.8 -1.5Q0 -1.66 .78 -1.5L.86 -.6Q0 -.8 -.86 -.62Z'; S(sideP, s.c1, 1.2); inside(sideP, () => { dark(-1, -1.7, .5, 1.2, .2); lite(.3, -1.7, .2, 1.2, .14) });
      c.beginPath(); c.ellipse(X(-.01), Y(-1.5), KX * .8, KX * .2, 0, 0, TAU); fs('#d8d2c2', 1.1); swirlP(X(-.01), Y(-1.5), KX * .32, s.c3, 1, t * .3);
      for (let i = 0; i < 6; i++) { const u = -.7 + i * .28; ell(X(u), Y(-.72 - (1 - Math.abs(u)) * .06), .7, .7, s.c4, .4); ell(X(u), Y(-1.42 + Math.abs(u) * .02), .6, .6, s.c4, .4) }
      bgem(X(.02), Y(-1.08), 1.05);
    },
    /* 归墟水冠（布）：深青的高冠，冠身一圈往里卷的银色漩涡纹，冠顶起伏像浪，冠前垂一串细细的珍珠帘子 */
    l3_head(s, t, B, r) {
      const G_ = 'M-.86 -.56L-.78 -1.86Q-.5 -2.02 -.3 -1.86Q-.05 -2.1 .2 -1.88Q.48 -2.04 .74 -1.86L.86 -.56Q0 -.76 -.86 -.56Z';
      S(G_, s.c1, 1.2); inside(G_, () => { dark(-1, -2.2, .5, 2, .2); swirlP(X(-.2), Y(-1.24), KX * .36, s.c3, 1.1, t * .4); swirlP(X(.44), Y(-1.36), KX * .2, s.c3, .8, -t * .3) });
      TI('M-.86 -.56Q0 -.76 .86 -.56', s.c3, 1.3);
      for (let i = 0; i < 5; i++) { const x = .05 + i * .19, sw_ = Math.sin(t * 2 + i) * .02; for (let j = 0; j < 2; j++) ell(X(x + sw_ * j), Y(-.5 + j * .11), r * .05, r * .05, s.c4, .4) }
      bgem(X(.02), Y(-1.7), 1.1);
    },
    /* 鲲鳞皮盔（皮）：一片片青灰大鳞叠成的皮盔，盔顶立一道背鳍似的硬鬃，两颊各贴一片圆圆的鳃甲 */
    l3_head2(s, t, B, r) {
      const fin = 'M-.9 -1.04Q-.6 -1.9 .5 -1.62L.3 -1.2Z'; S(fin, s.c3, 1.1); inside(fin, () => { for (const k of [.25, .5, .75]) T('M' + (-.9 + k * 1.3) + ' ' + (-1.1 - k * .1) + 'L' + (-.85 + k * 1.2) + ' ' + (-1.5 - k * .2 + (k > .6 ? .2 : 0)), 'rgba(0,0,0,.3)', .7) });
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .2); for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .4 + (j % 2 ? .2 : 0)), Y(-1.2 + j * .26), KX * .22, .15, PI - .15); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke(); c.beginPath(); c.arc(X(i * .4 + (j % 2 ? .2 : 0)), Y(-1.24 + j * .26), KX * .16, PI * 1.2, PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke() } });
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c4, 1.5); const GF = 'M-1.02 -.3L-.52 -.34Q-.44 .18 -.62 .66Q-.74 .5 -.84 .58Q-.9 .42 -1.02 .44Z'; S(GF, s.c2, 1); for (const k of [0, .5, 1]) T('M' + (-.56 - k * .02) + ' ' + (-.28 + k * .02) + 'L' + (-.66 - k * .26) + ' ' + (.6 - k * .1), s.c3, .7)
      bgem(X(.38), Y(-.64), 1);
    },
    /* 潮汐重盔（板）：深蓝整铸重盔，面甲盖到鼻子、开一道弯弯的鱼嘴形缝透着青光，盔顶一圈浪花形的银边，脑后拖一截鲲尾似的护颈 */
    l3_head3(s, t, B, r) {
      const w = Math.sin(t * 2.1) * .08; c.save(); c.translate(X(-.95), Y(.4)); c.rotate(.5 + w); poly([0, -2, -r * .6, -r * .5, -r * .3, 0, -r * .62, r * .5, 0, 2], s.c2, 1.1); lineC(-1, -.8, -r * .45, -r * .35, s.c3, .7); c.restore();
      const HM = 'M-1.1 .76C-1.5 -1.66 1.44 -1.74 1.16 -.3Q.8 -.46 .3 -.42L-.3 -.38Q-.4 .1 -.34 .5L-.5 .8Z'; S(HM, s.c1, 1.3);
      inside(HM, () => { dark(-1.6, -1.8, .64, 2.8, .26); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(.04), Y(-.4), KX * .8, PI * 1.24, PI * 1.56); c.stroke() });
      c.beginPath(); c.moveTo(X(-.3), Y(-.5)); c.quadraticCurveTo(X(.4), Y(-.34), X(1.1), Y(-.44)); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1.2; c.stroke(); glow(X(.5), Y(-.42), 6, 'rgba(120,210,255,.85)', .4 + .15 * Math.sin(t * 2.4));
      c.beginPath(); for (let i = 0; i <= 6; i++) { const a = PI * (1.12 + i * .13), x = Math.cos(a) * 1.18, y = -.36 + Math.sin(a) * 1.18; i ? c.quadraticCurveTo(X(x * 1.08), Y(y * 1.08 - .08), X(x), Y(y)) : c.moveTo(X(x), Y(y)) } c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.4; c.stroke();
      bgem(X(-.62), Y(-.2), 1.05);
    },
  });

  /* ===== 单独整件画的兵器 ===== */
  const stripes = (x0, y0, x1, y1, n, col) => { for (let i = 1; i <= n; i++) { const k = i / (n + 1), x = lerp(x0, x1, k), y = lerp(y0, y1, k); lineC(x - 1.4, y - .5, x + 1.2, y + .6, col, 1) } };
  Object.assign(UWP, {
    /* 乌鬣骨杖：白骨杖身一道道黑纹，杖头一只玄虎的头骨、两颗长牙，颈下一圈黑鬣 */
    b_y8_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); stripes(0, 12, 0, -16, 5, s.c2);
      fur(-3.6, -18.4, 3.6, -18.4, 6, 3.2, s.c2, 0, 1, .9);
      c.save(); c.translate(0, -24); c.rotate(-.12); c.beginPath(); c.moveTo(-5, 1.4); c.quadraticCurveTo(-5.6, -5, 0, -5.4); c.quadraticCurveTo(5.4, -5.2, 6.6, -1); c.lineTo(5.6, 2.2); c.lineTo(-3.4, 3.4); c.closePath(); fs(s.c1, 1.2); ell(-1.2, -1.6, 1.7, 1.4, INK, 0); ell(2.6, -1.4, 1.3, 1.2, INK, 0); poly([-2.6, -4.6, -.4, -5.4, .6, -3.6], s.c2, 0); poly([1.6, -5, 3.6, -4.6, 2.4, -3.2], s.c2, 0); for (const x of [1.6, 4.4]) poly([x - .9, 2, x, 6.6, x + .9, 2], '#fff8e8', .7); glow(-1.2, -1.6, 3 + g * 7, 'rgba(255,210,120,.9)', .45 + g * .4); ell(-1.2, -1.6, .5, .5, '#ffe9a0', 0); c.restore();
    },
    /* 乌鬣筋弓：弓臂黑底白纹（虎纹），一道道缠着筋，握把裹一圈黑鬣 */
    b_y8_bow(s, t, d) {
      const h = 19, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke();
      for (const sg of [-1, 1]) for (const [x, y] of [[1.6, 15.4], [4.4, 11.6], [6, 7.6]]) lineC(x - 1.2, sg * y - .6 * sg, x + 1.2, sg * y + .6 * sg, s.c3, 1.2);
      fur(4.4, -3.6, 4.4, 3.6, 5, 2.8, s.c2, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.c2); lineC(2.8, 0, 5.2, .6, s.c4, 1);
      bowString(-1.5, h, d, 'rgba(232,220,192,.95)', '#f2ece0');
    },
    /* 乌鬣双牙：两颗弯弯的虎牙做刃，牙根一道黑纹，柄上缠一圈黑鬣 */
    b_y8_dagger(s, t, g, off) { c.beginPath(); c.moveTo(-2, -2.4); c.quadraticCurveTo(-3.2, -12, 2.6, -18.5); c.quadraticCurveTo(2.8, -9, 2, -2.4); c.closePath(); fs(s.c1, 1); c.beginPath(); c.moveTo(.6, -3); c.quadraticCurveTo(1.6, -10, 2.4, -17); c.strokeStyle = s.c3; c.lineWidth = 1; c.stroke(); lineC(-2.2, -6, 1.8, -5.2, s.c2, 1.2); lineC(-2.4, -9, 1.8, -8.2, s.c2, 1); fur(-2.8, -2.2, 2.8, -2.2, 4, 2.4, s.c2, 0, -1, .8); limb([0, -1, 0, 3], 1.8, s.c2); lineC(-1, .8, 1, 1.4, s.c3, .8) },
    /* 乌鬣爪刃：直刃，刃背三只倒钩的虎爪，刃面一道道黑纹，护手一圈黑鬣；配一面玄虎皮的圆盾 */
    b_y8_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.4, -3); c.lineTo(-2.4, -27); c.lineTo(0, -31); c.lineTo(2.4, -27); c.lineTo(2.4, -3); c.closePath() };
      for (const y of [-12, -18, -24]) { c.beginPath(); c.moveTo(-2.2, y + 2); c.quadraticCurveTo(-6, y, -5, y - 3.4); c.quadraticCurveTo(-4.4, y - .4, -2.2, y - 1.2); c.closePath(); fs(s.c3, .9) }
      bl(); fs(s.c1, 1.1); c.save(); bl(); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, -32, 3, 30); c.restore(); stripes(0, -4, 0, -27, 4, s.c2); bl(); fs(null, 1.1); sheen(bl, -3, -31, t, '255,255,255', 2.6);
      fur(-5.4, -2.6, 5.4, -2.6, 6, 3, s.c2, 0, -1, .9); poly([-5, -3.8, 5, -3.8, 4.2, -1.2, -4.2, -1.2], s.c4, 1); limb([0, -1, 0, 4.6], 2, s.c2); ell(0, 5.8, 1.9, 1.9, s.c4, 1);
    },
    /* 乌鬣首槌：槌头是一只玄虎的头——黑底白纹、圆耳、金眼、龇着牙；配玄虎皮圆盾 */
    b_y8_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#4a3a2a'); lineC(-1.6, -16, 1.6, -15.2, s.c4, 1.3); lineC(-1.6, -12.6, 1.6, -11.8, s.c4, 1.3);
      c.save(); c.translate(0, -25); for (const x of [-4.4, 1.6]) { ell(x, -5.2, 2.2, 2, s.c1, 1); ell(x, -5, 1, .9, '#c88a8a', 0) }
      c.beginPath(); c.moveTo(-6.4, 3); c.quadraticCurveTo(-7.4, -4, -2, -5.4); c.quadraticCurveTo(4, -5.6, 7, -1.6); c.lineTo(9.4, -.6); c.lineTo(9.4, 1.6); c.lineTo(4, 4.6); c.quadraticCurveTo(-2, 6.4, -6.4, 3); c.closePath(); fs(s.c1, 1.2);
      c.strokeStyle = s.c3; c.lineWidth = 1; for (const [x0, y0, x1, y1] of [[-5, -2.4, -2.6, -1], [-5.4, .6, -2.4, 1.2], [-1, -4.6, .2, -2.4], [2, -4.4, 2.6, -2.4]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
      poly([3, -2.8, 5.6, -1.8, 3.2, -1], '#f2c452', .6); ell(4.2, -1.9, .4, .5, INK, 0); glow(4.2, -1.9, 3 + g * 5, 'rgba(255,210,90,.9)', .4 + g * .5); for (const [x, y, dy] of [[7, 1.6, 2], [8.4, 1.2, 1.6], [6.2, 3.8, -1.6]]) poly([x - .7, y, x, y + dy, x + .7, y], '#fff8e8', .6); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
    /* 北冥鲲鳍杖：深蓝长杖，杖头一片张开的大鳍、一根根鳍骨透着幽蓝的光，杖身缠一串白珠 */
    l3_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); for (let i = 0; i < 7; i++) { const y = 10 - i * 4; ell(Math.sin(i * 1.3) * 1.4, y, 1, 1, s.c4, .5) }
      const w = Math.sin(t * 2) * .06; c.save(); c.translate(0, -20); c.rotate(w); c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 6; i++) { const a = -PI / 2 - 1 + i * .34, l = 11 - Math.abs(i - 3) * .8; c.quadraticCurveTo(Math.cos(a - .17) * l * .9, Math.sin(a - .17) * l * .9, Math.cos(a) * l, Math.sin(a) * l) } c.closePath(); fs('rgba(30,70,120,.85)', 1.1); glow(0, -7, 10 + g * 8, 'rgba(120,210,255,.9)', .35 + g * .5);
      for (let i = 0; i <= 6; i++) { const a = -PI / 2 - 1 + i * .34, l = 11 - Math.abs(i - 3) * .8; lineC(0, 0, Math.cos(a) * l, Math.sin(a) * l, s.c3, .9) } c.restore(); ell(0, -20, 1.8, 1.8, s.c4, .8);
    },
    /* 归墟长弓：一根鲲的肋骨弯成的长弓，骨面泛青白光，两头弓梢雕成鱼尾，弦是一缕拧紧的海水 */
    l3_bow(s, t, d) {
      const h = 23, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.8; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = 'rgba(160,220,230,.6)'; c.lineWidth = .9; c.stroke();
      for (const sg of [-1, 1]) poly([-1.5, sg * (h - .5), -4.6, sg * (h + 3.6), -1.2, sg * (h + 2), 1.6, sg * (h + 3.8)], s.c2, .9);
      limb([4, -3, 4, 3], 2.8, '#1a2a3a'); bgem(4.4, 0, 1.1);
      c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(90,184,240,.45)'; c.lineWidth = 2.6; c.stroke(); bowString(-1.5, h, d, '#bfe8ff', s.c3);
    },
    /* 鲲齿双匕：两枚磨利的鲲牙做的刃、刃口微微发蓝，柄缠黑鲨皮，柄尾拴一颗小白贝 */
    l3_dagger(s, t, g, off) { const bl = () => { c.beginPath(); c.moveTo(-2, -2.4); c.quadraticCurveTo(-2.6, -10, .4, -18); c.quadraticCurveTo(2.6, -10, 2, -2.4); c.closePath() }; bl(); fs(s.c1, 1); c.save(); bl(); c.clip(); lineC(1.6, -3, .8, -17, s.c3, 1.4); c.restore(); bl(); fs(null, 1); sheen(bl, -2.4, -18, t + (off ? .8 : 0), '190,235,255', 2.4); poly([-3.2, -3, 3.2, -3, 2.6, -1.4, -2.6, -1.4], '#c8b080', .8); limb([0, -1, 0, 3], 1.9, s.c2); for (const y of [0, 1.6]) ell(0, y, .4, .4, '#4a4a50', 0); c.beginPath(); c.moveTo(0, 3.8); c.quadraticCurveTo(-2, 5, -1.4, 6.6); c.quadraticCurveTo(0, 7.4, 1.4, 6.6); c.quadraticCurveTo(2, 5, 0, 3.8); c.closePath(); fs(s.c4, .7) },
    /* 分潮之刃：又宽又长的直刀，刀身像被海水一分为二——一半青黑一半银白，护手铸成两道往两边卷开的浪；配一面浪纹圆盾 */
    l3_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.8, -3.4); c.lineTo(-2.8, -30); c.lineTo(3.6, -34); c.lineTo(3.2, -3.4); c.closePath() };
      bl(); c.fillStyle = s.c2; c.fill(); c.save(); bl(); c.clip(); c.beginPath(); c.moveTo(-4, -3); c.lineTo(.2, -3); for (let y = -6; y > -36; y -= 4) c.quadraticCurveTo(1.4, y + 2, .2, y); c.lineTo(-4, -36); c.closePath(); c.fillStyle = s.c1; c.fill(); c.restore(); bl(); fs(null, 1.2); sheen(bl, -3, -34, t, '200,240,255', 3);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1, -2.6); c.quadraticCurveTo(sg * 5, -2, sg * 6.6, -5); c.quadraticCurveTo(sg * 7, -7.6, sg * 4.8, -7); c.quadraticCurveTo(sg * 6, -5.2, sg * 4.4, -4.4); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = 1.8; c.stroke() }
      limb([0, -1.4, 0, 4.6], 2.1, '#1a2a3a'); ell(0, 5.8, 1.9, 1.9, s.c4, 1); bgem(0, -2.4, .9);
    },
    /* 镇海潮槌：青铜槌头铸成一只盘起来的海螺，螺口朝外、螺纹里嵌蓝海玉；槌柄缠一圈粗麻绳 */
    l3_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.2, '#5a4a32'); c.strokeStyle = '#c8b080'; c.lineWidth = 1; for (let y = -16; y < -4; y += 1.6) { c.beginPath(); c.moveTo(-1.6, y); c.lineTo(1.6, y + 1); c.stroke() }
      c.save(); c.translate(0, -26); c.rotate(.3); c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(-7, -4, -1, -6); c.quadraticCurveTo(5, -6.6, 8.4, -1); c.quadraticCurveTo(9.6, 3.4, 6.6, 5); c.quadraticCurveTo(2, 6.4, -6, 3); c.closePath(); fs(s.c1, 1.3);
      swirlP(-1.6, -.6, 4.6, s.c2, 1.2, 0); for (const [x, y] of [[-3.8, -2.4], [.6, -3.6], [1.6, 1.4]]) bgem(x, y, .8); poly([5, -4.6, 9.8, -2.8, 9.4, 3.4, 6, 3.8], '#f0d8b0', 1); ell(7.6, -.2, 1.4, 2.6, '#5a3a2a', 0); glow(7.6, 0, 6 + g * 6, 'rgba(90,200,230,.8)', .25 + g * .4);
      for (const a of [-2.4, -1.6, -.8]) poly([Math.cos(a) * 6 - 1, Math.sin(a) * 6 - .6, Math.cos(a) * 8 - 1, Math.sin(a) * 8 - .6, Math.cos(a + .2) * 6 - 1, Math.sin(a + .2) * 6 - .6], s.c1, .7); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
  });
  /* 盾：乌鬣两把配玄虎皮圆盾，分潮之刃配浪纹圆盾 */
  const tigerShield = (s, t) => { ell(0, 0, 8.6, 9.6, '#2a2622', 1.3); for (const [a, l] of [[-.6, 6], [.4, 6.6], [1.4, 5], [2.6, 6.4], [3.6, 5.6], [4.8, 6]]) { const x = Math.cos(a) * 7.6, y = Math.sin(a) * 8.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x * .6 + 1, y * .6, x * (1 - l / 9), y * (1 - l / 9)); c.strokeStyle = '#f2ece0'; c.lineWidth = 1.4; c.stroke() } c.beginPath(); c.ellipse(0, 0, 7.4, 8.4, 0, 0, TAU); c.strokeStyle = s.c4 || '#c8a050'; c.lineWidth = 1.1; c.stroke(); ell(0, 0, 2.2, 2.4, s.c4 || '#c8a050', .8) };
  USHD.b_y8_sword = tigerShield; USHD.b_y8_mace = tigerShield;
  USHD.l3_sword = (s, t) => { ell(0, 0, 8.8, 9.8, '#1e3a4a', 1.3); for (const r of [6.4, 4]) { c.beginPath(); c.ellipse(0, 0, r, r * 1.1, 0, 0, TAU); c.strokeStyle = '#d8e4ec'; c.lineWidth = .9; c.stroke() } for (let i = 0; i < 4; i++) { const y = -6 + i * 4; c.beginPath(); c.moveTo(-5, y); c.quadraticCurveTo(-2.5, y - 2, 0, y); c.quadraticCurveTo(2.5, y + 2, 5, y); c.strokeStyle = 'rgba(191,232,255,.6)'; c.lineWidth = .8; c.stroke() } c.beginPath(); c.ellipse(0, 0, 7.6, 8.6, 0, 0, TAU); c.strokeStyle = '#c8b060'; c.lineWidth = 1.2; c.stroke(); bgem(0, 0, 1.4) };


  /* ================= 涿鹿之野精英、北极天柜（帮手「卯」第三轮，2026-12-15） =================
     涿鹿之野：洪彘（合窳：人面彘身、黄身赤尾）的五把兵器整件单独画，配野猪皮圆盾；戍魁、洪彘、啼虎三件饰品只有图标（33_icon.js）。
     北极天柜（满级最好的蓝装）：一号巴蛇（白皮朱斑、食象——象皮、象骨）、二号龙螭（墨紫、暗铜、骨白角、暗红缝）、三号九凤（深蓝、金、火红、人面鸟）。
     比别的蓝装多一道细金线、多一处会动的东西；还是没有紫晶、没有大披风，比紫装低一档。 */
  const ZH = { tusk: '#f2e6c8', gold: '#d9a514', tail: '#b3392b', goldD: '#7a5a18', muz: '#e9c3a4' };
  const TG = { snow: '#ece6da', snowD: '#bdb4a2', spot: '#c8322a', ivory: '#f2ead6', ochre: '#9a5a2a', chi: '#3e2a4e', chiD: '#24182e', cop: '#7a5a3a', copD: '#4e3624', bone: '#ece4d0', blood: '#8a2420', moon: '#eef0f4', blue: '#1e3a7a', blueD: '#122656', gold: '#f2c452', fire: '#e8502a' };
  Object.assign(WEAR_U, {
    b_z9_staff: { u: 'b_z9_staff', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] }, b_z9_bow: { u: 'b_z9_bow', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] }, b_z9_dagger: { u: 'b_z9_dagger', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] },
    b_z9_sword: { u: 'b_z9_sword', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] }, b_z9_mace: { u: 'b_z9_mace', pal: [ZH.tusk, ZH.gold, ZH.tail, ZH.goldD] },
    tg1_chest: { dk: 'tg1_chest', pal: [TG.snow, TG.snowD, TG.spot, '#dfe8e4'] }, tg1_chest2: { dk: 'tg1_chest2', pal: ['#b8b2a8', '#8a847a', TG.spot, TG.ivory] }, tg1_chest3: { dk: 'tg1_chest3', pal: ['#e4e8ec', '#a8b0b8', TG.spot, TG.spot] },
    tg1_feet: { dk: 'tg1_feet', pal: [TG.snow, TG.snowD, TG.spot, '#dfe8e4'] }, tg1_feet2: { dk: 'tg1_feet2', pal: [TG.ochre, '#6a3a1a', TG.ivory, TG.spot] }, tg1_feet3: { dk: 'tg1_feet3', pal: ['#e4e8ec', '#a8b0b8', TG.spot, '#dfe8e4'] },
    tg2_legs: { dk: 'tg2_legs', pal: [TG.chi, TG.chiD, TG.gold, TG.spot] }, tg2_legs2: { dk: 'tg2_legs2', pal: ['#3a2a22', '#221812', TG.blood, '#5a4a40'] }, tg2_legs3: { dk: 'tg2_legs3', pal: [TG.cop, TG.copD, TG.bone, TG.blood] },
    tg2_hands: { dk: 'tg2_hands', pal: [TG.moon, '#c4c8d0', TG.spot, TG.chi] }, tg2_hands2: { dk: 'tg2_hands2', pal: ['#2a2626', '#161414', TG.bone, '#3a3434'] }, tg2_hands3: { dk: 'tg2_hands3', pal: [TG.cop, TG.copD, TG.bone, TG.blood] },
    tg3_staff: { u: 'tg3_staff', pal: [TG.blue, TG.blueD, TG.gold, '#4a7ad8'] }, tg3_bow: { u: 'tg3_bow', pal: [TG.blue, TG.blueD, TG.gold, '#f4f4f0'] }, tg3_dagger: { u: 'tg3_dagger', pal: [TG.blue, '#1a2440', TG.gold, '#4a7ad8'] },
    tg3_sword: { u: 'tg3_sword', pal: ['#18264e', TG.blueD, TG.gold, '#4a7ad8'] }, tg3_mace: { u: 'tg3_mace', pal: ['#5a2a20', TG.blueD, TG.gold, TG.fire] },
    tg3_head: { u: 'tg3_head', pal: [TG.blue, TG.blueD, TG.gold, '#4a7ad8'] }, tg3_head2: { u: 'tg3_head2', pal: ['#1e2a44', '#121a2c', TG.gold, '#3a5a9a'] }, tg3_head3: { u: 'tg3_head3', pal: ['#24407a', '#162a56', TG.gold, TG.fire] },
  });
  Object.assign(UHM, { tg3_head: ['band', 2.3], tg3_head2: ['helm', 2.05], tg3_head3: ['helm', 2.2] });

  /* —— 北极天柜 · 巴蛇 —— */
  const spotR = (x, y, r, far) => { ell(x, y, r, r, far ? '#8a2a22' : TG.spot, .5); if (!far) ell(x - r * .3, y - r * .3, r * .32, r * .32, '#f08a7a', 0) };      // 一枚朱红圆斑
  const tuskSeg = (x, y, ang, l, col) => { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, -1.3); c.quadraticCurveTo(l * .6, -1.6, l, l * .18); c.quadraticCurveTo(l * .55, .2, 0, 1.3); c.closePath(); fs(col || TG.ivory, .9); lineC(l * .22, -1, l * .22, 1, 'rgba(0,0,0,.25)', .6); c.restore() };      // 一截磨亮的象牙
  DECO.tg1_chest = {
    chest(s, K, wy, ph) { if (ph) { const { sw, shY } = K; poly([-sw * .42, shY + 1.6, -sw * .3, shY - 1.2, sw * .26, shY - 1, sw * .36, shY + 1.4], s.c1, .9); lineC(-sw * .3, shY - 1.1, sw * .26, shY - .9, s.c3, .7); return }
      for (let i = 0; i < 5; i++) spotR(X(.1 + (i % 2 ? .1 : -.06)), Y(.1 + i * .19), 1.35 - i * .08);
      for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(X(-.9 + i * .3), Y(.95), 1.1, .1, PI - .1); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = .7; c.stroke() } },
    skirt(ch, K, hem, sway, fl, hemY) { const { hw } = K; for (const [u, r] of [[-.9, 1.2], [-.1, 1.4], [.7, 1.1]]) spotR(u * hw + sway * .5, hemY - 4 + Math.abs(u) * 1.4, r) },
    arm(ch, K, A, far) { if (far) return; const q = along(A, .82), d = dirA(A); for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(q[0] + d.nx * i * 1.3, q[1] + d.ny * i * 1.3, 1.3, d.a - PI / 2, d.a + PI / 2); c.strokeStyle = 'rgba(225,240,240,.9)'; c.lineWidth = 1; c.stroke() } },
  };      // 巴蛇蜕袍：白皮长袍，一溜朱红圆斑从领口排到下摆，袖口翻一圈半透明的鳞，领子立起来像蛇颈
  DECO.tg1_chest2 = {
    chest(s, K, wy, ph) { if (ph) return; for (const [a, b] of [[[-.7, .18], [.75, .86]], [[.75, .18], [-.7, .86]]]) { lineC(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), INK, 2.6); lineC(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), s.c3, 1.3) } const x = X(.02), y = Y(.52); ell(x, y, 1.3, 1.1, s.c3, .7); for (const dx of [-.9, .9]) poly([x + dx - .5, y + 1, x + dx, y + 3.6, x + dx + .5, y + 1], '#fff8e8', .5) },
    paul(ch, K, px, py) { tuskSeg(px - 1.2, py + 1, 2.6, 7 * K.lim, ch.c4) },
    back(ch, K) { const { sw, shY, lim } = K; tuskSeg(-sw * .9, shY + 1.6, 3.6, 6 * lim, dk(ch.c4, .85)) },
  };      // 食象皮甲：灰白象皮，肩头嵌一截象牙（往后、往下伸，不挡脸），胸口朱红蛇皮绳交叉捆紧、绳头坠两枚蛇牙
  DECO.tg1_chest3 = {
    chest(s, K, wy, ph) { if (ph) return; for (let i = 0; i < 4; i++) { const v = .12 + i * .24; c.beginPath(); c.moveTo(X(-1.1), Y(v + .14)); c.quadraticCurveTo(X(0), Y(v - .1), X(1.1), Y(v + .02)); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 1.8; c.stroke(); c.beginPath(); c.moveTo(X(-1.1), Y(v + .2)); c.quadraticCurveTo(X(0), Y(v - .04), X(1.1), Y(v + .08)); c.strokeStyle = s.c3; c.lineWidth = .6; c.stroke() }
      const x = X(.12), y = Y(.46); ell(x, y, 1.8, 1.5, TG.spot, .8); ell(x, y, .45, 1.1, INK, 0); ell(x - .6, y - .5, .4, .3, '#ffb0a0', 0) },
  };      // 盘鳞胸甲：一圈圈白钢甲片绕着身子盘上去，片缘描朱红，正心一枚蛇眼似的红玛瑙
  DECO.tg1_feet = { boot(ft, K, P, far) { const L = K.lim, fx = P[4], fy = P[5]; lineC(fx - 2.6 * L, fy + .2, fx + 5.8 * L, fy + .2, '#dfe8e4', 1.6); if (far) return; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(fx - 1.6 * L + i * 2 * L, fy + .4, .9, 0, PI); c.strokeStyle = 'rgba(120,140,140,.7)'; c.lineWidth = .6; c.stroke() } swirlP(fx + 1.8 * L, fy - 2.2, 1.6 * L, TG.spot, .8, 0); ell(fx + 3 * L, fy - 2.9, .5, .4, TG.spot, 0) } };      // 伏听软履：软底白布鞋，鞋面绣一条盘起来的小红蛇，鞋底一层细鳞
  DECO.tg1_feet2 = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) { const k = .3 + i * .17, x = lerp(kx, fx, k) - 2.4 * L, y = lerp(ky, fy, k); c.beginPath(); c.ellipse(x, y, .9 * L, 1.1 * L, 0, 0, TAU); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = far ? '#b8ae98' : ft.c3; c.lineWidth = .9; c.stroke() } c.beginPath(); c.moveTo(fx + 3 * L, fy - 2.6); c.quadraticCurveTo(fx + 7 * L, fy - 2.4, fx + 6.4 * L, fy - .2); c.lineTo(fx + 3.4 * L, fy - .4); c.closePath(); fs(far ? '#b8ae98' : ft.c3, .8) } };      // 象骨皮靴：赭色长靴，靴筒外侧一排象骨小环，靴尖包一块弯弯的白骨
  DECO.tg1_feet3 = { boot(ft, K, P, far) { const L = K.lim, kx = P[2], ky = P[3], fx = P[4], fy = P[5]; for (let i = 0; i < 3; i++) { const k = .18 + i * .2, x = lerp(kx, fx, k), y = lerp(ky, fy, k); lineC(x - 2.8 * L, y + 1.2, x + 2.8 * L, y - 1, INK, 2.2); lineC(x - 2.8 * L, y + 1.2, x + 2.8 * L, y - 1, far ? dk(ft.c1, .8) : ft.c1, 1.1); lineC(x - 2.8 * L, y + 1.8, x + 2.8 * L, y - .4, ft.c3, .5) } if (!far) { c.beginPath(); c.moveTo(fx - 2.4 * L, fy - 1.6); c.quadraticCurveTo(fx - 5.4 * L, fy - 1.4, fx - 6.4 * L, fy - 4); c.quadraticCurveTo(fx - 4.2 * L, fy - 2.6, fx - 2.4 * L, fy - .4); c.closePath(); fs(TG.spot, .8) } } };      // 绞鳞战靴：白钢战靴，靴筒一圈圈螺旋鳞甲往上绕，鞋跟一只朱红的蛇尾尖
  /* —— 北极天柜 · 龙螭 —— */
  const chiLine = (pts, col, gold) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i + 3 < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = gold; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = col; c.lineWidth = 1.1; c.stroke() };      // 一条金线勾边的螭身
  DECO.tg2_legs = {
    leg(lg, K, P, far) { if (far) return; const [hx, hy, kx, ky, fx, fy] = P, o = -2.2; chiLine([hx + o, hy + 2, kx + o - 2, lerp(hy, ky, .5), kx + o, ky, kx + o + 2, lerp(ky, fy, .5), fx + o, fy - 2.4], '#6a4a86', lg.c3); ell(hx + o, hy + 2, 1.4, 1.1, lg.c3, .7); ell(hx + o + .4, hy + 1.8, .3, .3, INK, 0); c.beginPath(); c.arc(fx + o + 1.2, fy - 2.6, 1.3, PI, TAU * 1.2); c.strokeStyle = lg.c3; c.lineWidth = 1; c.stroke() },
    pan(lg, K, px, py) { chiLine([px(.15, .08), py(.08), px(.05, .3), py(.3), px(.2, .5), py(.5), px(.35, .7), py(.7), px(.2, .9), py(.9)], '#6a4a86', lg.c3); ell(px(.15, .08), py(.08), 1.4, 1.1, lg.c3, .7); c.beginPath(); c.arc(px(.24, .9), py(.9), 1.3, PI, TAU * 1.2); c.strokeStyle = lg.c3; c.lineWidth = 1; c.stroke() },
  };      // 螭纹长裤：墨紫长裤，腿外侧一条金线勾边的无角螭往下爬，尾巴在脚踝卷一个圈
  DECO.tg2_legs2 = { leg(lg, K, P, far) { const [hx, hy, kx, ky, fx, fy] = P, L = K.lim; for (let i = 0; i < 6; i++) { const k = .1 + i * .15, x = k < .5 ? lerp(hx, kx, k * 2) : lerp(kx, fx, k * 2 - 1), y = k < .5 ? lerp(hy, ky, k * 2) : lerp(ky, fy, k * 2 - 1); poly([x - 2.4 * L, y - .6, x - 4.2 * L, y - 2.2 + Math.sin(K.t * 3 + i) * .4, x - 2 * L, y + .8], far ? dk(lg.c4, .7) : lg.c4, .6) } if (!far) lineC(kx - 1.8 * L, ky - 1.4, kx - 1.4 * L, ky + 1.6, lg.c3, 1.1) } };      // 翻鳞皮裤：黑褐硬皮裤，腿外侧缝满倒竖的尖鳞、一翻一翻，膝后一道暗红的缝
  DECO.tg2_legs3 = { leg(lg, K, P, far) { const [hx, hy, kx, ky, fx, fy] = P, L = K.lim, x = kx + .6, y = ky; lineC(lerp(kx, fx, .25) + .6, lerp(ky, fy, .25), lerp(kx, fx, .85) + .6, lerp(ky, fy, .85), far ? dk(lg.c4, .7) : lg.c4, .9);
      if (!far) for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * 1.2 * L, y - 1.4 * L); c.quadraticCurveTo(x + sg * 2.8 * L, y - 4 * L, x + sg * L - 1.6 * L, y - 4.6 * L); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = lg.c3; c.lineWidth = 1.3; c.stroke() }
      ell(x, y, 2.6 * L, 2.3 * L, far ? dk(lg.c1, .8) : lg.c1, .9); if (!far) { ell(x + .9 * L, y - .5 * L, .7 * L, .5 * L, TG.gold, .4); ell(x + 1.1 * L, y + 1 * L, 1.1 * L, .6 * L, INK, 0); poly([x + .4 * L, y + .6 * L, x + .7 * L, y + 1.3 * L, x + 1 * L, y + .6 * L], lg.c3, 0) } } };      // 蟠螭腿铠：暗铜腿甲，护膝是一只蜷着的螭首、两只骨白弯角，接缝里一线暗红
  DECO.tg2_hands = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); ell(hx + d.ux * r * .55, hy + d.uy * r * .55, r * .38, r * .34, far ? dk(s.c4, .7) : s.c4, 0); if (far) return; const m = along(A, .72); poly([m[0] - 1, m[1] - 1, m[0] + 1, m[1] - 1, m[0] + 1, m[1] + 1, m[0] - 1, m[1] + 1], TG.gold, .6); const q = along(A, .5); c.strokeStyle = s.c3; c.lineWidth = .8; c.beginPath(); c.moveTo(q[0] - d.nx * 1.6, q[1] - d.ny * 1.6); c.lineTo(q[0] + d.nx * 1.6, q[1] + d.ny * 1.6); c.moveTo(q[0] - d.nx + d.ux * 1.2, q[1] - d.ny + d.uy * 1.2); c.lineTo(q[0] + d.nx + d.ux * .4, q[1] + d.ny + d.uy * .4); c.stroke() } };      // 镇符手套：月白绸手套，朱砂画一道镇龙符，手背一枚金色小印，指尖染墨紫
  DECO.tg2_hands2 = { hand(s, K, A, far, r) { const hx = A[4], hy = A[5], d = dirA(A); for (const k of [-1.3, -.45, .45, 1.3]) clawP(hx + d.ux * r * .5 + d.nx * k * 1.15, hy + d.uy * r * .5 + d.ny * k * 1.15, d.a + k * .08, 3.2 * K.lim, far ? '#b8ae98' : s.c3, .7); if (far) return; for (let i = 0; i < 4; i++) { const q = along(A, .35 + i * .12); poly([q[0] - d.ux * .8, q[1] - d.uy * .8, q[0] - d.nx * 2.6 * K.lim, q[1] - d.ny * 2.6 * K.lim, q[0] + d.ux * .8, q[1] + d.uy * .8], '#1a1616', .5) } } };      // 螭爪护手：黑皮护手，四指套骨白的弯爪尖，手背一溜竖起的黑刺
  DECO.tg2_hands3 = { hand(s, K, A, far, r) { const d = dirA(A), L = K.lim; cuffBand(A, .3, 3 * L, far ? dk(s.c2, .9) : s.c2, 1.5); if (far) return; const q = along(A, .3); for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(q[0] + d.nx * i * 1.4, q[1] + d.ny * i * 1.4, .9, d.a, d.a + PI); c.strokeStyle = s.c3; c.lineWidth = .6; c.stroke() }
      const m = along(A, .66); ell(m[0], m[1], 2.2 * L, 1.9 * L, s.c1, .8, d.a); ell(m[0] + d.ux * .6, m[1] + d.uy * .6, 1.1 * L, .7 * L, INK, 0, d.a); for (const sg of [-1, 1]) { ell(m[0] - d.ux * .5 + d.nx * sg * .9, m[1] - d.uy * .5 + d.ny * sg * .9, .35, .35, TG.gold, 0); poly([m[0] + d.ux * .2 + d.nx * sg * .5, m[1] + d.uy * .2 + d.ny * sg * .5, m[0] + d.ux * 1.1 + d.nx * sg * .4, m[1] + d.uy * 1.1 + d.ny * sg * .4, m[0] + d.ux * .3 + d.nx * sg * .1, m[1] + d.uy * .3 + d.ny * sg * .1], s.c3, 0) } } };      // 龙吟铁手：暗铜铁手甲，手背一张张着嘴的螭脸，护腕一圈细鳞

  /* —— 北极天柜 · 九凤：三顶头盔整件画 —— */
  Object.assign(UHEAD, {
    /* 九首羽冠（布）：深蓝布冠，冠顶插九支小小的金喙羽、正中一支最高，两边垂下蓝金长尾羽到肩 */
    tg3_head(s, t, B, r) {
      for (const [dx, ph] of [[-.82, 0], [-.6, 1.3]]) feather(X(dx), Y(-.9), PI + .2 + Math.sin(t * 2 + ph) * .06, r * 1.5, 2.3, ph ? s.c4 : s.c1, s.c3);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c3, 1.6);
      const CR = 'M-.84 -.56L-.76 -1.36Q0 -1.5 .76 -1.36L.84 -.56Q0 -.76 -.84 -.56Z'; S(CR, s.c1, 1.2); inside(CR, () => { dark(-1, -1.5, .5, 1.2, .22); lite(.3, -1.5, .2, 1, .12) }); TI('M-.8 -1.34Q0 -1.48 .78 -1.34', s.c3, 1.1);
      for (let i = 0; i < 9; i++) { const u = -.64 + i * .16, h = i === 4 ? .62 : .26 + (1 - Math.abs(i - 4) / 4) * .16, a = u * .35 + Math.sin(t * 2.6 + i) * .03; feather(X(u), Y(-1.4 + Math.abs(u) * .04), a, r * h, 1.5, s.c1, s.c3) }
      bgem(X(.02), Y(-.98), 1.1);
    },
    /* 人面鸟盔（皮）：蓝黑硬皮盔，额前一张小小的金色人面，盔顶往后梳一排短羽，像鸟的冠 */
    tg3_head2(s, t, B, r) {
      for (let i = 0; i < 7; i++) feather(X(.28 - i * .18), Y(-1.22 + i * .02), -.25 - i * .17 + Math.sin(t * 2.4 + i) * .04, r * (.72 - i * .03), 2, i % 2 ? s.c4 : s.c1, s.c3);      /* 盔顶往后梳的一排羽冠，先画、根压在盔下 */
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .22); lite(.2, -1.4, .3, 1, .1); for (let j = 0; j < 2; j++) for (let i = -3; i < 3; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.16 + j * .24), KX * .15, .2, PI - .2); c.strokeStyle = 'rgba(120,150,220,.35)'; c.lineWidth = .7; c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c4, 1.4);
      const mx = X(.34), my = Y(-.86), k = r * .24; ell(mx, my, k, k * 1.12, s.c3, .9); ell(mx, my + k * .08, k * .74, k * .82, '#ffe08a', 0); for (const sg of [-1, 1]) { ell(mx + sg * k * .36, my - k * .12, k * .15, k * .1, INK, 0); lineC(mx + sg * k * .14, my - k * .4, mx + sg * k * .58, my - k * .3, '#8a5a1a', .7); ell(mx + sg * k * .5, my + k * .25, k * .12, k * .08, '#e8502a', 0) } lineC(mx - k * .22, my + k * .5, mx + k * .22, my + k * .5, '#8a5a1a', .7); poly([mx - k * .2, my - k * 1.05, mx, my - k * 1.5, mx + k * .2, my - k * 1.05], s.c3, .6);
      bgem(X(-.62), Y(-.2), 1);
    },
    /* 火迹凤翼盔（板）：深蓝钢盔，两侧伸出一对金边的凤翼护颊（往后张，不挡脸），盔顶一枚火红的羽缨，盔沿一圈烧焦似的暗红纹 */
    tg3_head3(s, t, B, r) {
      for (const [a, l, col] of [[-.62, .8, '#b8281e'], [-.34, .95, s.c4], [-.06, .72, '#ffb43a']]) feather(X(-.12), Y(-1.24), a + Math.sin(t * 3 + a) * .05, r * l, 2.4, col, '#ffd870');
      const WG = 'M-.42 -.3Q-.9 -.62 -1.62 -.9Q-1.4 -.6 -1.6 -.46Q-1.3 -.3 -1.5 -.1Q-1.1 -.04 -1.24 .2Q-.8 .2 -.44 .36Z'; S(WG, s.c1, 1.1); TI('M-1.62 -.9Q-1.4 -.6 -1.6 -.46Q-1.3 -.3 -1.5 -.1Q-1.1 -.04 -1.24 .2', s.c3, .9); for (const v of [-.5, -.26, -.02]) TI('M-.5 ' + (v + .12) + 'L-1.3 ' + v, 'rgba(0,0,0,.3)', .6);
      const HM = 'M-1.1 .76C-1.5 -1.66 1.44 -1.74 1.16 -.3Q.8 -.46 .3 -.42L-.3 -.38Q-.4 .1 -.34 .5L-.5 .8Z'; S(HM, s.c1, 1.3); inside(HM, () => { dark(-1.6, -1.8, .64, 2.8, .26); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.3; c.beginPath(); c.arc(X(.04), Y(-.4), KX * .8, PI * 1.24, PI * 1.56); c.stroke() });
      TI('M-.3 -.44Q.4 -.56 1.14 -.36', s.c3, 1.4); TI('M-.26 -.54Q-.1 -.62 .06 -.56Q.24 -.7 .42 -.6Q.58 -.66 .74 -.56Q.9 -.64 1.08 -.5', '#8a2418', 1.1); for (const [u, v] of [[-.02, -.68], [.36, -.74], [.7, -.68]]) dot(u, v, .55, 'rgba(60,20,16,.7)', 0);      /* 盔沿一道烧焦似的暗红波纹、几点焦痕 */
      ell(X(-.12), Y(-1.24), r * .13, r * .09, s.c3, .8);      /* 羽缨插在盔顶一只小金托里 */
      bgem(X(-.66), Y(-.2), 1.05);
    },
  });

  /* —— 兵器：洪彘五把、九凤五把 —— */
  Object.assign(UWP, {
    /* 洪彘骨杖：白骨杖身，杖头一只彘头骨（人脸似的平鼻、一对獠牙），颈下一圈黄鬃，垂一束赤尾毛 */
    b_z9_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); fur(-3.4, -18.2, 3.4, -18.2, 6, 3, s.c2, 0, 1, .9); tassel(2, -17.4, -.3, 7, t);
      c.save(); c.translate(0, -24); c.rotate(-.1); c.beginPath(); c.moveTo(-5, 2); c.quadraticCurveTo(-6, -5, 0, -5.4); c.quadraticCurveTo(5.4, -5.4, 7.6, -1.6); c.lineTo(8.6, .4); c.lineTo(7, 2.4); c.lineTo(-2, 3.6); c.closePath(); fs(s.c1, 1.2);
      ell(8, .8, 1.2, 1.4, '#d8c8a8', .8); ell(7.8, .4, .3, .3, INK, 0); ell(8.4, .9, .3, .3, INK, 0); ell(1.6, -1.8, 1.4, 1.2, INK, 0); glow(1.6, -1.8, 3 + g * 6, 'rgba(255,210,90,.9)', .4 + g * .4); ell(1.6, -1.8, .4, .4, '#ffe9a0', 0);
      c.beginPath(); c.moveTo(5, 2.2); c.quadraticCurveTo(5.6, 6, 2.6, 6.8); c.quadraticCurveTo(4.2, 5, 3.6, 2.4); c.closePath(); fs('#fff8e8', .8); c.restore();
    },
    /* 洪彘筋弓：黄褐弓臂缠着筋，两头弓梢是两枚獠牙，握把裹黄鬃，垂一束赤尾毛 */
    b_z9_bow(s, t, d) {
      const h = 19, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = s.c2; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c4; c.lineWidth = .7; c.stroke();
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(-1.5, sg * (h - 1)); c.quadraticCurveTo(-4.6, sg * (h + 1.6), -2.8, sg * (h + 4.6)); c.quadraticCurveTo(-2.6, sg * (h + 2), .4, sg * (h - .4)); c.closePath(); fs(s.c1, .8) }
      fur(4.4, -3.6, 4.4, 3.6, 5, 2.8, s.c2, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.c4); tassel(5.6, 2.8, -.2, 6, t); bowString(-1.5, h, d, 'rgba(232,220,192,.95)', '#f2ece0');
    },
    /* 洪彘双牙：两枚粗弯的彘牙做刃，牙根一圈黄鬃 */
    b_z9_dagger(s, t, g, off) { c.beginPath(); c.moveTo(-2.4, -2.4); c.quadraticCurveTo(-3.6, -11, 3.4, -17.5); c.quadraticCurveTo(1.2, -10, 2.4, -2.4); c.closePath(); fs(s.c1, 1.1); c.beginPath(); c.moveTo(1.2, -3); c.quadraticCurveTo(.6, -10, 3, -16.4); c.strokeStyle = 'rgba(160,130,80,.55)'; c.lineWidth = 1.2; c.stroke(); for (const y of [-5, -8]) lineC(-2.4, y, 1.8, y + .6, 'rgba(120,90,50,.45)', .7); fur(-3, -2.2, 3, -2.2, 4, 2.6, s.c2, 0, -1, .8); limb([0, -1, 0, 3], 1.8, s.c4); ell(0, 3.8, 1.2, 1.2, s.c3, .7) },
    /* 洪彘獠刃：又宽又厚的砍刀，刀背一溜黄鬃，护手是两枚往上弯的獠牙，柄尾垂赤尾毛；配野猪皮圆盾 */
    b_z9_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.6, -3); c.lineTo(-2.6, -24); c.quadraticCurveTo(-1, -30, 4.4, -30.4); c.lineTo(4, -3); c.closePath() };
      fur(-2.8, -25, -2.8, -8, 6, 2.4, s.c2, -1, 0, .8); bl(); fs('#d8d4c8', 1.2); c.save(); bl(); c.clip(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(1, -31, 4, 29); c.restore(); bl(); fs(null, 1.2); sheen(bl, -3, -30, t, '255,250,230', 2.8);
      for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1, -2.4); c.quadraticCurveTo(sg * 6, -2, sg * 6.4, -7.4); c.quadraticCurveTo(sg * 4.4, -4.4, sg * 1, -4.6); c.closePath(); fs(s.c1, .9) }
      poly([-3.6, -3.8, 3.6, -3.8, 3, -1.4, -3, -1.4], s.c4, 1); limb([0, -1, 0, 4.6], 2, s.c4); tassel(0, 4.8, 0, 5.4, t);
    },
    /* 洪彘首槌：槌头是一只洪彘的头——黄鬃、人脸似的平鼻、一枚獠牙、一只金眼；配野猪皮圆盾 */
    b_z9_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#5a3a1a'); lineC(-1.6, -16, 1.6, -15.2, s.c3, 1.3); tassel(1.4, -14.6, -.3, 5, t);
      c.save(); c.translate(0, -25); for (const x of [-4, 1]) poly([x - 1.6, -3.6, x, -8, x + 1.8, -3.8], s.c2, 1);
      c.beginPath(); c.moveTo(-6, 3); c.quadraticCurveTo(-7, -4.6, -1, -5); c.quadraticCurveTo(4.6, -5.2, 7, -1.4); c.lineTo(8.6, -.6); c.lineTo(8.6, 2.6); c.lineTo(4.4, 4.6); c.quadraticCurveTo(-2, 6, -6, 3); c.closePath(); fs(s.c2, 1.2); fur(-6.2, -2.4, -6.2, 3, 4, 2.4, s.c4, -1, 0, .8);
      ell(8.4, 1, 1.6, 1.8, ZH.muz, .9); ell(8.2, .4, .35, .4, INK, 0); ell(8.8, 1.4, .35, .4, INK, 0); ell(3.6, -1.8, .9, .7, '#fff8e8', .5); ell(3.8, -1.8, .4, .5, INK, 0); glow(3.8, -1.8, 2 + g * 4, 'rgba(255,220,120,.9)', .3 + g * .5); lineC(2.6, -3.2, 4.8, -2.8, INK, .8);
      c.beginPath(); c.moveTo(6.4, 3.4); c.quadraticCurveTo(7.4, 6.4, 5, 7.6); c.quadraticCurveTo(5.8, 5.6, 5.2, 3.8); c.closePath(); fs(s.c1, .8); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c4, .9);
    },
    /* 九凤衔日杖：深蓝长杖，杖头九只小小的人面鸟首围成一圈、一起衔着正中一轮金日，杖身缠两根蓝金长尾羽 */
    tg3_staff(s, t, g) {
      limb([0, 15, 0, -19], 2.1, s.c1); for (const [ph, col] of [[0, s.c4], [2.2, s.c3]]) { c.beginPath(); for (let i = 0; i <= 12; i++) { const y = 12 - i * 2.6, x = Math.sin(i * .9 + ph) * 1.8; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.strokeStyle = col; c.lineWidth = .9; c.stroke() }
      c.save(); c.translate(0, -25.5); glow(0, 0, 9 + g * 8, 'rgba(255,200,90,.9)', .4 + g * .4);
      for (let i = 0; i < 9; i++) { const a = -PI / 2 + i * TAU / 9 + Math.sin(t * 1.4) * .04; c.save(); c.translate(Math.cos(a) * 6.2, Math.sin(a) * 6.2); c.rotate(a - PI / 2); ell(0, .4, 1.45, 1.6, s.c1, .7); ell(0, .5, .85, .95, '#f2d4b0', 0); poly([-.45, -.9, 0, -2.4, .45, -.9], s.c3, .4); c.restore() }
      ell(0, 0, 3.2, 3.2, s.c3, 1); ell(0, 0, 2, 2, '#fff0b0', 0); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .4; lineC(Math.cos(a) * 3.5, Math.sin(a) * 3.5, Math.cos(a) * 4.3, Math.sin(a) * 4.3, s.c3, .8) } c.restore(); ell(0, -19, 1.8, 1.8, s.c3, .8);
    },
    /* 天柜长弓：弓臂是一对张开的深蓝翅膀、羽尖描金，弦是金色的凤羽筋，弓把缠白云纹的布 */
    tg3_bow(s, t, d) {
      const h = 21, k = h / 17.5, Q = (u, sg) => { const a = 1 - u; return [a * a * 4 + 2 * a * u * 8 * k + u * u * -1.5, sg * (2 * a * u * 8 * k + u * u * h)] };
      for (const sg of [-1, 1]) for (let i = 4; i >= 0; i--) { const [x, y] = Q(.18 + i * .17, sg); feather(x + .6, y, PI / 2 + sg * (.35 + i * .22) + Math.sin(t * 2.4 + i) * .04, 6.4 - i * .7, 2, i % 2 ? s.c2 : s.c1, s.c3) }
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = .7; c.stroke();
      limb([4, -3, 4, 3], 2.8, s.c4); for (const y of [-1.6, 1]) swirlP(4, y, 1, '#6a8ac8', .5, 0); bowString(-1.5, h, d, TG.gold, '#fff0b0');
    },
    /* 凤凰双翎：一对长翎样子的匕首，一把赤金（凤）一把青蓝（凰），柄尾各坠一枚小人面 */
    tg3_dagger(s, t, g, off) { const A = off ? '#3a7ad8' : '#e8a030', B2 = off ? '#bfe0ff' : '#ffe08a', bl = () => { c.beginPath(); c.moveTo(-1.8, -2.4); c.quadraticCurveTo(-2.8, -10, 0, -19); c.quadraticCurveTo(2.8, -10, 1.8, -2.4); c.closePath() };
      bl(); fs(A, 1); c.save(); bl(); c.clip(); lineC(0, -3, 0, -18, B2, .8); for (let i = 0; i < 5; i++) { const y = -5 - i * 2.8; lineC(0, y, -2.4, y - 1.6, 'rgba(0,0,0,.25)', .6); lineC(0, y, 2.4, y - 1.6, 'rgba(255,255,255,.35)', .6) } c.restore(); bl(); fs(null, 1); sheen(bl, -2.4, -19, t + (off ? .8 : 0), '255,240,200', 2.4);
      poly([-3, -3, 3, -3, 2.4, -1.4, -2.4, -1.4], TG.gold, .8); limb([0, -1, 0, 3], 1.9, s.c2); ell(0, 4.6, 1.3, 1.4, '#f2d4b0', .7); ell(-.4, 4.4, .2, .2, INK, 0); ell(.4, 4.4, .2, .2, INK, 0) },
    /* 北极天剑：剑身深蓝像夜空，嵌一溜七颗金星，护手两片小金羽；配九凤展翼的盾 */
    tg3_sword(s, t, g) {
      const bl = () => { c.beginPath(); c.moveTo(-2.6, -3); c.lineTo(-2.6, -28); c.lineTo(0, -32.5); c.lineTo(2.6, -28); c.lineTo(2.6, -3); c.closePath() };
      bl(); fs(s.c1, 1.2); c.save(); bl(); c.clip(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, -33, 3, 31); c.restore(); for (let i = 0; i < 7; i++) spark(Math.sin(i * 1.7) * .9, -6 - i * 3.4, i === 3 ? 1.3 : .95, TG.gold); bl(); fs(null, 1.2); sheen(bl, -3, -32, t, '200,220,255', 2.8);
      for (const sg of [-1, 1]) feather(sg * 3.4, -2.6, sg * 1.25, 4, 1.5, s.c4, s.c3); poly([-4.4, -3.6, 4.4, -3.6, 3.6, -1.2, -3.6, -1.2], s.c3, 1); limb([0, -1, 0, 4.6], 2, '#1a2440'); ell(0, 5.8, 1.9, 1.9, s.c3, 1);
    },
    /* 涅槃火槌：槌头是一枚裂开一道缝的火茧，缝里透金红的火；配一面蓝金羽边的圆盾 */
    tg3_mace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#3a2a40'); for (const y of [-16, -12.6]) lineC(-1.6, y, 1.6, y + .8, s.c3, 1.2);
      c.save(); c.translate(0, -26); glow(0, 0, 8 + g * 7, 'rgba(255,150,60,.9)', .35 + g * .4); c.beginPath(); c.ellipse(0, 0, 5.2, 7, 0, 0, TAU); fs(s.c1, 1.3); c.save(); c.beginPath(); c.ellipse(0, 0, 5.2, 7, 0, 0, TAU); c.clip(); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, -5 + i * 2.6, 6, 1.4, 0, 0, PI); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .8; c.stroke() } c.restore();
      const f = .5 + .5 * Math.sin(t * 4); c.beginPath(); c.moveTo(-.6, -6.6); c.lineTo(.8, -3); c.lineTo(-.6, -.4); c.lineTo(1, 2.6); c.lineTo(-.2, 6.6); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#ffb43a'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = '#fff0b0'; c.lineWidth = .6; c.stroke(); glow(.4, 0, 4 + f * 2, 'rgba(255,200,90,.9)', .5); flameT(.4, -6.6, 2.6 + f, '#ffb43a', '#fff0b0'); c.restore(); ell(0, 9.4, 1.8, 1.8, s.c3, .9);
    },
  });
  const boarShield = (s, t) => { ell(0, 0, 8.6, 9.6, ZH.goldD, 1.3); for (let i = 0; i < 22; i++) { const a = i * TAU / 22; lineC(Math.cos(a) * 7, Math.sin(a) * 7.9, Math.cos(a) * 8.4, Math.sin(a) * 9.4, ZH.gold, .9) } ell(0, 0, 6.4, 7.2, '#a07a24', .8); for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * 1.4, 1.6); c.quadraticCurveTo(sg * 5, 2, sg * 4.6, -3.2); c.quadraticCurveTo(sg * 3.6, .4, sg * 1.2, -.2); c.closePath(); fs(ZH.tusk, .9) } ell(0, 1, 2, 2.2, ZH.muz, .9); ell(-.6, 1, .35, .45, INK, 0); ell(.6, 1, .35, .45, INK, 0) };      // 野猪皮圆盾：一圈黄鬃，正中一只平鼻、两枚獠牙
  USHD.b_z9_sword = boarShield; USHD.b_z9_mace = boarShield;
  USHD.tg3_sword = (s, t) => { ell(0, 0, 8.8, 9.8, TG.blue, 1.3); for (const sg of [-1, 1]) for (let i = 0; i < 5; i++) feather(sg * 1.4, 1.4, sg * (.45 + i * .3), 6.4 - i * .5, 1.9, i % 2 ? '#2a54a8' : '#3a6ac8', TG.gold); ell(0, 0, 2.6, 3, TG.gold, 1); ell(-.9, -.5, .35, .3, INK, 0); ell(.9, -.5, .35, .3, INK, 0); lineC(-.6, 1.2, .6, 1.2, '#8a5a1a', .6); c.beginPath(); c.ellipse(0, 0, 8, 9, 0, 0, TAU); c.strokeStyle = TG.gold; c.lineWidth = 1; c.stroke(); bgem(0, -6.6, 1.1) };      // 九凤展翼盾：深蓝底，一对张开的翅膀，正中一张金色人面
  USHD.tg3_mace = (s, t) => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; feather(Math.cos(a) * 6.6, Math.sin(a) * 7.4, a + PI / 2, 3.6, 1.6, i % 2 ? '#2a54a8' : TG.gold, i % 2 ? TG.gold : null) } ell(0, 0, 7.2, 8.2, TG.blue, 1.3); ell(0, 0, 4.6, 5.2, '#2a4a8a', .8); flameT(0, 2.4, 4.2, '#ff8a3a', '#ffe08a'); bgem(0, -4.6, 1.1) };      // 蓝金羽边圆盾，正中一团火
  /* 单画一件兵器（样板、图鉴用）：竖着，握把在 (x,y) */
  function weaponOnly(ctx, x, y, id, cls, fac, k, ang) { const s = spec(id, cls, fac); if (!s || s.slot !== 'weapon') return; c = ctx; c.save(); c.translate(x, y); c.scale(k || 1, k || 1); c.rotate(ang || 0); weapon(s, 1.2, 0); c.restore() }
  FIG.wear = { ctx: x => { c = x }, back, quiver, arm, hand, leg, torso, head, front };
  return { look, spec, botEq, setEq, U: WEAR_U, hash, weaponOnly, mix };
})();
