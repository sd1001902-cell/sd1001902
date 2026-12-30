  const { fs, poly, ell, limb, glow, sh, hex, lerp, cl, sleeveCuff } = FIG.h, INK = '#17110d', TAU = Math.PI * 2, PI = Math.PI;
  let c = null, smallBattle = false;
  /* 省电战斗只略去小尺寸的次级反光和线脚。大轮廓、换装、披风与所有动作均沿用原画法。
     每次 FIG.draw 传入画质，避免影响同屏的菜单和图鉴。 */
  /* 沿用原来的左暗右亮，材质跟着每件行头本身，在原轮廓和图案之间补明暗。 */
  const FINE = typeof KH_DETAIL === 'undefined' || KH_DETAIL;
  const seamShade = 'rgba(24,15,21,.29)', foldLight = 'rgba(255,244,208,.22)', armorGlint = 'rgba(245,250,255,.47)';
  function curvedLight(x, y, rx, ry, metal) {
    if (smallBattle) return;
    c.beginPath();
    c.moveTo(x - rx * .96, y);
    c.bezierCurveTo(x - rx * .8, y + ry * 1.18, x + rx * .54, y + ry * 1.26, x + rx * .91, y + ry * .2);
    c.quadraticCurveTo(x - rx * .21, y + ry * .79, x - rx * .38, y - ry * .58);
    c.closePath(); fs(metal === null ? 'rgba(144,67,38,.28)' : seamShade, 0);
    if (metal === null) return;
    ell(x + rx * .27, y - ry * .42, rx * .37, ry * .16, metal ? armorGlint : foldLight, 0, .26);
  }
  /* 直接用关节点推算向光面，避免在每帧创建渐变、贴图或额外裁剪区。 */
  function sleeveLight(a, i, rad, metal) {
    if (smallBattle) return;
    const x = a[i], y = a[i + 1], dx = a[i + 2] - x, dy = a[i + 3] - y;
    const n = rad / (Math.sqrt(dx * dx + dy * dy) || 1), u = n * dy, v = -n * dx;
    c.beginPath(); c.moveTo(x - u, y - v);
    c.lineTo(x + dx - u, y + dy - v);
    c.lineTo(x + dx - u * .35, y + dy - v * .35);
    c.lineTo(x + dx * .74 - u * .62, y + dy * .74 - v * .62);
    c.lineTo(x + dx * .8, y + dy * .8);
    c.lineTo(x - u * .26, y - v * .26);
    c.closePath(); fs(seamShade, 0);
    c.beginPath();
    c.moveTo(x + u * .66, y + v * .66);
    c.lineTo(x + dx * .65 + u * .63, y + dy * .65 + v * .63);
    c.lineTo(x + dx * .45 + u * .29, y + dy * .45 + v * .29);
    c.lineTo(x + dx * .19 + u * .18, y + dy * .19 + v * .18);
    c.closePath(); fs(metal ? armorGlint : foldLight, 0);
  }
  /* 藏在腰带下面的裁片。y1 是下摆两角中较高的那个，故带尖的裙甲也不会画到外面。 */
  function panelLight(x0, x1, off, y0, y1, metal) {
    if (smallBattle) return;
    const h = y1 - y0, w = x1 - x0;
    if (h < 1.2 || w < 1.4) return;
    poly([x0, y0, x1, y0, x1 + off * .2, y0 + h * .2,
      x0 + w * .31 + off * .26, y0 + h * .26, x0 + w * .22 + off * .9, y0 + h * .9,
      x0 + off * .9, y0 + h * .9], seamShade, 0);
    poly([x0 + w * .76 + off * .26, y0 + h * .26, x0 + w * .85 + off * .72, y0 + h * .72,
      x0 + w * .48 + off * .84, y0 + h * .84], metal ? armorGlint : foldLight, 0);
  }

  /* 依照披风已有的飘动弧度，暗部压在内层，受光面沿外侧衣褶收窄。调用处已剪好轮廓。 */
  function capeLight(sw, shY, tx, ty, w) {
    const x = -sw * .72, y = shY + 1, mid = lerp(y, ty, .54);
    c.beginPath(); c.moveTo(x + 3, y);
    c.quadraticCurveTo(x - 1 - w * .46, mid, tx + 4, ty);
    c.lineTo(tx + 11, ty - 2); c.lineTo(0, y); c.closePath(); fs(seamShade, 0);
    c.beginPath(); c.moveTo(x - .2, y + 4);
    c.quadraticCurveTo(x - 3.2 - w * .7, mid, tx + 2.2, ty - 1.8);
    c.quadraticCurveTo(x - 5.4 - w * .7, mid, x - .2, y + 4); fs(foldLight, 0);
  }

  /* 手背下沿朝暗处收，金属护腕折面分明，皮护腕留一条顺弯的磨光面。 */
  function bracerLight(q, hx, hy, lim, mat) {
    if (smallBattle) return;
    const dx = hx - q[0], dy = hy - q[1], l = Math.sqrt(dx * dx + dy * dy);
    if (l < 1.75 * lim) return;
    const metal = mat === 'plate', k = (metal ? 2.58 : 2.06) * lim / l;
    const u = dy * k, v = -dx * k, x = q[0], y = q[1];
    poly([x + dx * .1 - u * .92, y + dy * .1 - v * .92, hx - u * .67, hy - v * .67,
      hx - u * .34, hy - v * .34, x + dx * .1 - u * .19, y + dy * .1 - v * .19], seamShade, 0);
    if (metal) {
      poly([x + dx * .19 + u * .72, y + dy * .19 + v * .72,
        x + dx * .74 + u * .48, y + dy * .74 + v * .48,
        x + dx * .43 + u * .08, y + dy * .43 + v * .08,
        x + dx * .19 + u * .21, y + dy * .19 + v * .21], armorGlint, 0);
    } else {
      c.beginPath(); c.moveTo(x + dx * .16 + u * .65, y + dy * .16 + v * .65);
      c.quadraticCurveTo(x + dx * .46 + u * .31, y + dy * .46 + v * .31,
        x + dx * .79 + u * .57, y + dy * .79 + v * .57);
      c.strokeStyle = foldLight; c.lineWidth = lim; c.stroke();
    }
  }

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
  const WOUT = { warrior: 'war', paladin: 'pal', hunter: 'hun', rogue: 'rog', priest: 'pri', mage: 'mag', warlock: 'mag' }, VIS = { weapon: 1, head: 1, chest: 1, hands: 1, legs: 1, feet: 1, shoulder: 1, back: 1 };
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
  // 新增可见部位与背包图标共用配色。色板只在解析单件外观时计算。
  const clothDyes=['#a4836b','#53746b','#895340','#72859c','#996c7b','#6c6795','#528e91','#b78166','#b79a52','#7ea095'];
  function trimPalette(it){
    if(it.look?.pal)return it.look.pal;
    const tier=it.tier||0,i=(tier+hash(it.id)%10)%10,hue=clothDyes[i];
    return [hue,mix(hue,'#21171a',.48),tier<7?'#d8c2a2':'#e4bd6f',clothDyes[(i+5)%10]];
  }
  // 同一把武器随主修换形。单件缓存与全身缓存都要区分形态，不能改写原始物品。
  function weaponView(id,actor){
    const it=typeof ITEM!=='undefined'&&ITEM[id];
    if(!it?.legend||typeof khLegendView!=='function')return null;
    return actor?.khForm&&actor.setCls===it.setCls?actor:khLegendView(it,actor)
  }
  function spec(id, cls, fac, actor) {
    const raw = typeof ITEM !== 'undefined' ? ITEM[id] : null; if (!raw || !VIS[raw.slot]) return null;
    if (raw.heroic || raw.ks) return spec(raw.baseId,cls,fac,actor);
    const it = raw.legend ? weaponView(id,actor)||raw : raw;
    const key = id + '|' + cls + '|' + fac + (it.khForm?'|'+it.khForm:''); if (SC[key]) return SC[key];
    const I = idiom(cls, fac), U = it.look || WEAR_U[id] || null, v = hash(id), slot = it.slot, IK = iconOf(it);
    /* 精致程度：白装 0；绿装 1–5（五档以上都是 5，靠配色和 alt 分开）；蓝装 6，紫装 7 */
    const e = U && U.e !== undefined ? U.e : it.q <= 0 ? 0 : it.q === 1 ? Math.min(5, 1 + IK.t) : it.q === 2 ? 6 : 7;
    const M = slot === 'weapon' ? null : IMAT[IMAT[it.at] ? it.at : MAT[I.O.body] || 'plate'][IK.pi], acc = palAt(I, e).c4;
    let p = slot === 'weapon' ? { c1: IBLADE[IK.bi][0], c2: IBLADE[IK.bi][1], c3: IK.Lv >= 4 || it.q >= 2 ? '#f2c452' : IK.Lv >= 2 ? '#8a96a4' : '#6a6258', c4: acc } : { c1: M[0], c2: M[2], c3: M[3], c4: acc };
    { const hr = it.q === 1 ? (IK.t >= 8 && IK.t < 10 ? 24 : IK.t >= 20 ? 36 * Math.floor((IK.t - 15) / 5) : 0) : 0; if (M && hr) { p.c1 = hueRot(p.c1, hr); p.c2 = hueRot(p.c2, hr) } }      /* 八、九档偏一点色相（戊）；二十档以后五档一轮、再转一点（卯） */      // 八档以上的绿装，图标跟五、六档是同一套配色（三套轮着用）；身上把色相偏一点，免得两档穿起来一个样
    if (U && U.pal) p = { c1: U.pal[0], c2: U.pal[1], c3: U.pal[2], c4: U.pal[3] || p.c4 };
    if(slot==='back'||slot==='shoulder'){
      const [c1,c2,c3,c4]=trimPalette(it);p={c1,c2,c3,c4}
    }
    const thk = (U && U.th && THEME[U.th] ? U.th : null) || (it.from && THEME[it.from] ? it.from : null) || Object.keys(TH_PRE).reduce((a, k) => a || (id.indexOf(k) === 0 ? TH_PRE[k] : null), null);
    const s = { id, slot, e, hi: e >= 5 ? 2 : e >= 3 ? 1 : 0, v, u: U && U.u || null, q: it.q, c1: p.c1, c2: p.c2, c3: p.c3, c4: p.c4, acc, E: I.E, fl: I.fl, fx: U && U.fx || null, mat: it.at || null, alt: IK.alt, th: thk ? THEME[thk] : null, thk };
    if(it.legend)s.legend=it.setCls;
    if(it.setTier){
      s.weave=it.setTier;
      // 盔饰保留职业原有面容。前两阶战士沿用角盔。
      if(slot==='head'&&FINE&&(s.fl!=='war'||s.weave===3))s.u=null
    }
    if (slot === 'weapon') { const wk = IWOOD[it.wt] ? it.wt : 'sword'; s.se = IK.old ? 0 : IK.sh + 1; s.wd = IK.old ? '#7a6248' : IWOOD[wk][IK.sh]; s.bi = IK.bi; s.rich = it.q >= 2 || IK.t > 4 }
    if (slot === 'weapon') { const wt = it.wt, own = typeof CLS !== 'undefined' && CLS[cls] && CLS[cls].wt === wt, k0 = I.O.wp === 'yue' ? 'gua' : I.O.wp; s.k = own || !WKIND[wt] ? k0 : WKIND[wt][I.E]; s.off = own || !WKIND[wt] ? I.O.off || null : (WOFF[wt] || [])[I.E] || null }
    else if (slot === 'head') { s.k = I.O.helm; headMeta(s) }
    else { const own = !it.at || MAT[I.O.body] === it.at; s.k = own ? I.O.body : BODY[it.at][I.E]; s.mat = it.at || MAT[I.O.body] }
    if(it.khForm){
      s.khForm=it.khForm;
      s.off=it.khForm==='warrior0'?'kite':it.khForm==='paladin0'?'sun':(it.khForm==='warrior2'||it.setCls==='rogue')?'dagger':null;
    }
    s.c1f = dk(s.c1, .8);
    if (slot === 'hands' || slot === 'feet') { s.ca = s.c1; s.caf = s.c1f }
    if (slot === 'legs') { s.pants = s.k === 'lamellar' ? '#2a2420' : s.k === 'plate' ? s.c2 : s.k === 'robe' || s.k === 'hanfu' ? dk(s.c1, .6) : s.u ? s.c1 : dk(s.c1, .86); s.pantsF = dk(s.pants, .8) }
    s.dk = U && U.dk || (it.q === 1 && IK.t >= 15 ? 'gz' : it.q === 1 && IK.t >= 10 ? 'gh' : null); s.gt = IK.t;      /* 装饰（卯）：蓝装按 id 叠一层自己的东西，十档以上的绿装叠一层按档次的（DECO） */
    if (U && U.x) Object.assign(s, typeof U.x === 'function' ? U.x(s) : U.x);      /* 团本紫装（卯）：单独设计自己定披风、披风色等 */
    if (FINE && slot!=='weapon') {
      // 每件行头的明暗只算一次；高档材料在外形上也保留各自的棱角。
      s.rim = e<=1 ? mix(p.c1,'#fcecca',.32) : p.c3;
      s.hlit = mix(p.c1,'#fff5dd',s.mat==='plate'?.5:.31);
      s.core = mix(p.c2,'#190e20',.37);
      s.tone = s.th ? s.th.b : s.gt>=15 ? '#e0462c' : s.gt>=10 ? '#b0eeff' : s.fl==='rog' ? '#f55b41' : s.fl==='pal' ? '#70caff' : s.E ? '#6ee2ba' : '#8cd3ff';
    }
    if (s.weave||slot==='shoulder'||slot==='back')s.tone=s.c4;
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
  /* 一身装备 → 一个长相。eq = { weapon, head, chest, hands, legs, feet, shoulder, back }（装备 id，缺的就是没穿） */
  function look(cls, race, fac, eq, actor) {
    // 角色和 NPC 可能穿同一套装备。分别缓存，避免头像、试穿和战斗互相串用。
    const sex=actor?.sex||actor?.gear?.sex;
    if(sex==='male'||sex==='female')race=khBodyRace(fac);
    eq = eq || {};
    const view=eq.weapon&&weaponView(eq.weapon,actor);
    const key = cls + '|' + race + '|' + fac + (sex?'|'+sex:'') + '|' + (eq.weapon || '') + '|' + (eq.head || '') + '|' + (eq.chest || '') + '|' + (eq.hands || '') + '|' + (eq.legs || '') + '|' + (eq.feet || '')+'|'+(eq.shoulder||'')+'|'+(eq.back||'')+(view?.khForm?'|'+view.khForm:''); if (LC[key]) return LC[key];
    const I = idiom(cls, fac), L0 = FIG.look(race, I.key, 0), g = {}; for (const s in VIS) g[s] = eq[s] ? spec(eq[s], cls, fac,view) : null;
    const ch = g.chest || PLAIN.chest, lg = g.legs || PLAIN.legs, hd = g.head, wp = g.weapon, body = ch.k, n = [g.head, g.chest, g.legs, g.hands, g.feet, g.weapon].reduce((a, s) => a + (s ? s.e : 0), 0) / 6;
    const G = { wp, head: hd, shoulder: g.shoulder, back: g.back, chest: ch, legs: lg, feet: g.feet, hands: g.hands, body, wpK: wp ? wp.k : null, offK: wp ? wp.off : null, wpHi: wp ? wp.hi : 0, fx: wp && wp.fx || null,
      hi: n >= 5.2 ? 2 : n >= 3 ? 1 : 0, hairO: { helm: hd ? hd.cover : '' }, bun: !hd || hd.cover === 'guan' || hd.k === 'circlet', maskCol: ch.c2,
      /* 披风：0 没有，1 短的旧的，2 齐膝，3 及地带金边 */
      cape: g.back ? (g.back.e<2?1:g.back.e<4?2:3) : ch.weave ? 0 : ch.cape !== undefined ? ch.cape : CAPE_E[I.key] === undefined || !g.chest ? 0 : ch.e < CAPE_E[I.key] ? 0 : ch.e <= 1 ? 1 : ch.e <= 3 ? 2 : 3, capeCol: g.back ? g.back.c1 : ch.acc || ch.c4,
      sleeve: body === 'lamellar' ? ch.c2 : body === 'plate' && ch.e <= 1 ? ch.c2 : ch.c1 };
    // 小尺寸战斗用同色剪影。保留头冠、独立肩章、披风和手持轮廓，
    // 不再为几像素的手套、袖口、护腿逐帧绘制副本首领的鳞片和火星。
    for(const slot of ['chest','hands','legs','feet']){
      const piece=G[slot];
      if(FINE&&piece?.weave&&piece.u){
        if(!G.compact)G.compact={...G};
        G.compact[slot]={...piece,u:null}
      }
    }
    const L = { B: L0.B, O: I.O, race, cls: I.key, tier: G.hi, G, seed: (key.length * 7 + key.charCodeAt(0)) % 9 };
    if(sex)L.sex=sex;
    if(cls==='warlock')L.wl=1;
    return LC[key] = L;
  }
  /* 电脑队友的一身：按等级配，名字不同、等级不同，穿的就不同；八级以上带一两件蓝装 */
  function botEq(cls, lv, name, hint) {
    if (typeof ITEM === 'undefined' || typeof CLS === 'undefined' || !CLS[cls]) return {};
    const C = CLS[cls], h = hash(cls + '|' + (name || '') + '|' + lv), eq = {}, top = cl(Math.floor(((lv || 1) - 1) / 2) + (hint > 1 ? 1 : 0), 0, 9);
    const green = (slot, t) => { for (; t >= 0; t--) { const id = slot === 'weapon' ? 'g_' + C.wt + '_' + t : 'g_' + C.at + '_' + slot + '_' + t; if (ITEM[id]) return id } return null };
    ['weapon', 'head', 'chest', 'hands', 'legs', 'feet'].forEach((s, i) => { const drop = (h >> (i * 3)) % 3 === 0 ? 1 : 0; eq[s] = green(s, Math.max(0, top - drop)) || (s === 'weapon' ? 'w_' + C.wt : s === 'head' || s === 'hands' ? null : 'w_' + C.at + '_' + s) });
    if(lv>=5){
      const n=cl(Math.floor((lv-1)/2),0,19);
      eq.shoulder=greenFor(cls,'shoulder',n);
      if(lv>=8)eq.back=greenFor(cls,'back',n)
    }
    if ((lv || 1) < 3) { eq.head = (h & 1) ? eq.head : null; eq.hands = null }
    if ((lv || 1) >= 8 || hint > 1) { const blues = Object.keys(ITEM).filter(id => { const it = ITEM[id]; return it.q === 2 && !it.ks && VIS[it.slot] && !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt) && it.il <= (lv || 1) + 4 && it.il >= (lv || 1) - 2 }).sort(); const n = blues.length ? ((lv || 1) >= 10 || hint > 1 ? 2 : 1) : 0; for (let i = 0; i < n; i++) { const id = blues[(h >>> (8 + i * 5)) % blues.length]; eq[ITEM[id].slot] = id } }
    return eq;
  }
  /* 一整套：q = 0 白装；1 绿装第 t 档；2 蓝装——装等不超过 t 的里头每个部位挑最好的，没有蓝的部位穿差不多装等的绿装（样板、建角色页的预览用） */
  function setEq(cls, q, t) {
    if (typeof ITEM === 'undefined' || !CLS[cls]) return {}; const C = CLS[cls], eq = {};
    for (const s in VIS) eq[s] = q <= 0 ? (s === 'weapon' ? 'w_' + C.wt : ITEM['w_' + C.at + '_' + s] ? 'w_' + C.at + '_' + s : null) : greenFor(cls,s,t);
    if (q >= 2) { const cap = t || 999, gt = cl(Math.round(Math.min(cap, 24) / 2) - 2, 0, 9); for (const s in VIS) { let k = gt; const gid = n => greenFor(cls,s,n); while (k > 0 && !ITEM[gid(k)]) k--; eq[s] = ITEM[gid(k)] ? gid(k) : null } for (const id of Object.keys(ITEM).sort()) { const it = ITEM[id]; if (it.q === 2 && !it.ks && it.il <= cap && VIS[it.slot] && !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt) && (!ITEM[eq[it.slot]] || ITEM[eq[it.slot]].q < 2 || it.il > ITEM[eq[it.slot]].il)) eq[it.slot] = id } }
    return eq;
  }
  /* 试画版换装。画笔在握点、脚踝和肩关节上转动。只缓存常量路径。 */
  let drFast=false;
  const drPaths = new Map(), drBone='#fff3d5', drLight='#fff9e8';
  function drPin(x,y,z=1,u=z,ang=0) {
    c.save();c.translate(x,y);if(ang)c.rotate(ang);if(z!==1||u!==1)c.scale(z,u);c.lineJoin='round';c.lineCap='round';
  }
  function dr(d,f,l=1.04,line=INK){
    let p=drPaths.get(d);
    if(!p){p=new Path2D(d);drPaths.set(d,p)}
    if(f){c.fillStyle=f;c.fill(p)}
    if(l){c.lineWidth=l;c.strokeStyle=line;c.stroke(p)}
  }
  const drLine=(d,col,w=.68)=>dr(d,null,w,col);
  function drJewel(x,y,n,f,edge,sq=1) {
    drPin(x,y,n,n*sq);
    dr('M-2 0L0 -2.8 2 0 0 2.8Z',f,.8,edge||INK);
    if(!drFast)dr('M-.04 -1.88L1.38 0 0 .12 -1.16 .06Z',drLight,0);
    c.restore()
  }
  function drPlume(x,y,a,z,u,color,tip){
    drPin(x,y,z,u,a);
    dr('M0 .1Q-7 -2.3 -8 -10.6Q-4 -10 -2 -7.1L-2 -8.7Q.9 -5 0 .1Z',color,1);
    dr('M-7 -9.6Q-3 -8.8 -1.8 -4.2L-3.8 -5.7 -3 -4Z',tip,0);
    if(!drFast)drLine('M0 0Q-1 -3.2 -5 -6.6',INK,.59);
    c.restore()
  }
  function drWing(x,y,z,sun) {
    drPin(x,y,z,Math.abs(z));
    dr('M.4 .8Q-6 -1 -8.4 -4.2L-6 -4.1Q-9.3 -6 -10 -10Q-2 -8.2 1 -1Z',drBone,1.04);
    dr('M-.7 -.6L-5.9 -4.8 -4.4 -4.8 -7.5 -8 -4 -5.8 -2.4 -3.4 -2 -4.2Z',sun,0);
    c.restore()
  }
  function drHorn(x,y,z,u,f,d) {
    drPin(x,y,z,u);
    dr('M.2 1.3Q-7 -1.8 -7.2 -11Q-5.2 -5.5 1.6 -3.4L2.8 -1Z',f,1);
    dr('M-.2 .42Q-4.2 -1.4 -5.6 -6Q-3.57 -3.27 .42 -1.49L1.74 -1.27Z',d,0);
    if(!drFast)drLine('M-4.5 -2.8L-3.6 -4M-2.6 -.8L-.85 -3.2',INK,.46);
    c.restore();
  }
  function drCirc(s,woven) {
    dr('M-10 -4.74Q-3.55 -8.82 9.84 -5.18L9.55 -3.09Q1.2 -5.79 -9.78 -2Z',s.c1,1.1);
    drLine('M-8.66 -4.85Q-2.82 -7.38 8.37 -5.05',s.hlit,.87);
    if(s.e>=2){
      dr('M-2.22 -6.05L1.46 -6.69 3.62 -8.15 5.7 -6.44 8.63 -5.58 5.14 -4.62 3.48 -3.15 .85 -4.96Z',s.e>=4?s.rim:s.c2,.8);
      if(s.e>=3)drJewel(3.53,-5.68,.81,s.tone,INK,.85)
    }
    if(woven) {
      ell(-8.2,-3.44,1.84,1.65,s.rim,.8);
      if(!drFast)ell(-7.86,-3.71,.74,.7,s.c2,0)
    }
  }
  function drHat(s,t,B) {
    const {k,e,gt,c1,c2,c4,hlit:L,core:D,rim:A,tone:C}=s;
    const old=e<2, mid=e>=3, grand=e>=5,ice=gt>=10&&gt<15,red=gt>=15,pal=s.fl==='pal',w=Math.sin(t*2.33)*.047;
    if(k==='helm'||k==='zhou'){
      const east=k==='zhou',plume=east?(pal?drBone:'#d43827'):c4;
      if(mid){
        drPin(-1.8,-10.45,e===3?.71:e===4?.91:1.1,e===3?.56:e===4?.8:1,w);
        dr(east?'M1.7 1.4Q-3.5 -15 -16 -6.2Q-12.1 -6.3 -10.6 -4.5L-14.9 -4Q-10.9 -3.7 -11.1 -.4Q-6 -4 1.7 1.4Z':'M1.92 .63C-2.4 -16 -17.62 -10.2 -17.25 4L-13.1 -.42 -13.13 2.44Q-9.4 -3.75 -6.53 -3.36L-6.8 -1.9Q-2 -3 1.92 .63Z',plume,1.04);
        dr(east?'M-12.7 -6.95Q-4.1 -11 .4 -.4L-2.8 -3.84 -4.9 -4.32 -4.06 -5.1Z':'M-15.65 .52Q-10 -12 -1 -3.27L-7.58 -5.17 -6.91 -6.21Q-10.89 -6.59 -15.65 .52Z',foldLight,0);
        c.restore()
      }
      if(grand&&east){
        if(red)drHorn(-6.46,-8.8,1.12,1.17,GOLD,'#ae4f1b');
        else drPlume(-4.32,-8.7,-.04+w,1.08,1.45,ice?'#87d4df':plume,drBone);
        drPlume(3.4,-9,.57-w,-.86,1.21,ice?'#a1e5f1':plume,A)
      }
      if(mid&&!east||e===2&&east)dr('M-4.4 -9.71L-3.44 -12.6 .46 -12.34 1.22 -9.46Z',A,.91);
      if(east)dr('M-10.6 -2L-9.2 3 -6.3 4.34 -6 10.2 -14 9.5 -13.3 8 -11.4 8.22 -13.2 6Z',c2,1.1);
      dr(east?'M-11 4Q-12.84 -9 -3.1 -11.4L.96 -12.13 7.24 -9.2Q10.86 -7.07 11.16 -3.62L9.72 -2.59 3.81 -4.26 -4.7 -3.34 -5.94 6.2Z':'M-11.21 2.94L-10.9 -5.2 -7.1 -10.16 -.6 -11.48 5.51 -10.3 10.2 -6.44 10.64 -2.64 5.22 -4.04 3.6 -2.77 2.16 -4.24 -4.31 -3.53 -5.33 5.06Z',c1,1.12);
      dr('M-10.65 2.38L-10.18 -5.32 -6.28 -9.52 -4.61 -9.87 -6.87 -5.27 -5.71 3.54Z',c2,0);
      dr('M-2.88 -9.95L.13 -10.75 4.96 -9.49 8.95 -6.61 5.1 -7.08 3.02 -8.07 .94 -6.78Z',L,0);
      dr('M-9.9 -3.37L-7.7 -5.34 -4.69 -4.92 -3.93 .6 -5.96 5.68 -9.5 3.38Z',old?c2:c1,.98);
      dr('M-9.28 -2.61L-6.6 -3.86 -7.75 2.72 -8.76 2.3Z',D,0);
      dr('M-6.26 -5.08Q2.05 -7.65 10.74 -4.33L11.05 -2.78 5.72 -3.96 3.61 -2.55 1.41 -3.95 -5.69 -3.08Z',old?c2:A,.8);
      if(!old) {
        dr('M-1.4 -11.35L.8 -11.86 4.58 -7.88 3.64 -5.18Z',A,.66);
        ell(-7.01,-2.31,1.34,1.34,A,.7)
      }
      if(grand&&!east) {
        if(ice)dr('M-9.22 -4.64L-15 -9.03 -15.2 -15.13 -12.06 -13.5 -11.37 -19.57 -7.08 -10.67 -7.01 -5.02Z','#bdeeff',1.1);
        else if(s.alt||red)drHorn(-7.46,-5.9,1.18,red?1.04:1.26,red?GOLD:drBone,c2);
        else drWing(-7.37,-5.72,.97,L);
        dr('M6.05 -9.02L12.63 -13.58 9.99 -7.83 8.68 -6.27Z',ice?'#ccf3ff':s.alt?drBone:A,.92);
      }
      if(mid)drJewel(3.61,-5.31,grand?1.04:.76,C,INK,.94);
    }else if(k==='circlet'){
      if(grand){
        ell(.24,-15.41,7.8,1.87,null,2.48,-.107);
        c.strokeStyle=ice?'#b0f6ff':'#fff4a7';c.lineWidth=1.38;c.stroke();
        dr('M-2.76 -6.5L-3.17 -10.55 1.05 -8.67 3.32 -12.96 5.25 -8.05 8.68 -10.44 7.31 -5.26Z',A,.94)
      }
      if(mid){drWing(-7.79,-4.94,grand?.95:.71,L);drWing(7.55,-5.46,grand?-.73:-.45,L)}
      drCirc(s,true);
    }else if(k==='hood'){
      const rogue=s.fl==='rog', priest=s.fl==='pri',hunter=s.fl==='hun';
      if(grand&&priest){
        c.beginPath();c.arc(.38,-4.9,13.4,PI*1.013,PI*1.964);
        c.strokeStyle=INK;c.lineWidth=2.76;c.stroke(); c.strokeStyle=drBone;c.lineWidth=1.31;c.stroke();
        dr('M-.32 -15.02L-2.15 -17.97 -.47 -20.01 1.36 -18.21Z',A,.72)
      }
      if(mid&&hunter)drPlume(-4,-8.3,-.28+w,grand?1.32:1.08,grand?1.48:1.06,ice?'#baddf4':drBone,c4);
      if(grand&&hunter&&s.alt)drPlume(-4,-7.63,-.65-w,1,.83,C,drBone);
      if(!old&&!priest)dr(rogue?'M-9.22 -1.17L-16.7 -10.19 -13.24 -9.27 -14.66 -13.05 -7.04 -10 -2.92 -7.7Z':'M-10.81 -.55L-15.42 -7.15 -12.21 -6.46 -12.83 -10.12 -4.52 -8.5Z',c2,1);
      if(old&&rogue)dr('M-9 -5L-17 2 -15.66 1 -16.72 4 -7.82 -.15Z',c1,.86);
      dr(old?'M-10 2.33C-15 -13.69 5.58 -16.17 10.78 -3.38Q-1.87 -7.7 -5 0L-5.67 4Z':rogue?'M-12.06 8.54L-11 -4.4C-10.36 -13.49 5.2 -16.41 11.11 -2.97L6.43 -3.82 4.01 -2.32 .52 -4.34 -4.13 -2.26 -5.39 5.38Z':'M-11.14 8.54Q-13.6 -9.58 -2.65 -11.24Q7.63 -12.76 10.84 -2.65Q4.44 -5.3 .32 -4.55Q-4.79 -4.76 -4.51 5.8L-5.77 8.88Z',c1,1.12);
      dr(old?'M-9.58 1.9Q-11 -5 -5 -7.8L-6.9 -2.8 -6.11 2.91Z':'M-10.38 7.97Q-11.03 -6.51 -4.28 -9.51L-5.68 -5.17 -3.24 -6.46 -6.46 -.23 -6.6 7.31Z',c2,0);
      dr('M-4.71 -8.15Q1.2 -13.36 7.67 -6.19L3.46 -7.4 2.31 -8.8 -.9 -7.76Z',L,0);
      if(!old){
        drLine(rogue?'M-5.59 4.2L-4.88 -2.66 .55 -5.24 4.07 -3.44 6.32 -4.76 10 -4.21':'M-5.81 7.56Q-7.34 -10.68 9.88 -3.9',mid?A:D,1.21);
        if(hunter)dr('M-10.56 -3.48L-7.15 -5.91 -6 1.94 -9.24 5 -8.9 1.61 -11.05 2.1Z',mid?drBone:c2,.92)
      }
      if(mid){
        if(priest)dr('M-1.36 -6.76L.5 -8.6 2.51 -11.26 4.09 -8.16 7.49 -6.74 4.17 -5.59 2.62 -3.93 .82 -5.62Z',A,.87);
        else if(rogue)dr('M-.57 -6.38L2.13 -6.55 4.34 -11.7 6.51 -6.97 8.61 -6.32 4.26 -3.77Z',D,.92);
        drJewel(priest?2.67:4.12,-6.95,grand?.85:.72,grand?C:A);
      }
    }else if(k==='witch'){
      const z=old?.4:e===2?.62:e===3?.8:.96;
      drPin(0,-5.53,1,z,w*.52);
      dr('M-10.6 -.41Q-10.1 -6.76 -8.06 -11.43L-9.84 -12.63Q-7.91 -18.65 -15.3 -22.42Q-11.32 -26.21 -6.78 -21.56L-2.91 -15.16 -4.81 -15.64 3.82 -10.68 10.1 -.28Z',c1,1.11);
      dr('M-9.5 -.45L-6.84 -11 -8.5 -12.48Q-7.72 -17.54 -11.71 -21L-6.12 -17.55 -5.4 -12.4 -1.83 -10.2 -5.61 -10.7 -4 -.42Z',c2,0);
      dr('M-7.75 -5.48L4.72 -8.22 .21 -10.91 2.72 -10 8.12 -2.07 2.91 -3.18 2.64 -6.84Z',L,0);
      if(mid)dr('M-4 -11L-5 -13.1 -4.11 -15 -3.36 -13.35 -2.04 -13 -3.47 -12.33Z M-8.7 -19.64L-9.44 -20.94 -8.49 -22.01 -7.93 -20.92Z',drBone,0);
      if(grand)dr(s.alt?'M-16.18 -21.66Q-19 -20.11 -19.77 -23.9Q-19.87 -28.19 -15.43 -27.26Q-18.73 -24.12 -15.69 -23.87L-14.4 -23.86Z':'M-15 -19.08L-16.72 -22.37 -19.2 -23.69 -16.52 -24.64 -15.75 -27.44 -14.36 -24.73 -11.38 -23.97 -14.1 -22.45Z',ice?C:GOLD,1.11);
      c.restore();
      drPin(0,-5.71,old?.73:mid?1:.86,1);
      dr('M-17.79 2.07C-14.3 -3 -5.6 -1.37 .93 -2.01Q12.88 -2.25 16.74 -3.59C15.08 1.35 10.87 .9 5.43 1.3Q-4.47 4.64 -17.79 2.07Z',c2,1.04);
      dr('M-15.85 1.74Q-11.21 -1.72 -2.73 -.98L-6.36 .43 1.02 .49Z',L,0);
      drLine('M-14.58 1.64Q-7.6 2.42 1.36 .91L11.32 -.48 15.34 -2.12',mid?A:L,.97);
      dr('M-9.16 -4.43Q-1.15 -2.07 6.15 -4.75L8.62 -1.14Q1.09 -.28 -9.74 -.77Z',old?c2:mid?A:c4,.87);
      if(!old)drJewel(3.94,-2.63,1.27,mid?C:c1,INK,.9);
      c.restore()
    }else if(k==='band'){
      drPin(-8,-4,1,1,w*1.6);dr('M-1 -1.77Q-8 -2.1 -10 4.37L-6.03 2.71 -6.34 7.91 -1 4.6 1.66 2Z',c2,.99);dr('M-1.33 -.27L-6.47 1 -5 .99 -4.94 5.46Z',L,0);c.restore();
      if(mid)drPlume(-6.63,-5.31,.17+w,grand?1.34:1,grand?1.34:.95,drBone,s.c4);
      if(grand)drPlume(-6.59,-5.4,-.61-w,.95,1.19,A,c2);
      drCirc(s,true)
    }else if(k==='douli'){
      if(mid){
        drPin(-12.83,-4.6,1,1,w*1.38);
        dr('M-3.5 .4L5 -.54 4.64 10.81 1.84 9.26 .37 12.13 -5.37 9.01Z',D,.85);
        dr('M-2.66 1.93L-1.21 1.91 -2.72 8.72Z',c1,0);c.restore();
      }
      drPin(0,0,old?.8:1,old?.9:1);
      dr('M-18.91 -3.07Q-9.89 -8.14 .61 -15.88Q12.68 -6.35 18.84 -4.66Q11.27 -1.76 .24 -4.36Q-6.24 -5.26 -18.91 -3.07Z',c1,1.11);
      dr('M-15.33 -4.36L.55 -15 -4.81 -6.19 4.13 -4.86Z',c2,0);
      dr('M.55 -15L13.95 -5.86 7 -6.42Z',L,0);
      dr('M-18.51 -3.2Q1.16 -9.24 18.66 -4.68Q10.99 -2.11 .51 -4.21Q-8.21 -4.62 -18.51 -3.2Z',mid?A:D,.83);
      if(mid) {dr('M-8.43 -10.28L.43 -13.12 7.27 -11.66 .37 -9.89Z',c4,.74);drJewel(.44,-14.66,.9,A)}
      if(grand){drPin(13.24,-4.23,1,1,-w*2); dr('M-1.44 -.48L1.72 -.72 1.88 8.31 -.18 7.86 -1.48 8.98Z',drBone,.83);drLine('M-1 2L1 2M.06 .66L-.09 5.46 .88 5.93',RED,.72);c.restore()}
      c.restore();
    }else if(k==='antler'){
      if(!old)for(const side of [-1,1]){
        const z=mid?(grand?1.06:.9):.71;
        drPin(.14+side*5,-6.4,-side*z,z,side*w*.67);
        dr('M-2.43 .13L-6.14 -8.72 -10.2 -13.14 -9.41 -14.44 -6.07 -12.48 -6.42 -17.73 -4.74 -19.16 -3.71 -12.8 -1.11 -16.23 .06 -15 -3.66 -9.75 .62 -1.53Z',grand?GOLD:drBone,1.1);
        dr('M-1 -.85L-5.04 -10.01 -4.97 -15.32 -3.9 -10.61Z','#b88747',0);c.restore()
      }
      if(mid){drPlume(-4.4,-6.34,.48+w,.66,1.03,drBone,c4);drPlume(5.95,-6.26,-.36-w,-.51,.92,drBone,c4)}
      drPin(0,-5.2,1,old?.67:1,w);dr('M-2 -.45Q-4.01 -5.21 -.04 -14.5Q3.18 -5.24 1.43 -.72Z',RED,1);dr('M-.33 -11.63L.83 -4.61 -.48 -7.64Z',drBone,0);c.restore();
      drCirc(s,true);
      if(mid){drPin(-8,-2,1,1,w*2.7);drLine('M0 -.44L-.55 5.24',INK,1.79);ell(-.37,2.73,1.23,1.4,C,.74);ell(-.55,5.61,1.51,1.36,A,.8);c.restore()}
    }else {
      drPin(-1.33,-10.57,old?.7:1,old?.51:e===2?.69:e===3?.81:1);
      if(mid){
        dr('M-3 -6L-10 -5.4 -14 -2.53 -11 -6.9 -15 -10Q-11.24 -10.49 -2 -9.29Z',c2,1);
        dr('M-10.28 -6.59L-12.33 -8.6 -4 -8Z',A,0)
      }
      if(grand){dr('M-1.78 -6.9L-9.08 -10 -7.09 -4.8 0 -.38 6.44 -5.04 8.48 -11.3 1.34 -7.51Z',GOLD,.95)}
      dr('M-5.27 .94L-4.82 -6.64 -2.47 -10.47 .16 -13.33 3.96 -9.43 5.3 -1.16 4.84 .51Z',c1,1.09);
      dr('M-4.39 -.62L-3.46 -7.97 .11 -12.1 -1.47 -2.19Z',c2,0);
      dr('M.56 -10.1L3.16 -8.6 3.69 -5.25Z',L,0);
      dr('M-6 -2L4.96 -2.5 6.57 .62 .52 1.33 -6.46 .85Z',A,.93);
      drLine('M-8.06 -4.18L8.32 -4.97',INK,2.65);drLine('M-8.06 -4.18L8.32 -4.97',mid?drBone:c2,1.13);
      if(mid)drJewel(.11,-4.6,1.21,C);c.restore()
    }
  }
  /* 团本头饰沿用各自的机关和眼睛，在原有轮廓上重塑角、翎、鳍、雾和护面。 */
  function drRelic(s,t) {
    const {u,c1,c2,c3,c4,hlit:L,core:D,rim:A}=s,sw=Math.sin(t*2.17)*.068;
    switch (u) {
      case 'starhood':
        dr('M-7.9 -6.5L-13.45 -6.33 -16.58 -12.46 -9.72 -10.67 -7.8 -8.64Z',c1,.97);
        dr('M-7.82 -6.94L-13.29 -9.68 -10.91 -7.02Z M-10 1L-7 -4 -8.82 -2.78Z',c4,0);
        dr('M-11.15 1.63L-12.48 5.48 -11.39 7.06 -12.71 10.61 -9.42 8.51 -7.28 9.58 -7.92 4.37Z',c2,.98);
        drJewel(-9.1,.3,.97,A);break;
      case 'gazer':
        dr('M-9.93 -5.83L-13.61 -11.24 -10.21 -10.99 -12.82 -15.26 -5.48 -10.57 -3.79 -6.28Z',c1,1);
        dr('M-4.73 -7.45L-10.67 -13.11 -8.36 -9.08 -11.4 -9.41 -9.27 -7.77Z',A,0);
        dr('M-10.28 -1.47L-8.49 3.01 -5.63 1.48 -6.01 6.13 -9.92 4.57Z',c2,.9);
        drLine('M-1.29 -9.64L-2.74 -8.63M5 -9.83L3.84 -8.47',drLight,1.28);break;
      case 'golem':
        dr('M-5.76 -9.7L-11.8 -15.68 -11.74 -9.54 -14.22 -10.78 -11.41 -4.31 -6.69 -3.33Z',c2,1.03);
        dr('M-10.82 -13.33L-7.49 -8.84 -9.4 -6.42 -10.67 -8.32Z M-12.13 -8.87L-10.06 -7.18 -10.65 -5.54Z',A,0);
        dr('M-9.31 -3.51L-6.39 -6.79 -4.9 -4.37 -4.33 3.79 -7.53 6.51 -9.95 2.31Z',c1,.9);
        dr('M-7.15 -3.83L-6.04 -4.4 -5.17 3 -7.22 4.78Z',L,0);drJewel(-7.36,-1.34,.9,A);break;
      case 'cryhood': case 'ninehelm':
        for(let side of [-1,1]) {
          drPin(side*5.85,-8.43,-side*.82,.8,side*.1+sw);
          dr('M1.79 -.55Q-1.11 -1.89 -5.43 -1.96L-8.94 -5.34 -7 -7.84 -3.72 -7.19 -2.87 -4.78Q.21 -4.16 1.79 -.55Z',u==='cryhood'?c4:c1,.94);
          dr('M-8.04 -5.44L-6.67 -7.01 -4.83 -6.51 -5.77 -5.56Z',u==='cryhood'?c3:'#ff5431',0);c.restore();
        }
        dr('M-10.49 -2.28L-7.05 -4.83 -5.34 -.16 -6.38 6.88 -10.73 8.52 -9.27 3 -11.61 3.61Z',c2,.95);drJewel(-7.73,.07,1.01,u==='cryhood'?c3:'#ff6948');break;
      case 'marshcap':
        dr('M-7.82 -6.57Q-16 -8.55 -14.98 -14.53L-11.59 -11.73 -10.71 -14.14 -7.65 -10.48 -7.29 -13.93 -4.14 -9.29Z','#417faa',1.04);
        dr('M-13.76 -12.42L-10.33 -9.78 -9.07 -9.26 -10.82 -9.31 -11.28 -9Z','#88d0f0',0);
        dr('M-7.93 -5.29L-3.77 -6.5 1.7 -5.61 6.38 -9.19 10.83 -5.1 6.55 -4.79Z',A,.85);
        drJewel(6.35,-6.75,.67,'#8ed9ff');break;
      case 'x1_head':
        drPlume(-7.63,-6.62,-.54+sw,1.06,.76,c1,A);
        drPlume(-7.87,-5.61,-.92+sw,.87,.89,c2,drBone);
        dr('M-8.16 -6.14L-5.2 -2.67 -7.78 2.1 -10.91 5.13 -11.74 -1.4Z',c2,.92);
        drJewel(-8.56,-3.2,.93,A);break;
      case 'x3_head':
        dr('M-2.51 -9.48L-6.39 -12.04 -4.41 -12.19 -8.27 -16.39 -4.11 -15.51 -3.78 -19.36 -.33 -14.99 .59 -11.94Z',drBone,1);
        dr('M-12 -5.56L-17.38 -9.81 -14.94 -4.2 -17.64 -3.89 -13.61 -1.39 -14.69 3.42 -10.93 1.56 -8.21 -4.46Z',c2,1.1);
        dr('M-13.12 -4.16L-11.38 -1.84 -14.98 -3.51 -12.16 -3.86 -15.05 -6.8Z',c1,0);
        dr('M1 -8.13L3.85 -9.93 8.73 -9.49 10.51 -7.47 7.13 -8.29 3.74 -8.76Z',drBone,.77);
        break;
      case 'r0_head':case 'r0_head2':case 'r0_head3':
        if(u==='r0_head3'){
          dr('M-9.73 -6.17L-12.78 -2.86 -12.87 1.13 -10.24 5.39 -5.74 5.89 -8.66 1.29 -6.16 .17 -8.32 -1.78Z',c2,1.08);
          dr('M-4.61 2.34Q2.47 5.38 8.32 2.47L5.22 6.35 .85 5.72 -2.83 6.07Z',A,1);drJewel(-10.14,.44,.85,A)
        } else {
          drHorn(-7.07,-6.41,.84,.81,drBone,c2);
          dr('M-10.21 -2.93L-7.13 -4.21 -6.6 -.03 -8.53 2.08 -9.28 6.37 -12.84 7.38 -11.51 1.19Z',c2,.94);
          dr('M-11.4 6L-10.43 -.11 -7.78 -2.79 -8.9 1.24 -9.91 1.61Z',drBone,0);
          drJewel(-8.31,-3.81,.92,A);
        }
        break;
      case 'r3_head':case 'r3_head2':case 'r3_head3':
        if(u==='r3_head') {
          dr('M-3.32 2.42L2.74 3.92 9.41 .91 7.08 5.39 2.41 8.53 -3.25 6.21 -5.12 3.24Z',c4,1);
          dr('M-1.68 3.86L2.84 5.31 7.71 2.87 2.31 7.16Z',c1,0);
          drWing(-7.14,-6.88,.91,c1)
        }else{
          dr('M-10.8 -3.74L-7.51 -5.53 -5.32 -.98 -6.74 3.78 -10.96 6.51 -10.46 3.19 -13.27 3.98Z',u==='r3_head2'?c2:c1,.98);
          dr('M-11.84 2.76L-9.98 -2.23 -7.26 -4.06 -8.41 2.37 -9.89 4.68 -9.51 1.47Z',c3,0);
          dr('M-5.46 -5.87Q1.56 -8.1 4.92 -6.32L7.38 -8.31 10.99 -4.18 6.13 -4.37 3.68 -5.41Z',u==='r3_head2'?c4:c3,.76)
        }
        break;
      case 'q3_head':case 'q3_head2':case 'q3_head3':
        dr('M-10.7 -3.42L-7.47 -6.8 -5.78 -3.09 -5.77 1.69 -7.41 1.25 -7.11 5.88 -9.04 4.94 -10.24 7.57 -11.78 3.48Z',c2,1.08);
        dr('M-10.48 -2.59L-7.94 -5.15 -8.18 -.47 -9.28 1.36 -10.79 5.05Z',L,0);
        dr('M-2.8 -6.33L.28 -7.68 2.67 -10.83 5.06 -8.11 9.46 -6.26 5.08 -6.37 2.71 -4.33 -.58 -6.27Z',c4,.86);
        drJewel(2.72,-7.26,1.05,A);dr('M-9.9 2.26L-8.68 5.94 -10.08 8.53Z',drLight,.46);break;
      case 'q7_head':case 'q7_head2':case 'q7_head3':
        if(u==='q7_head'){
          dr('M-9.33 -7L-12.72 -10.32 -16.43 -10.27 -12.83 -14.58 -11.11 -12.52 -7.42 -12.8 -5.96 -8.91Z',c1,.93);
          dr('M-3.25 -7.53L2.05 -10.52 4.09 -9.05 8.79 -8.91 2.29 -5.71Z',c4,.78);
          drJewel(1.85,-8.13,.75,c3)
        } else {
          dr('M-9.91 -5.6L-6.44 -7.09 -3.66 -4.77 -5.95 3 -8.35 6.71 -10.9 2.45 -12.94 1.88Z',c1,1.05);
          dr('M-8.92 -4.22L-7.57 -5.58 -8 3.62 -10.87 .96Z',c4,0);
          dr('M-7.24 -6.74L-2.53 -7.65 1.94 -6.94 4.13 -8.31 10.24 -6.47 8.61 -4.19 5.31 -5.53 3.92 -3.76 1.66 -5.46 -3.86 -4.33Z',c2,.89);
          drJewel(3.73,-6.99,.94,u==='q7_head2'?c4:c3);
        }
        break;
      case 'l1_head':
        dr('M-6.94 -9.89L-10.31 -12.6 -12.14 -12.92 -11.17 -8.55 -13.43 -8.27 -8.71 -5.93 -7.56 -4.7Z',c4,1.03);
        dr('M-7.91 -7.68L-10 -11.14 -8.34 -10.01 -6.94 -7.48Z',drLight,0);
        dr('M-5.57 -13.69L-4.9 -17.81 -2.3 -16.86 -2.83 -13.84Z M3.84 -13.58L3.83 -16.57 6.28 -16.93 6.68 -12.97Z',GOLD,.93);
        ell(-6.59,-10.35,3.78,3.42,c3,1);ell(-6.51,-10.49,2.21,2.18,drBone,.66);break;
      case 'l3_head':case 'l3_head2':case 'l3_head3':
        if(u==='l3_head'){
          dr('M-6.45 -11.65Q-14.2 -12.11 -12.45 -19.81L-9.67 -17.56 -9.7 -20.77 -4.77 -16.04Z M5.21 -12Q13.2 -14.11 11 -20.44L8.93 -17.21 7.68 -19.7 4.32 -16.15Z',c1,.94);
          dr('M-12 -18.17Q-11.32 -13.55 -6.96 -13.32L-10.27 -16.9 -10.78 -16.11Z M6.3 -13.39L9.94 -17.64 9.85 -15.2Z',c3,0);drJewel(-.26,-16.51,1.07,A)
        }else{
          dr('M-7.72 -6.94Q-12.47 -8.38 -16.77 -9.78Q-15.11 -5.69 -11.54 -4.17L-15.41 -3.11 -9.78 .97 -8.17 4 -6.2 1.78Z',c1,.95);
          dr('M-14.9 -8.54L-8.51 -5.61 -8 -3.49Z M-13.87 -3.01L-10.17 -3.63 -8.66 -.36Z',c3,0);
          dr('M-7.62 -4.14Q-4.96 -10.62 -.1 -9.08L-2.29 -6.74 4.44 -6.2 1.63 -4.31Z',c2,.88);drJewel(-6.31,-4.78,1,A)
        }
        break;
      case 'tg3_head':case 'tg3_head2':case 'tg3_head3':
        drPlume(-7,-6.06,-.8+sw,.82,.66,c2,c3);
        if(u!=='tg3_head2') drPlume(-6.93,-5.36,-.17-sw,1.23,1.24,c1,c4);
        if(u==='tg3_head') {
          dr('M-7.91 -11.74L-4.6 -16.47 .74 -13.55 4.87 -17.2 8.94 -12.15 7.19 -11.37 .51 -10.78Z',c2,.94);
          drJewel(.1,-12.41,1.16,c3)
        }else{
          dr('M-10.74 -6.1L-8.4 -9 -5.05 -6.06 -4.99 -.47 -6.44 -1.16 -6.74 4.06 -8.79 2.37 -12.22 4.1 -10.26 .01 -13.34 -.77Z',c1,1);
          dr('M-10.31 -3.66L-7.46 -6.14 -7.89 .44 -9.14 -.13 -10.05 1.8Z',c4,0);drJewel(-7.44,-5.31,.85,c3);
          if(u==='tg3_head3') dr('M-6.41 -5.39Q2.13 -9.8 7.23 -7.68L5.53 -6.66 11.3 -4.01 6.23 -4.2 3.19 -3.64 .85 -5.45Z',c3,.86)
        }
        break;
    }
  }
  // 头冠、肩具和裙片采用同一批材料。羽、鳞、骨与冰裂分别改变剪影。
  function drCrest(s,part,t) {
    if(s.q!==1||s.gt<3)return;
    const {mat,gt,c1,c2,c4,hlit:L,rim:A,tone:C}=s;
    const plate=mat==='plate',hide=mat==='leather',seal=!s.E,hood=s.k==='hood';
    const frost=gt>=10&&gt<15,bronze=gt>=15;
    if(part==='cap') {
      if(gt<5||gt===10||gt===15)return;
      if(s.k==='antler'||s.k==='zhou'||s.k==='band'||s.k==='guan'||s.k==='circlet'){
        if(gt===5||gt===6||gt===8||gt===11||gt===16||gt===17||gt===18||gt===19) {
          const xx=s.k==='guan'?-5.06:-7.78,yy=s.k==='guan'?-13.08:-4.66;
          drPin(xx,yy,.98,.99,Math.sin(t*2.26)*.07);
          if(gt===6||gt===11||gt===18) {
            dr('M.23 -1.77L-5.48 -4.07 -4.17 -1.11 -7.63 -.57 -3.48 2.21 -1.77 6.77 .12 2.84Z',gt===18?drBone:c2,.89);
            dr('M-4.17 -2.61L-.28 -.9 -1.66 1.54 -4.77 .07 -2.29 -.46Z',gt===11?'#75c4f8':A,0)
          }else if(gt===5||gt===17){
            dr('M.02 -1.74Q-7.54 -.87 -4.46 5.17L-3.26 2.26 -2.15 7.84 -.2 5.62 .91 -1.35Z',gt===17?RED:c2,1);
            dr('M-1.58 -.9L-3.07 1.16 -2.25 3.47Z',A,0);
          }else{
            dr('M.31 -2.35L-3.26 -6.85 -3.96 -2.82 -7.26 -5.13 -4.81 -.11 -6.68 1.94 -1.64 1.34Z',gt===19?GOLD:c2,.95);
            dr('M-2.91 -4.02L-.8 .78 -4.7 -.02 -3.13 -.52Z',gt===19?RED:A,0);
          }
          ell(-.61,-.36,1.49,1.53,bronze?GOLD:C,.76);c.restore()
        }
        return
      }
      const xx=s.k==='witch'?-9:s.k==='douli'?-10.75:-8.68;
      drPin(xx,s.k==='witch'?-7.15:s.k==='douli'?-5.83:-5.94,1,1,Math.sin(t*2.6)*.083);
      if(gt===5||gt===7||gt===16){
        if(hide){
          dr('M1 -1L-1.9 -3.75 -5.36 -3.22 -7.52 -.11 -4.31 .08 -4.83 3.32 -.84 2.37Z',c2,.91);
          dr('M-5.79 -.51L-4.41 -2.26 -.68 -2.53 -2.34 -.67Z',A,0)
        }else if(plate) {
          dr('M-5.23 -2.57L.62 -2.02 2.66 1.07 -.11 5.61 -1.93 3.23 -4.37 2.73Z',c1,.96);
          dr('M-3.45 -1.07L.12 -.27 -1.52 2.24Z',A,0);
        }else {
          dr('M.76 -.68C-4.67 -7.26 -11.25 -2.24 -6.62 1.85Q-8.28 -1.56 -4.92 -1.52Q-1.07 -1.53 -4.35 4.91L-.09 1.6Z',gt===5?drBone:gt===16?GOLD:C,1)
        }
      }else if(gt===6||gt===11||gt===18){
        dr('M-2.56 -.64L-3.43 -6.2 .09 -2.32 1.92 -5.28 1.53 -.62 .13 1.06 -3.26 2.37 -6.84 .68Z',gt===18?drBone:plate?A:L,.82);
        dr('M-4.91 .74L-1.81 -.44 -1.31 1.48Z',DARK4,0);
      }else{
        dr('M.47 -.6Q-3.05 -2.13 -8.47 -6.72L-7.05 -2.58 -8.95 -2.69 -5.44 .66 -5.04 4.81 -3.33 3.33 -3.39 6.76 .29 1.62Z',gt===19?'#b7462c':c2,.96);
        dr('M-6.61 -4.31L-1.12 -.73 -3.59 1.49 -4.02 -.58Z',frost?C:A,0)
      }
      drJewel(-.32,-.18,1.02,bronze?GOLD:C,INK,.88);c.restore()
    }else if(part==='fauld'){
      if(s.gt===3||s.gt===5||s.gt===7||s.gt===13||s.gt===16){
        dr(plate?'M2.55 1.91L5.69 3.28 6.24 7.83 3.54 6.86Z':'M1.16 1.69L6.72 5.36 5.03 5.11 6.42 8.23 2.93 7.41Z',s.gt===3&&hide?drBone:c2,.83);
        if(!drFast)dr('M3.67 3.11L5.36 4.83 4.73 6.02Z',A,0);
      }else if(gt===8||gt===9||gt===12||gt===17||gt===18||gt===19) {
        dr('M1.85 .84L4.96 1.96 4.43 3.86 6.05 4.99 5.3 6.39 7.07 9.05 2.18 7.91 .04 5.7Z',frost?C:c1,.82);
        dr('M2.61 2.13L4.1 3.93 1.55 4.41 4.61 6.19 5.33 8.13 2.15 6.78 1.37 5.36Z',A,0)
      }
    }else if(part==='foot'){
      if(gt===5||gt===8||gt===11||gt===16||gt===19)dr('M-2.76 -2.34L-6.13 -6.89 -3.47 -6.33 -4.23 -8.58 -.56 -6.64 -.46 -4.72Z',frost?drBone:bronze?GOLD:c2,.8);
      if(gt===7||gt===9||gt===12||gt===17||gt===18)dr('M-1.79 -3.63L-1.88 -7.41 2.65 -5.68 3.73 -3.3 1.18 -2.16Z',gt===18?drBone:frost?C:A,.8);
    }else if(part==='fist'){
      if(gt===5||gt===8||gt===15||gt===19)dr('M-5.63 -2.78L-7.76 -5.98 -3.66 -4.77 -2.41 -5.26 -.61 -2.22Z',bronze?GOLD:s.c2,.82);
      if(gt===6||gt===9||gt===11||gt===14||gt===17||gt===18)dr(plate?'M-4.4 -4.88L-1.83 -3.32 1.07 -5.17 .29 -1.22 -2.96 .52Z':'M-4.12 -1.33L-3.69 -4.39 .17 -2.77 .52 .04 -2.01 1.46Z',gt===18?drBone:frost?C:A,.88);
    }else if(part==='chest'){
      if(gt===5||gt===8||gt===11||gt===16){
        dr('M-.94 -2.22L3.81 -4.72 6.93 -3.74 8.36 -.28 6.14 2.58 4.28 .69Z',c2,.82);
        dr('M3.21 -2.32L6.04 -3.47 7.44 -.63Z',A,0)
      }else if(gt===6||gt===9||gt===12||gt===17||gt===18||gt===19){
        dr('M-.74 -.45L3.97 -6.11 5.12 -2.68 8.42 -4.37 7.68 -.18 8.86 .76 6.6 4.11Z',gt===18?drBone:frost?C:c2,.93);
        dr('M5.43 -1.02L7.23 -2.86 6.39 1.62Z',gt===18?c2:A,0)
      }
    }
  }
  const DARK4='rgba(10,6,14,.42)';

  // 披风随步幅、施法、高低摆动；独有团本披风继续使用原来的对象。
  function drCloak(K,s){
    const {G,shY,hipY,leg,sw,hw,mv,flut,t}=K;
    const wave=Math.sin(t*2.4),len=G.cape===1?.24:G.cape===2?.71:1;
    const trail=s.slot==='back'?(s.q===3?8.7:s.q===2?6.8:4.6)*(K.riding?.76:1):0;
    const dy=lerp(hipY+5,-3.45,len)-flut*4.8,dx=-hw-4.8-len*6.3-wave*1.6-trail-(mv*5.1+flut*3.9)*len;
    drPin(-sw*.63,shY+1.03,(Math.abs(dx)-sw*.63)/12,(dy-shY-1)/26);
    dr('M-.2 -.1L10 .3 7.08 10.86Q-1 21.63 -7.1 24.44L-7.34 22.8 -12 26 -11.28 22.02 -14.1 22.56Q-5.26 13 -5.06 4.54Z',G.capeCol,1.27);
    dr('M-.47 .91L2.06 4.35Q-5.7 18.95 -10.76 23.19L-9.56 19.9 -11.27 20.31Q-5.44 13.66 -4.58 4.72Z',seamShade,0);
    dr('M1.66 8.42Q.11 15.11 -6.89 20.86L-2.32 14.49Z',foldLight,0);
    if(s.slot==='back'&&s.q>=2){
      dr('M-4.43 5.52Q-3 13.8 -11.2 19.95L-7.85 19.24 -8.53 21.47 -2.02 12.9Z',s.c2,0);
      drLine('M-6.3 12.9L-4.92 16.41 -1.04 12.8',s.c3,1.11);
      if(s.q===3){
        drJewel(-4.1,12.44,.93,s.c4);
        if(!drFast)drLine('M-3.95 4.66Q-2.78 11.69 -11.97 20.58',s.hlit,.76)
      }
    }
    if(s.e>=4)drLine('M-10.83 23.89Q-3.37 13.68 2.86 12.52',s.rim,1.03);
    c.restore();
  }
  function drSilk(K,s){
    const {sw,hw,shY,hipY,t,mv,flut}=K;
    const sway=Math.sin(t*2.32)*1.5;
    drPin(-sw*.54,shY+4,.88+mv*.21,.98+flut*.12,-.06+sway*.047+flut*.38);
    dr('M.1 3.5Q-8.5 -4.47 -11.13 4.81Q-14 15.41 -22.64 14.52L-18.73 12.61 -21.95 10.42Q-15.5 11.07 -14.66 3C-13.28 -6.82 -5.62 -8.68 2.66 1.47Z',s.c2,1.09);
    dr('M-18.69 11.55Q-14.06 10.26 -13.8 4.4Q-13.6 11.79 -19.93 13.76L-16.88 12.31Z',s.rim,0);
    dr('M-11.95 .84Q-7.75 -7.45 .74 1.15Q-7.04 -4.07 -11.95 .84Z',s.hlit,0);c.restore()
  }
  function drChest(K,s,wy){
    const {k,e,c1,c2,c4,core:D,hlit:L,rim:A,tone:C}=s;
    const {sw,shY}=K, pal=s.fl==='pal',mid=e>=3,high=e>=5;
    drPin(0,shY,sw*.1,(wy-shY)/16);
    if(k==='plate'||k==='lamellar'){
      if(k==='plate'){
        dr('M-9.12 2L-1.95 3.36 1.79 2.44 5.1 3.63 8.04 2.04 8.41 8.46 2.24 12.52 -5.43 9.89 -9.41 6.78Z',c1,1.06);
        dr('M-8.31 3.18L-2.56 5.38 2.18 8.83 7.8 5.99 7.29 8.36 2.04 11.66 -5.53 9.01 -8.46 6.23Z',c2,0);
        dr('M-5.46 10.82L2.12 13.33 6.48 10.63 6.72 12.35 2.02 15.06 -5.57 13.63Z',D,0);
        dr('M-7.42 3.2L-.31 4.53 1.68 6.74 -1.21 6.92 -4.2 5.33 -2.57 7.6Z M3.45 5.33L7.48 3.7 6.33 5.29 4.53 6.09Z',L,0);
        if(e>1)dr('M-8 6.41L2.35 10.24 8.24 6.38 2.11 12.17Z',A,0);
        if(high&&pal)dr('M1.09 4.07L-3.56 3.54 -1 6.12 -3.1 6.05 .51 7.87 2.76 8 5.21 6.27 4.13 6.03 6.84 3.88 3.21 4.31Z',drBone,.74)
      }else{
        dr('M-9 2H9V9H-9Z',c2,0);
        dr('M-9.42 2L-3.83 4.07 2.1 5.43 7.39 2.22 7.81 7.24 2.21 9 -6.41 6.88Z M-8.12 7.29L2.07 10 7.36 7.86 6.84 11.78 1.92 13 -7.74 10.84Z',c1,.86);
        dr('M-3.27 5.14L-.18 5.89 .4 8.08 -2.61 7.16Z M3.45 5.87L6.55 4.36 6.88 6.66 3.35 7.57Z M-3.85 9.37L-.1 10.11 -.06 12.04 -3.63 10.93Z',L,0);
        if(mid)drLine('M-9 7.12L2.26 9.82 8.13 7.59M-7.82 11.76L2.25 13.38 6.51 12.21',A,.82)
      }
      if(mid&&!s.u&&!s.dk&&!drFast)drJewel(1.84,6.61,high?1.37:1.1,high?C:A,INK,pal?1:.86)
    }else if(k==='leather'||k==='duanda'){
      dr('M-8.83 .77L9 11.53 7.61 15.11 -9.71 4.53Z',c2,1.03);
      dr('M-8.01 3.28L8.07 12.74 6.65 13.16 -7.47 5.13Z',L,0);
      dr('M-8.1 12.66L8.5 3.67 9.99 6.66 -6 15.71Z',e<=1?c2:D,.91);
      if(mid)drLine('M-7.78 13.21L8.41 4.88',A,.91);
      dr('M-2.36 8.25L-.07 6.32 2.96 8.22 .92 11.1Z',e>=3?A:L,.72);
      if(high)dr('M-.67 8.4L.25 7.54 1.46 8.48 .66 9.71Z',C,0)
    }else {
      dr('M-7.01 1.69L2.25 7.93 6.63 .38 4.58 8.18 -2.6 15.92 -6.91 13.45Z',c2,0);
      dr('M-2.57 1.18L1.7 8.62 5.36 2.23Z',e<=1?L:drBone,.72);
      if(k==='hanfu'){
        dr('M-6.26 1.35L-3.31 1.67 3.64 9.48 1.36 11.83Z',e>=2?A:c2,.91);
        dr('M5.71 .21L8.23 4.07 -3.85 15.86 -6.2 13.13Z',e>=2?A:c2,.86);
        dr('M6.05 1.34L6.6 2.48 -4.57 14.15 -5.2 13.34Z',drLight,0)
      }else{
        dr('M-6.89 1.71L1.35 6.37 7.24 2.47 7.88 6.61 1.33 9.83 -7.5 5.45Z',mid?A:c2,.93);
        dr('M-6.9 2.8L1.71 7.31 7.63 3.51 6.78 4.85 1.62 8.46Z',drBone,0);
        if(mid&&!s.u)drJewel(1.53,9.35,1.09,high?C:c1)
      }
    }
    c.restore()
  }
  function drBelt(K,s,wy){
    const {k,e,c1,c2,c4,core:D,hlit:L,rim:A,tone:C}=s, east=k==='lamellar'||k==='hanfu';
    drPin(0,wy,K.hw*.14,.76+K.lim*.22);
    dr('M-7.12 -2.51L1.41 -1.86 6.91 -2.91 7.68 .17 1.38 1.63 -7.56 .78Z',east?(k==='lamellar'?RED:A):D,1);
    dr('M-6.87 -1.86L-.34 -1.35 -1.23 -.67 -6.86 -.82Z M3.04 -.92L6.37 -1.91 6.7 -.72 3 .22Z',L,0);
    if(e<=1)dr('M-.04 -.36L2.17 -1.87 3.73 .41 .77 1.07Z','#a38362',.86);
    else if(k==='hanfu'||k==='robe') {
      dr('M-2.22 -.44L-4.74 -2.91 -1.06 -2.69 1.57 -1.51 4.77 -2.24 3.66 .87 1.29 .73 -2.04 1.54Z',s.c1,.85);
      ell(.4,-.35,1.84,1.82,A,.8);if(!drFast)ell(.64,-.24,.88,.86,D,0)
    }else if(k==='leather'||k==='duanda'){
      dr('M-.88 -2.19L4.13 -2.68 3.57 .53 -.97 1.41Z',A,.78);
      dr('M.33 -1.3L3.14 -1.74 2.63 -.07 .08 .26Z',c2,0)
    }else {
      dr('M-1.93 -1.33L1.36 -3.46 4.31 -1.57 4.11 1.11 1.42 2.6 -1.56 .88Z',A,1);
      dr('M-.36 -.76L1.11 -2.19 3.1 -.67 1.52 1.67Z',D,0);
      if(e>=4)drJewel(1.44,-.31,.63,C,INK,.9)
    }
    c.restore();
    if(e>=3&&(k==='hanfu'||k==='lamellar')){
      drPin(K.hw*.53,wy,1,1,Math.sin(K.t*2.3)*.081+K.mv*.18);
      dr('M-1.43 -.69L1.26 -.88 2.06 6.82 .48 5.74 -.57 7.59Z',RED,.87);
      if(k==='hanfu')ell(.6,4.61,1.77,1.68,C,.9);c.restore()
    }
  }
  function drSleeve(K,P,s,far){
    const {lim,flut,t}=K,ex=P[2],ey=P[3],hx=P[4],hy=P[5],bx=P[0],by=P[1];
    // 袖角受重力影响。持杖手抬起时，衣褶从手腕垂下。
    const silk=s.k==='hanfu', sag=(silk?8.44:6.44)*lim+.75*Math.sin(t*2.6)-flut*1.3;
    const dir=hx>ex?1:-1, x0=ex-2.69*dir*lim,y0=ey-1.19*lim;
    c.beginPath();c.moveTo(bx,by-2.71*lim);c.quadraticCurveTo(ex,ey-2.32*lim,hx+1.1*dir,hy-2.42*lim);
    c.lineTo(hx-dir*.23,hy+3.54*lim);
    c.quadraticCurveTo(hx-2.43*dir,hy+sag,ex-3.3*dir,ey+sag*.89);
    c.quadraticCurveTo(x0,ey+sag*.53,bx-3.27*dir*lim,by+.86);c.closePath();fs(far?s.c1f:s.c1,1.06);
    poly([bx,by,ex,ey+lim,hx-dir,hy+1.2,hx-dir*2.6,hy+4.6,ex-dir*1.73,ey+sag*.69,ex,ey+sag*.37,x0,y0],seamShade,0);
    c.beginPath();c.moveTo(hx-dir*.89,hy+3.27*lim);
    c.quadraticCurveTo(hx-2.43*dir,hy+sag-1,ex-2.68*dir,ey+sag*.89-1.31);
    c.strokeStyle=s.rim;c.lineWidth=1.24;c.stroke();
  }
  /* 肩甲锚在上臂。每一系的六件防具共享底色和纹章，二阶再加一层镶边。
     最外侧的剪影朝向肩膀外缘，持弓时换到另一侧。 */
  function drSetShoulder(K,s,SH){
    const {c1:a,c2:b,c3:g,c4:j,fl}=s, high=s.weave===2;
    const side=SH[0]<0?-1:1, size=K.lim*(K.B.beard?.8:K.B.snake?.86:.98);
    drPin(SH[0]+side*.5,SH[1]+1.7,side*size,size,side*.07*K.mv*Math.sin(K.ph));
    if(fl==='war'){
      dr(high?'M-6 2L-5 -3 0 -5 5 -4 9 -7 8 -1 10 1 8 3 8 6 4 5 1 8 -5 6Z':'M-6 1L-4 -4 1 -6 4 -3 8 -4 8 2 6 6 2 7 -5 5Z',b,1.1);
      dr('M-5 0L-.4 -3 6 -1 7 3 2 5 -5 3Z',a,.8);
      dr('M-4.6 1.4L.2 -4.8 2.1 -1.4 4.6 -3.6 7 1.7 4.2 .1 3 2 0 -.9 -2 1Z',g,.72);
      dr('M-4 3L1 4 7 2 2 6Z',j,0)
    }else if(fl==='pal'){
      dr('M-3 3Q-3 -2 4 -3L12 -7 10 -2 12 -2 8 2 9 4 4 6Z',g,1);
      dr('M2 .5L10 -4.6 7 -.8 8 0 5.5 2Z',drBone,0);
      ell(-.1,.42,5.15,5.29,b,1);
      if(high)dr('M-5.5 0L-2 -1.95 .1 -5.75 2.25 -2 5.42 0 2 2 0 5.97 -2.18 2Z',g,.72);
      ell(.07,.06,high?2.05:2.9,high?2.1:2.9,j,.76);
      spark(.11,-.19,1.74,drLight)
    }else if(fl==='hun'){
      dr('M-5 1L-1 -3 6 -4 13 -7 10 -2.4 13 -3 9 1.7 10 2 6 5 2 4 -1 6 -4 5Z',a,1.06);
      dr('M-1 .5L11 -5 7 -.4 10 -1 5.6 2Z',high?drBone:g,0);
      dr('M-4.5 -1L.3 -3 5.24 -.4 2 5 -.5 6 -5 3Z',b,.9);
      drJewel(.15,1,1.32,j,g)
    }else if(fl==='rog'){
      dr('M-6 .5L-6 -4 -1 -2 5 -4 11 -6 8 -2 10 .1 7 2 8 5 4 4 -.8 7 -4 5Z',b,1.01);
      dr('M-5 -3L-.7 -.9 6 -3 3 1 -.9 5 -3 1Z',a,.85);
      dr('M-4 -.9L-1 0 -1.2 1.4Z M.25 1.2L1 -.13 4 -.95Z',j,0);
      drLine('M-4 2L-1 5 3 3 7 .1',g,1.18)
    }else if(fl==='mag'){
      dr(high?'M-6 -.3Q2 -4 4.4 -4Q11 -5.5 10 2.2Q6 -1.4 6 3L8 5 -1 6 -4 3Z':'M-5 -1L-2 -4 1 -3 5 -6 6 -2 10 -3 8.5 2 5 6 0 4 -5 5Z',b,1);
      dr('M-4 .1L-.3 -1.6 6 -1.3 4.1 4.2 0 3 -5 4Z',a,.78);
      if(high)dr('M-4 .8Q2 3 2 -.75Q2 -4.19 5.94 -3Q8.8 -2.35 8.1 0Q6.78 -2.05 5 -.44Q2 5 -4 .8Z',g,.53);
      else dr('M-.8 -.15L5 -4 4 -1 8 -2 4 3Z',g,.7);
      drJewel(.1,1,1.06,j)
    }else{
      dr('M-5 -2Q0 -5 4 -3L9 -4 7 .5 9 4 6 3 4 7 0 5 -4.5 6 -3 2Z',b,.98);
      dr('M-4 -.5Q3 -3 7 -2L5 .4 6 2.3 4.2 2.1 2.3 5 .3 3 -3.8 4Z',a,.71);
      dr('M-1 1Q4 -2 7.71 -5L6.4 -.85 8.24 -.6 4 2Z',drBone,.73);
      drJewel(-.95,.66,1.1,j,g)
    }
    if(s.weave===3){
      // 王庭肩甲的翼骨和护心星，远景只画剪影。
      dr('M3 -3L7 -9 13 -10 10 -6 13 -6 8 -1 5 1Z',b,.95);
      dr('M5 -3L8 -8 12 -9 9 -5 11 -5 7 -2Z',g,.56);
      if(!drFast)drJewel(5.67,-1.85,1.55,j,g);
    }
    if(high&&!drFast)drLine('M-3.5 4.86L-.4 6.68 4.5 5.11',s.hlit,.73);
    c.restore()
  }
  function drSetCrown(s,t){
    const high=s.weave===2, jewel=s.c4, edge=s.c3;
    // 王庭冠冕的尖拱、内嵌琉璃和晨星徽记。
    if(s.weave===3){
      dr('M-9 -6L-13 -15 -6 -11 -3 -17 1 -11 8 -14 6 -8 -2 -6Z',s.c2,1);
      dr('M-9 -8L-11 -13 -6 -10 -3 -15 0 -10 7 -13 5 -9 -2 -7Z',edge,.52);
      drJewel(-2.72,-9.84,2,jewel,s.c2);
      if(!drFast)spark(-2.7,-10,1.24,drLight);
      return;
    }
    // 接缝用各职业的徽记压住，不把装饰放在眼睛上。
    if(s.fl==='rog'){
      dr('M-10 -5L-14 -15 -5 -10 0 -8 -4 -5Z M3 -9L10 -14 10 -6 7 -7Z',s.c1,.97);
      dr('M-11 -12L-6 -9 -9 -8Z M7 -9L9 -12 9 -8Z',jewel,0)
    }else if(s.fl==='mag'){
      drPin(-8.4,-8.4,.88,.89,.075*Math.sin(t*2));
      dr(high?'M0 -1C-3 -7 -13 -8 -12 1Q-8 -2 -7 1Q-5 6 -.5 4Z':'M-1 -2L-8 -7 -7 -2 -13 -1 -9 2 -10 7 0 4Z',s.c2,.99);
      dr(high?'M-11 -.5Q-6 -9 -1 2Q-5 5 -7 -.4Q-4 1 -4 -1Q-7 -4 -11 -.5Z':'M-8 -1L-4 -1 -3 -4 -2 0 1 2 -4 3 -6 5 -6 2Z',edge,0);
      drJewel(.02,.1,1.22,jewel);c.restore()
    }else if(s.fl==='pri'){
      drPin(-8.23,-5.62,.93,1,.08*Math.sin(t*2));
      dr('M-2 -1L.42 -3 2 -1 .62 6 -1.27 9 -3 7Z',s.c1,.87);
      drLine('M-1 1L-1.32 6.5',edge,1.14);drJewel(0,-1,1.38,jewel);c.restore()
    }else if(s.fl==='hun'){
      drPlume(-6,-6.32,-.88+Math.sin(t*1.94)*.08,.9,high?1.45:1.1,jewel,edge)
    }else if(s.fl==='pal'){
      drWing(-7.12,-4.28,.9,drBone);
      ell(-7,-4.22,2.47,2.5,edge,.83);
      ell(-7,-4.22,1.42,1.41,jewel,.66)
    }
    if(high){
      drPin(-7.3,-5.05,.73,.76,.12*Math.sin(t*1.7));
      dr('M-1 -2L-7 -5 -6 -2 -9 -1 -5 1 -6 4 -1 2 2 0Z',edge,.93);
      drJewel(-1,.2,1.28,jewel);
      c.restore()
    }
  }
  function drShoulder(K,s,SH){
    if(s.weave && s.slot==='shoulder')return drSetShoulder(K,s,SH);
    const {k,e,c1,c2,c4,hlit:L,core:D,rim:A,tone:C}=s, pal=s.fl==='pal',ice=s.gt>=10&&s.gt<15;
    const large=K.B.snake||K.B.beard,heavy=s.mat==='plate',cloak=s.mat==='cloth';
    const px=SH[0]-(large&&heavy?-.46:.84),py=SH[1]+(large&&heavy?2.72:1.57);
    let z=K.lim*(e<=1?.76:e===2?.82:e===3?.88:e===4?.94:1);
    if(large)z*=heavy?.82:cloak?.8:.91;
    if(s.u&&UPAUL[s.u]){
      drPin(px,py,z,z);
      dr('M-6.41 -1.24L-8.84 -4.3 -8.59 -.3 -11.33 1.28 -8 2.06 -8.17 5.53 -4.88 4.4 -3.5 7.38 -.97 5.51 4.94 5.36 5.72 .47Z',c2,1.03);
      dr('M-9.49 1.23L-7.13 .64 -6.38 2.16 -6.83 4.22 -5.22 2.68 -2.66 4.96 -3.73 5.9 -4.58 3.61 -7.23 4.52 -6.87 1.81Z',A,0);c.restore();
      if(large){
        c.save();c.translate(px,py);c.scale(.84,.84);c.translate(-px,-py);
        UPAUL[s.u](s,K,px,py);c.restore()
      }else UPAUL[s.u](s,K,px,py);
      return
    }
    drPin(px,py,z,z);
    if(s.u==='shell'){dr('M-3 2L-10 -1 -12 -7 -8 -6 -7 -11 -3 -7 -2 -12 2 -8 2 -2Z',c1,1.05);dr('M-9.5 -2L-11 -5.56 -6.83 -3 -5.93 -8.15 -4.66 -4 -2.12 -3.63 -.71 -9.23 1 -5.91 .02 -1.08Z',A,0)}
    if(s.u==='zhuhuai'){drHorn(-2,.4,.96,.89,drBone,c2);drHorn(1,-1,.74,.74,drBone,c2)}
    drCrest(s,'chest',K.t);
    if(heavy){
      if(e>=5&&!s.u){
        if(pal)drWing(1.27,.33,.72,L);
        else if(ice)dr('M-5.33 2.18L-10.72 -2.21 -10.33 -6.32 -8.21 -4.33 -7.8 -9.18 -3.2 -5.89 -1.63 -8.63 .74 -1.43Z',C,1.11);
        else drHorn(-.44,-.65,.76,.61,s.alt?drBone:A,c2)
      }
      if(e>=2)dr('M-6.71 .46L4.7 .54 5.85 4.47 2.14 6.72 -2.04 5.19 -6.6 5.92 -5.86 3.48Z',c2,1);
      dr(k==='plate'?'M-7 2.54L-6.38 -1.63 -2.89 -4.94 2.11 -4.73 5.88 -2.16 5.82 1.06 2.47 4.38 -2.35 2.76Z':'M-7.23 -1.12L-3.87 -4.17 1.54 -5.18 6.13 -2.79 5.18 1.33 2.98 4.76 -1.78 3.28 -6.59 4.31Z',c1,1.05);
      dr('M-6.28 1.79L-3.34 -.18 2.33 1.61 5.19 -.56 5.07 .96 2.36 3.67 -2.15 2.14Z',e>=2?A:c2,0);
      dr('M-5.17 -.73L-2.49 -4.24 2.06 -4.07 4.21 -2.57 .64 -2.6 -1.92 -2.28Z',L,0);
      if(e>=3) {
        if(k==='lamellar'){
          dr('M-3.64 -1.76L.32 -.19 3.54 -2.97 3.11 -.14 .91 2.06 -1.72 1.21Z',D,0);
          dr('M-2.68 -.69L-.52 .27 -1.39 .68Z M1.09 .04L2.59 -1.2 2.41 -.31Z',drBone,0);
          dr('M-.84 1.26L1.81 1.16 .6 2.93Z',A,.54)
        }else if(pal) {
          dr('M-2.41 -.88L-.78 -1.54 .13 -3.19 .99 -1.84 2.87 -1.43 1.16 -.25 .52 1.64 -.21 -.09Z',e>=5?C:A,.64)
        }else if(s.gt===6||s.gt===9){
          dr('M-2.32 -2.3L1.74 -1.72 3.11 -2.18 .92 .94 -2.56 .21Z',D,.76);
          dr('M-1.97 -.85L1.92 -1.36 -.2 .49Z',A,0)
        }else drJewel(.46,-.8,.84,e>=5?C:c2)
      }
    }else if(cloak){
      if(e>=3)dr('M-5.83 -1.26Q-4.44 -5.31 .32 -4.85Q5.16 -4.02 5.94 .48L4.13 2.74 .11 4.16 -3.82 1.62 -5.82 2.64Z',c2,1);
      dr('M-4.5 -.14Q-2.4 -4.74 .28 -3.69L4.94 -.92 4.56 2.61 2.93 1.35 -.15 2.43 -3.87 .48Z',c1,.92);
      dr('M-3.23 -.94Q.11 -4.61 3.92 -.82L1 -1.39Z',L,0);
      if(e>=3){
        if(k==='hanfu'){
          dr('M-3.66 -1.06Q-2.16 -3.22 -.51 -1.24Q.74 -3.83 2.07 -1.02Q4.08 -1.22 3.16 .52L.44 1.9Z',A,.68);
          if(!drFast)ell(.04,-.23,.7,.7,C,0)
        } else if(s.fl==='pri')ell(.06,-.08,1.66,1.66,A,.86);
        else drJewel(.05,.08,.88,A)
      }
    }else{
      if(e>=3){
        dr('M-6.94 -.76L-7.7 -4.74 -5.28 -3.07 -4.41 -6.12 -1.81 -3.94 1.56 -5.33 4.1 -2.06 6.25 .57 3.63 -.1 1.04 3.67 -2.73 1.8 -6.99 4.38 -6.41 1.18 -8.34 1.8Z',ice?drBone:s.fl==='rog'?D:c2,1);
        dr('M-6.53 -2.56L-4.68 -1.68 -4.66 -4.7 -.27 -1.36 -4.98 1.83Z',ice?'#accbdc':L,0)
      }
      dr('M-4.65 -.51L-.18 -3.93 4.37 -.89 4.22 3.57 1.11 5.24 -3.94 2.64Z',c1,1);
      dr('M-3.74 1.21L1.26 3.44 3.86 1.41 3.82 3.16 1.15 4.42 -3.43 2.33Z',A,0);
      dr('M-.13 -3.1L2.68 -1.05 -.9 -.83 -2.88 -.66Z',L,0);
      if(e>=2)ell(.16,.54,1.2,1.2,A,.7)
    }
    c.restore()
  }
  function drSkirt(K,s,wy,sway,fl,hem){
    const {hw}=K,a=hw*1.73+sway+fl,b=-hw*1.92+sway-fl;
    poly([-hw*.41,wy,b+.21,hem,b+hw*.83,hem-.1,-hw*.64,hem-3.11,-hw*.91,hem-3.76,-hw*.17,wy],s.c2,0);
    poly([hw*.56,wy,a-2.92,hem-.67,a,hem-.61,a-1.42,hem-3.28,hw*.71,wy],s.hlit,0);
    if(s.e>=2){
      c.beginPath(); c.moveTo(b,hem-2.05);c.quadraticCurveTo(hw*.07+sway,hem+.98,a,hem-2.25);
      c.strokeStyle=s.rim;c.lineWidth=s.e>=4?2.1:1.4;c.stroke();
    }
    if(s.e>=4&&!s.u&&!drFast)drJewel(-hw*1.12+sway*.79-fl*.73,hem-4.27,.82,s.rim,INK,.88);
  }
  function drPanel(K,s,px,py){
    const x=px(.51,.52),h=py(1)-py(0);
    poly([px(.09,.04),py(.04),px(.55,.34),py(.34),px(.34,.94),py(.94),px(.09,.91),py(.91)],s.c2,0);
    poly([px(.57,.21),py(.21),px(.89,.85),py(.85),px(.65,.84),py(.84)],s.hlit,0);
    if(!s.u){
      lineC(px(.75,.06),py(.06),px(.94,.96),py(.96),s.rim,s.e>=3?1.46:.93);
      if(s.e>=3){
        if(s.E||s.fl==='pri'){
          lineC(px(.45,.12),py(.12),px(.47,.78),py(.78),s.rim,1.1);
          ell(x,py(.51),1.87,1.89,s.tone,.86)
        }else {
          drPin(x,py(.53),Math.min(1.25,h*.089));
          dr('M-2.53 -.1L-.86 -.92 .03 -3.78 .92 -1 2.33 -.29 .69 .56 .07 3.41 -.81 .66Z',s.rim,.67);c.restore()
        }
      }
    }
  }
  function drWings(K,s,wy){
    const {hw,leg,mv,ph}=K;
    for(let d of [-1,1]){
      drPin(d*hw*.79,wy,d*hw*.15,leg*.089,Math.sin(ph+1.03)*mv*.12);
      dr('M-3 1L1 -2 4.7 1.67 6.41 4.23 4.07 4.08 6.13 7.63 -.17 6.57Z',s.c2,.94);
      dr('M3.26 4.25L4.74 6.44 .06 5.89 2.08 4.68Z',s.c3,0);
      c.restore()
    }
  }
  function drFauld(K,s,wy) {
    const {hw,leg,mv,ph,lim}=K,heavy=s.mat==='plate',e=s.e, East=s.E;
    const len=(heavy?(East?.58:.51):.48)*leg;
    for(let d of [-1,1]){
      drPin(d*hw*.51,wy,d*hw*.142,len*.125,Math.sin(ph+d*.47)*mv*.17);
      dr(heavy?'M-3.62 -.4L2.94 -.26 5.25 6.9 1.63 8.49 -4.6 7.32Z':'M-3 .03L3.16 -.22 5.42 8.22 2.31 6.89 -.43 8.97 -3.68 7.11Z',s.c1,.99);
      dr('M-3.17 .83L-1.88 2.38 -1.02 5.15 3.61 5.9 4.3 7.11 -3.11 6.34Z',s.c2,0);
      dr('M-.25 .41L2.19 .12 3.28 4.39 .85 3.21Z',s.hlit,0);
      if(e>=2)dr('M-3.12 5.08L1.55 6.32 4.03 5.36 4.43 6.69 1.48 7.52 -3.55 6.54Z',s.rim,0);
      drCrest(s,'fauld',K.t);
      if(East&&e>=1)drLine('M-2.93 3.05L3.37 3.25',s.core,.69);
      c.restore()
    }
    if(e>=3) {
      drPin(.13*hw,wy,hw*.128,len*.13,Math.sin(ph)*mv*.09);
      dr(heavy?'M-3.76 -.05L4.22 -.14 3.56 6.08 .16 9 -3.69 6.16Z':'M-2.82 -.12L3.3 -.17 2.55 7.57 .1 6.06 -2.61 8.66Z',s.c2,.91);
      dr('M-2.77 2.59L.15 4.24 2.83 2.33 2.41 5.14 .02 6.78 -2.71 5.08Z',s.rim,0);
      c.restore()
    }
    if(s.u==='zhuyan')fur(-hw,wy+.4,hw,wy+.4,6,3,s.c3,0,1,.9);
    if(s.th&&!s.u)legTheme(K,s,-hw*.95,hw*.95,wy+.8,wy+len);
    deco(s,'flap',s,K,wy,len)
  }

  function drGrip(K,A,far,s){
    const metal=s&&s.mat==='plate',leather=s&&s.mat==='leather',bare=!s||s.u==='scav';
    const col=bare?(far?sh(K.B.skin,.8):K.B.skin):far?s.caf:s.ca;
    const z=K.lim*(bare?.86:metal?1.07:leather?.98:.9)*(far?.94:1);
    const ang=Math.atan2(A[5]-A[3],A[4]-A[2]);
    drPin(A[4],A[5],z,z,ang*.36);
    if(!far&&s)drCrest(s,'fist',K.t);
    if (drFast && far && !bare && !s.u){
      dr('M-3.02 -.14L-1.96 -3 1.3 -3.63 3.42 -.61 1.09 3.17 -2.55 2.04Z',col,1.09);
      c.restore();return
    }
    if(metal){
      dr('M-3.56 -.99L-2.23 -3.12 1.12 -3.64 3.37 -1.7 3.44 .28 2.32 2.62 -.73 3.02 -3.34 1.41Z',col,1.05);
      dr('M-2.86 -.77L-.93 .66 2.86 -.61 1.83 2.1 -.8 2.51 -2.76 1.09Z',s.core,0);
      if(!far&&!drFast)dr('M-1.3 -2.81L.76 -3.07 2.54 -1.5 .53 -1.83 -.97 -.71Z',s.hlit,0);
      dr('M-3.44 -.68L-2.57 -2.27 -.29 -2.76 .34 -.99 -.92 .19Z',col,.72);
      if(!far&&s.e>=3&&!s.u)dr('M.24 .76L2.79 -.13 2.06 1.31 .47 1.81Z',s.rim,0);
    }else{
      dr('M-3.24 -.56Q-3.26 -3.22 -.98 -3.41Q1.14 -4.14 2.76 -1.91L3.39 -.52 2.26 2.27Q.2 4.44 -2.89 1.57Z',col,1.13);
      dr('M-2.81 -.1Q-.43 2.39 2.73 -.69L1.95 1.94Q.28 3.52 -2.33 1.26Z',seamShade,0);
      if(!far&&!drFast)dr('M-1.67 -2.37Q.3 -3.67 1.81 -2L-.24 -1.75Z',foldLight,0);
      dr('M-3.29 -.57Q-3.84 -2.46 -1.11 -2.17L.06 -.7 -.99 .54Z',col,.77);
      if(s&&s.u==='scav')dr('M-3.12 -1.46L-1.63 -2.49 2.51 .76 1.36 2.4Z',s.ca,.52);
      if(leather&&s.e>=3&&!s.u)drLine('M.43 1.17L2.61 -.06',s.rim,.8);
    }
    c.restore();
  }
  function drBracer(K,A,far,s) {
    const x=A[4],y=A[5],a=Math.atan2(y-A[3],x-A[2]),z=K.lim;
    const len=Math.min(10.8,Math.max(4.8,Math.hypot(y-A[3],x-A[2])));
    const metal=s.mat==='plate',cloth=s.mat==='cloth',e=s.e,col=far?s.caf:s.ca;
    if(drFast&&far)return;
    drPin(x,y,len*.128,z,a);
    if(metal){
      dr('M-8.14 -3.52L-6.77 -4.36 -2.25 -3.34 -.67 -1.21 -1.66 2.62 -6.74 4.14 -8.39 3.44Z',col,1.08);
      dr('M-7.51 2.62L-5.52 .5 -2.14 .31 -1.96 2.02 -6.62 3.44Z',s.core,0);
      if(!far)dr('M-6.34 -3.56L-2.36 -2.77 -1.7 -1.76 -4.33 -1.96 -6.91 -.33Z',s.hlit,0);
      if(e>=3)dr('M-8.61 -4.09L-6.69 -4.64 -5.71 -.41 -6.88 4.11 -8.37 3.65 -7.25 -.2Z',s.rim,.78);
    }else if(cloth){
      dr('M-6.73 -2.69L-1.44 -2.53 -.71 1.98 -4.86 3.2 -6.81 2.85Z',col,.98);
      dr('M-6.13 1.77L-2.81 -.16 -1.82 1.42 -4.53 2.59Z',s.c2,0);
      dr('M-5.06 -3.18L-3.34 -2.93 -3.23 3.11 -5.23 3.22Z',s.rim,.66)
    }else{
      dr('M-8.22 -1.91L-6.13 -3.78 -1.47 -2.33 -.86 2.43 -6.68 3.35 -8.02 1.73Z',col,1.05);
      dr('M-7.34 -1.33L-6.31 -3.14 -4.36 -1.91 -3.34 1.87 -5.5 2.96Z',s.c2,0);
      if(e>=2)drLine('M-6.93 -2.67L-3.91 2.59M-3.21 -2.19L-5.89 2.71',s.rim,.91);
    }
    c.restore()
  }
  function drKnee(K,s,P,far){
    if((drFast&&s.e>1&&!s.u)||s.e<1&&!s.u)return;
    const metal=s.mat==='plate',z=K.lim*(metal?.95:.82);
    drPin(P[2]+.27,P[3],z,z,(P[2]-P[4])*.054);
    dr('M-3.4 -1.17L-1.83 -3.31 1.58 -3.15 3.61 -1.19 3.23 1.71 .87 3.08 -2.85 2.26Z',far?s.c1f:s.c1,1.01);
    dr('M-2.53 -1.85L-.38 .63 2.81 .48 1.02 2.33 -2.33 1.62Z',s.core,0);
    if(s.e>=3)dr('M-1.98 -2.06L1.14 -2.53 2.51 -1.44 .33 -.68Z',metal?s.hlit:s.rim,0);
    c.restore();
  }
  function drSabatons(K,s,P,far) {
    const col=far?s.caf:s.ca,plate=s.mat==='plate',cloth=s.mat==='cloth',e=s.e;
    const ankle=P[5]-3.24*K.lim,k=plate?.16:cloth?.61:.37;
    const ax=lerp(P[2],P[4],k),ay=Math.min(lerp(P[3],P[5],k),ankle-.82);
    if((!drFast||plate)&&(!cloth||e>=3)){
      const a=Math.atan2(P[4]-ax,ankle-ay);
      const h=Math.max(2.2,Math.hypot(P[4]-ax,ankle-ay));
      drPin(P[4],ankle,K.lim,h*.172,-a);
      dr('M-3.18 .68L-3.61 -5.18 -.34 -6.12 3.64 -5.69 2.63 1.72Z',col,1.07);
      dr('M-2.92 -4.63L-1.25 -5.01 .87 .45 -2.82 .17Z',s.core,0);
      if(e>=2)dr('M-3.51 -5.97L-.18 -6.71 3.67 -6.18 3.83 -4.42 .1 -4.92 -3.31 -4.24Z',s.rim,.88);
      if(!far&&!drFast)dr('M.71 -3.87L2.87 -3.71 2.37 -.86Z',s.hlit,0);
      c.restore()
    }
    drToe(K,s,P,far,col,plate?.54:0,s.E&&(cloth||e>=4&&!plate));
  }
  function drToe(K,s,P,far,col,big,up) {
    const metal=s&&s.mat==='plate',cloth=s&&s.mat==='cloth',z=K.lim;
    const yscale=Math.min(1.28,.65+.39*z),width=(metal?1.09:cloth?.94:1)*(.31+.69*z);
    const lift=Math.max(0,Math.min(1,(-P[5]-K.bob)/(K.lim+2.85)));
    drPin(P[4],P[5],width,yscale,lift*Math.max(-.38,Math.min(.38,(P[2]-P[4])*.087)));
    if(!s){
      dr('M-2.72 -4.41L1.51 -4.51Q1.78 -3.34 3.67 -3.18Q6.53 -2.93 5.74 -.38L-2.94 -.41Z',col,1.11);
      dr('M-3.11 -1.13L5.87 -1.16 5.39 .17 -2.9 -.08Z','#61402c',.79);
      drLine('M-.4 -4.21L1.45 -1.27',INK,1.12);
      c.restore();return
    }
    dr(up?'M-3.53 -.37L-3.21 -5.67 1.89 -5.92Q3.68 -2.16 7.76 -5.62Q7.77 -.73 4.22 -.19Z':metal?'M-3.48 -.56L-3.42 -5.87 1.71 -6.61 3.32 -4.62 6.21 -3.61 6.91 -.62Z':'M-3.63 -.52L-3.05 -5.18Q-.85 -6.64 2.07 -5.25Q2.56 -4.26 4.83 -3.84Q6.71 -3.12 6.66 -.67Z',col,1.08);
    dr('M-2.84 -2.51L-2.32 -4.63 -1.17 -3.28 3.86 -1.85 2.66 -.81 -2.71 -.93Z',s.c2,0);
    dr('M-3.46 -1.83L-.61 -1.52 6.83 -1.78 6.22 -.16 1.11 .09 -3.27 -.26Z',s.core,.8);
    if(drFast&&far) { c.restore(); return; }
    drCrest(s,'foot',K.t);
    if(metal){
      dr('M.89 -3.89L2.42 -5.22 5.96 -3.23 6.08 -2.22 1.34 -2.38Z',far?col:s.hlit,.71);
      dr('M-3.97 -5.41L-.52 -5.78 .72 -4.36 -3.24 -3.51Z',s.e>=2?s.rim:s.c2,.71)
    }else{
      if(!far)dr('M-1.24 -5.22L1.13 -5.63 4.43 -3.17 3.37 -2.91Z',s.hlit,0);
      drLine('M-3.1 -3.64L.68 -4.46 1.44 -2.49',s.rim,1.03);
      if(up)dr('M4.05 -2.17L6.93 -4.2 6.53 -2.42Z',s.rim,0)
    }
    c.restore()
  }

