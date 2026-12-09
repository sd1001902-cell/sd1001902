/* ================= 契斗：八位御魂师（工笔半身像，第二版） =================
   240×320 竖幅。按真人比例画：头顶 y≈56，下巴 y≈139，肩宽约两个半头，袍子到底。
   画法：Path2D 写 SVG 路径（对称的画一半再翻过去），铁线描勾边，矿物色平涂加一点晕染，
   交领右衽（领口是“y”字），领缘一道彩边；宽袖垂下来，衣纹用细长线。
   手：要么拢在袖子里，要么从袖口伸出来握着东西。 */
const HERO = (() => {
  const cache = {}, TAU = Math.PI * 2, INK = '#24170f';
  let SEED = 5; const R = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; }, rr = (a, b) => a + R() * (b - a);
  const PC = {}; const PD = d => PC[d] || (PC[d] = new Path2D(d));
  function F(g, d, fill, line, lw) { const p = typeof d === 'string' ? PD(d) : d; if (fill) { g.fillStyle = fill; g.fill(p); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1.2; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); } return p; }
  function L(g, d, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(PD(d)); }
  const mir = (g, f) => { f(); g.save(); g.translate(240, 0); g.scale(-1, 1); f(); g.restore(); };
  const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const rad = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const clip = (g, d, f) => { g.save(); g.clip(PD(d)); f(); g.restore(); };

  /* ---------- 身子：袍、交领、腰带、衣纹 ---------- */
  const BODY = 'M106,147 C93,153 72,158 57,166 C41,175 33,192 31,214 L19,320 L221,320 L209,214 C207,192 199,175 183,166 C168,158 147,153 134,147 Z';
  const ARM_L = 'M31,214 C33,192 41,175 57,166 C61,180 63,196 63,210 C61,246 59,284 57,320 L19,320 Z';
  function neck(g, o) {
    F(g, 'M108,118 C110,132 109,142 105,150 L135,150 C131,142 130,132 132,118 Z', o.skin, INK, 1);
    F(g, 'M108,126 C113,135 127,135 132,126 L132,136 C126,142 114,142 108,136 Z', 'rgba(150,90,60,.28)');
  }
  function robe(g, o) {
    const r = o.robe;
    F(g, BODY, lin(g, 0, 150, 0, 320, [[0, r.lt || r.c], [.35, r.c], [1, r.d]]));
    // 两只袖子暗一点，和身子分开
    mir(g, () => F(g, ARM_L, 'rgba(20,10,0,.13)'));
    if (r.pat) clip(g, BODY, () => r.pat(g));
    // 肩头一点亮
    mir(g, () => F(g, 'M60,168 C72,161 92,156 104,152 C92,160 76,168 64,180 Z', 'rgba(255,255,255,.14)'));
    // 中衣（白）露在 V 里
    F(g, 'M105,147 L135,147 L121,182 Z', o.inner || '#f2ead8');
    L(g, 'M108,147 L121,176 L132,147', 'rgba(150,130,100,.7)', 1);
    // 底下那片的领缘（左边，露一小段）
    L(g, 'M101.5,148 L116.5,182', r.trim, 9); L(g, 'M97,150 L112,184', INK, .9); L(g, 'M106,147 L121,180', INK, .9);
    // 压在上面那片：从右领口斜到左下
    const OUT = 'M134,147 C124,170 108,205 86,262';
    g.save(); g.translate(5, 2); L(g, OUT, r.trim, 10); if (r.trim2) { g.setLineDash([2.4, 3]); L(g, OUT, r.trim2, 2.2); g.setLineDash([]); } g.restore();
    L(g, OUT, INK, 1.1); g.save(); g.translate(10, 4); L(g, OUT, INK, .9); g.restore();
    // 腰带
    if (o.belt !== 0) {
      const by = o.beltY || 270;
      clip(g, BODY, () => { F(g, `M50,${by} C90,${by + 6} 150,${by + 6} 190,${by} L191,${by + 15} C150,${by + 21} 90,${by + 21} 49,${by + 15} Z`, o.beltC || '#3a2418', INK, 1); L(g, `M52,${by + 7.5} C90,${by + 13} 150,${by + 13} 188,${by + 7.5}`, o.beltLine || 'rgba(220,180,100,.55)', 1.2); });
      // 结与垂带
      F(g, `M114,${by + 2} C118,${by - 3} 124,${by - 3} 128,${by + 2} C130,${by + 9} 126,${by + 16} 121,${by + 16} C116,${by + 16} 112,${by + 9} 114,${by + 2} Z`, o.beltC || '#3a2418', INK, 1);
      F(g, `M116,${by + 15} C114,${by + 30} 112,${by + 42} 111,320 L119,320 C119,${by + 40} 120,${by + 28} 121,${by + 16} Z`, o.sash || r.trim, INK, .9);
      F(g, `M122,${by + 16} C124,${by + 30} 127,${by + 42} 130,320 L137,320 C134,${by + 40} 130,${by + 28} 126,${by + 15} Z`, o.sash || r.trim, INK, .9);
    }
    // 衣纹：袖子、胸前、下摆，长而细
    const fold = r.fold || 'rgba(30,15,5,.42)';
    mir(g, () => {
      L(g, 'M48,186 C44,214 40,250 34,300', fold, 1); L(g, 'M56,196 C54,230 50,266 46,316', fold, .8);
      L(g, 'M63,210 C61,246 59,284 57,320', 'rgba(20,10,0,.55)', 1.1);
      L(g, 'M72,190 C74,214 74,236 72,262', fold, .8);
    });
    L(g, 'M150,182 C154,206 156,232 156,262', fold, .9); L(g, 'M162,176 C168,204 170,232 170,262', fold, .8);
    L(g, 'M96,214 C100,232 102,248 102,264', fold, .8);
    F(g, BODY, null, INK, 1.3);
  }
  // 两只袖子从两边折到身前，袖口对着袖口
  function foldedSleeves(g, o) {
    const r = o.robe, fold = r.fold || 'rgba(30,15,5,.42)';
    mir(g, () => {
      const S = 'M57,212 C70,226 92,236 113,239 C118,250 118,264 114,274 C108,296 92,312 70,310 C54,306 46,282 49,256 C50,238 53,224 57,212 Z';
      F(g, S, lin(g, 50, 0, 118, 0, [[0, r.d], [.5, r.c], [1, r.lt || r.c]]), INK, 1.2);
      L(g, 'M62,236 C76,248 92,254 108,256', fold, .9); L(g, 'M58,256 C70,272 86,280 104,282', fold, .9); L(g, 'M60,280 C70,294 84,300 98,300', fold, .8);
      F(g, 'M113,239 C121,244 123,268 114,274 C109,268 108,246 113,239 Z', r.trim, INK, 1);
      F(g, 'M115.5,244 C120,250 120,264 115.5,269 C113,262 113,250 115.5,244 Z', 'rgba(30,10,0,.7)');
    });
  }
  // 一只手（看的人右边）抬到胸前握住竖着的东西：大臂贴着身子，小臂斜着往里往上，宽袖口从小臂底下垂下去
  function armR(g, o, hx = 176, hy = 232) {
    const r = o.robe, fold = r.fold || 'rgba(30,15,5,.42)';
    const ex = 200, ey = 268, ux = hx + 11, uy = hy - 4, dx = hx - 4, dy = hy + 13;
    const D = `M183,168 C200,178 210,198 211,224 C212,246 210,262 ${ex + 4},${ey + 6} C${ex - 4},${ey + 22} ${dx + 8},${dy + 54} ${dx - 10},${dy + 66} C${dx - 22},${dy + 58} ${dx - 18},${dy + 30} ${dx},${dy} L${ux},${uy} C${ux + 10},${uy + 10} ${ex - 2},${ey - 30} 196,224 C194,204 190,186 183,168 Z`;
    F(g, D, lin(g, 150, 0, 212, 0, [[0, r.lt || r.c], [.6, r.c], [1, r.d]]), INK, 1.2);
    L(g, `M${ex + 2},${ey} C${ex - 8},${ey + 16} ${dx + 6},${dy + 44} ${dx - 8},${dy + 56}`, fold, .9);
    L(g, `M${dx + 2},${dy + 10} C${dx - 8},${dy + 22} ${dx - 10},${dy + 38} ${dx - 6},${dy + 50}`, fold, .8);
    L(g, 'M204,214 C206,232 206,248 202,262', fold, .8);
    F(g, `M${dx - 3},${dy + 2} C${dx + 2},${dy - 6} ${ux - 4},${uy - 10} ${ux + 4},${uy - 4} L${ux + 1},${uy + 4} C${ux - 6},${uy - 1} ${dx + 3},${dy + 3} ${dx + 1},${dy + 9} Z`, r.trim, INK, 1);
  }
  // 握拳（握着竖杆）：x,y 是拳心
  function fist(g, o, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    F(g, 'M-8,-7 C-4,-11 6,-11 9,-7 C11,-2 11,6 8,9 C4,12 -4,12 -8,9 C-11,4 -11,-3 -8,-7 Z', o.skin, INK, 1.1);
    L(g, 'M-7,-2 C-2,-3 4,-3 8,-2', 'rgba(60,30,15,.7)', .9); L(g, 'M-7,3 C-2,2 4,2 8,3', 'rgba(60,30,15,.7)', .9); L(g, 'M-6,7.5 C-2,7 3,7 7,7.5', 'rgba(60,30,15,.6)', .8);
    F(g, 'M-9,-6 C-6,-12 2,-13 6,-10 C3,-8 -2,-7 -6,-3 Z', o.skin, INK, 1);
    g.restore();
  }

  /* ---------- 头 ---------- */
  const FACE_M = 'M95,92 C94,106 97,120 104,129 C109,135 114,139 120,139 C126,139 131,135 136,129 C143,120 146,106 145,92 C145,76 134,66 120,66 C106,66 95,76 95,92 Z';
  const FACE_F = 'M96,92 C95,106 98,118 105,127 C110,133 115,136.5 120,136.5 C125,136.5 130,133 135,127 C142,118 145,106 144,92 C144,77 133,67 120,67 C107,67 96,77 96,92 Z';
  function face(g, o) {
    const f = o.sex === 'f', FACE = f ? FACE_F : FACE_M, sk = o.skin;
    // 耳朵
    mir(g, () => { F(g, 'M96,98 C90,95 87,101 89,108 C90,114 93,117 97,116', sk, INK, 1); L(g, 'M94,101 C91,103 92,108 94,111', 'rgba(120,60,40,.5)', .8); });
    F(g, FACE, sk);
    // 晕染：两颊淡红、眼窝一点、三白留亮
    clip(g, FACE, () => {
      mir(g, () => F(g, FACE, rad(g, 105, 115, 1, f ? 13 : 12, [[0, f ? 'rgba(236,120,110,.42)' : 'rgba(210,120,90,.28)'], [1, 'rgba(236,120,110,0)']])));
      F(g, FACE, rad(g, 120, 86, 1, 16, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]));
      F(g, FACE, rad(g, 120, 132, 1, 8, [[0, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]));
      F(g, 'M93,60 L147,60 L147,96 C140,90 128,88 120,88 C112,88 100,90 93,96 Z', 'rgba(120,70,40,.08)');
      F(g, FACE, lin(g, 95, 0, 145, 0, [[0, 'rgba(140,80,50,.16)'], [.25, 'rgba(140,80,50,0)'], [.75, 'rgba(140,80,50,0)'], [1, 'rgba(140,80,50,.16)']]));
    });
    F(g, FACE, null, INK, 1.15);
    // 眉
    const brow = o.brow === 'sword' ? 'M113.5,94 C108,90.6 101,89.4 95.5,91.4 C101,88.2 108.5,88.6 114,92.2 Z'
      : o.brow === 'thick' ? 'M113.5,94.5 C108,90.6 101,89.6 95.5,92.2 C100.5,87.8 108.5,87.8 114.2,92 Z'
        : 'M113.4,93.6 C108,90.4 101,90 94.5,92.6 C100.5,89.4 108,89.4 113.6,92.6 Z';
    mir(g, () => F(g, brow, o.browC || '#2a1c14'));
    // 眼：丹凤眼，外眼角往上挑
    mir(g, () => {
      const E = 'M113.6,102 C110,98.6 104,98 98.6,100 C103.6,103.6 110,104.2 113.6,102 Z';
      F(g, E, '#fbf6ea');
      clip(g, E, () => { F(g, 'M0,0', null); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(106.2, 101.2, 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(105.3, 100.2, .8, 0, TAU); g.fill(); });
      L(g, 'M113.6,102 C110,98.4 104,97.8 98.6,100 L96.6,99', INK, f ? 1.7 : 1.5);
      L(g, 'M113,103 C109,104.4 103.6,103.8 99.6,101.2', 'rgba(60,30,20,.55)', .7);
      L(g, 'M112,99.2 C108.6,96.6 103.6,96.2 99.6,98.2', 'rgba(60,30,20,.38)', .7);
    });
    // 鼻
    L(g, 'M115.4,99 C114.6,105 114.2,110 115.2,113.4', 'rgba(110,60,40,.45)', .8);
    L(g, 'M115.2,115 C117.2,117.4 122.8,117.4 124.8,115', INK, 1.05);
    mir(g, () => L(g, 'M115.6,112.6 C113.6,113.6 113.8,116.2 116.2,116.6', 'rgba(60,30,20,.75)', .9));
    // 嘴
    if (f) {
      F(g, 'M115.4,125.6 C117.4,123.8 119,124.4 120,125 C121,124.4 122.6,123.8 124.6,125.6 C122,126.6 118,126.6 115.4,125.6 Z', '#b8332a');
      F(g, 'M116.4,126 C118,129 122,129 123.6,126 Z', '#cc4a3a');
      L(g, 'M115.6,125.7 C118,126.4 122,126.4 124.4,125.7', '#5a1810', .8);
    } else {
      F(g, 'M114,126 C117,124.6 119,125.2 120,125.6 C121,125.2 123,124.6 126,126 C122.6,127.2 117.4,127.2 114,126 Z', 'rgba(180,80,60,.55)');
      L(g, 'M113.6,126.2 C117,126.6 123,126.6 126.4,126.2', INK, 1.05);
      L(g, 'M115.6,129 C118.4,130.4 121.6,130.4 124.4,129', 'rgba(110,50,30,.45)', .9);
    }
    if (o.paint) o.paint(g);
  }
  // 胡子：'goatee' 八字须+山羊须，'full' 络腮长须，'young' 无
  function beard(g, o) {
    const c = o.beardC || '#2a1c14';
    if (!o.beard) return;
    mir(g, () => F(g, 'M119.6,120.4 C115,120.2 110.6,122.6 108.2,127.4 C111.6,124.6 115.6,123.2 119.8,122.8 Z', c));
    if (o.beard === 'goatee') { F(g, 'M114.6,131.4 C116.6,134 123.4,134 125.4,131.4 C126,138 123.6,146 120,152 C116.4,146 114,138 114.6,131.4 Z', c); g.strokeStyle = 'rgba(150,120,96,.5)'; g.lineWidth = .5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(116 + i * 2, 133); g.quadraticCurveTo(116.4 + i * 1.8, 142, 120 + (i - 2) * .6, 150); g.stroke(); } }
    if (o.beard === 'long') { F(g, 'M114,131 C116,134 124,134 126,131 C127,142 124,156 120,166 C116,156 113,142 114,131 Z', c); g.strokeStyle = 'rgba(150,120,96,.5)'; g.lineWidth = .55; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(115.5 + i * 1.8, 133); g.quadraticCurveTo(116 + i * 1.6, 148, 120 + (i - 2.5) * .5, 162); g.stroke(); } mir(g, () => L(g, 'M97,104 C98,112 100,118 103,122', c, 1.2)); }
    if (o.beard === 'full') {
      F(g, 'M97,108 C98,120 104,130 112,135.5 C116,137.6 124,137.6 128,135.5 C136,130 142,120 143,108 C145,120 143,132 137,141 C132,148 126,152 120,154 C114,152 108,148 103,141 C97,132 95,120 97,108 Z', c);
      F(g, 'M110,128 C114,126 126,126 130,128 C128,131 124,132.4 120,132.4 C116,132.4 112,131 110,128 Z', o.skin);
      g.strokeStyle = 'rgba(150,120,96,.5)'; g.lineWidth = .6; for (let i = 0; i < 18; i++) { const x = 100 + i * 2.35; g.beginPath(); g.moveTo(x, 126 - Math.abs(x - 120) * .2); g.quadraticCurveTo(x + (120 - x) * .2, 140, x + (120 - x) * .45, 150 + Math.sin(i) * 2); g.stroke(); }
      L(g, 'M113.6,126.4 C117,127 123,127 126.4,126.4', INK, 1.05);
    }
  }
  // 头发：男的往上梳成髻；女的中分、盖住耳朵
  function hairMale(g, o) {
    const c = o.hairC || '#1d1510';
    F(g, 'M92,106 C86,84 96,58 120,55 C144,58 154,84 148,106 C147,96 146,90 143,85 C137,79 129,75.6 120,75.6 C111,75.6 103,79 97,85 C94,90 93,96 92,106 Z', c, INK, 1);
    mir(g, () => F(g, 'M95,86 C93,94 93,102 95,110 C96.6,104 97,96 98,88 Z', c));
    g.strokeStyle = 'rgba(120,96,80,.45)'; g.lineWidth = .6; for (let i = 0; i < 14; i++) { const t = i / 13, x0 = 97 + t * 46, y0 = 85 - Math.sin(t * Math.PI) * 9; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (120 - x0) * .4, y0 - 14, 120 + (x0 - 120) * .25, 56); g.stroke(); }
    if (o.knot !== 0) { F(g, 'M108,54 C106,40 112,34 120,34 C128,34 134,40 132,54 C128,57 112,57 108,54 Z', c, INK, 1); L(g, 'M112,42 C116,38 124,38 128,42', 'rgba(120,96,80,.5)', .7); }
  }
  function hairFemaleFront(g, o) {
    const c = o.hairC || '#1a120e';
    mir(g, () => F(g, 'M120,69 C109,69 100,75 96.5,86 C95,92 94.6,99 95.6,106 C93,104 90.6,99 90.4,92 C90,76 101,62 120,60 Z', c, INK, 1));
    g.strokeStyle = 'rgba(140,110,92,.45)'; g.lineWidth = .55; mir(g, () => { for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(119.5 - i * .5, 61.5 + i * 1.2); g.quadraticCurveTo(101 - i * 1.2, 68 + i * 2, 93 + i * .5, 96 + i * 1.6); g.stroke(); } });
  }
  function hairFemaleBack(g, o, long) {
    const c = o.hairC || '#1a120e';
    if (long) F(g, 'M91,96 C86,128 82,160 74,198 C92,208 148,208 166,198 C158,160 154,128 149,96 C146,70 134,58 120,58 C106,58 94,70 91,96 Z', c, INK, 1);
    else F(g, 'M91,98 C90,108 91,116 94,122 L146,122 C149,116 150,108 149,98 C146,70 134,58 120,58 C106,58 94,70 91,98 Z', c, INK, 1);
  }

  /* ---------- 东西 ---------- */
  function torch(g, o, x, y) {
    F(g, `M${x - 3},${y - 70} L${x + 3},${y - 70} L${x + 4},${y + 60} L${x - 2},${y + 60} Z`, '#6a4024', INK, 1);
    L(g, `M${x - 1},${y - 64} L${x},${y + 56}`, 'rgba(255,220,170,.25)', 1);
    F(g, `M${x - 7},${y - 72} L${x + 7},${y - 72} L${x + 5},${y - 62} L${x - 5},${y - 62} Z`, '#3a2414', INK, 1);
    for (const [s, col] of [[1, 'rgba(210,60,20,.95)'], [.7, 'rgba(250,150,40,.95)'], [.4, 'rgba(255,236,160,1)']]) {
      g.save(); g.translate(x, y - 72); g.scale(s, s);
      F(g, 'M0,0 C-14,-4 -16,-22 -8,-34 C-6,-26 -2,-24 -2,-30 C-2,-42 6,-52 4,-64 C14,-52 18,-38 12,-24 C16,-28 18,-32 18,-36 C24,-22 18,-4 0,0 Z', col);
      g.restore();
    }
  }
  function orb(g, x, y, r) {
    F(g, 'M0,0', null); g.fillStyle = rad(g, x, y, 2, r * 2.6, [[0, 'rgba(255,240,170,.9)'], [.4, 'rgba(255,190,80,.45)'], [1, 'rgba(255,160,60,0)']]); g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    g.fillStyle = rad(g, x - r * .3, y - r * .3, 1, r, [[0, '#fff6c8'], [.5, '#ffc84a'], [1, '#e2762a']]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,60,20,.8)'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(180,80,20,.7)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * .55, 0, TAU); g.stroke();
    // 三足乌，一笔
    F(g, `M${x - 6},${y + 1} C${x - 3},${y - 4} ${x + 3},${y - 4} ${x + 6},${y} C${x + 3},${y + 1} ${x},${y + 2} ${x - 6},${y + 1} Z`, '#3a1a0c');
  }
  // 两手从袖口伸出来，掌心朝上托着
  function cupHands(g, o, y) {
    mir(g, () => { F(g, `M115,${y + 18} C110,${y + 12} 106,${y + 4} 108,${y - 2} C112,${y - 6} 118,${y - 4} 120,${y} L120,${y + 16} C118,${y + 19} 116,${y + 20} 115,${y + 18} Z`, o.skin, INK, 1);
      L(g, `M109,${y + 1} C112,${y - 1} 116,${y} 119,${y + 3}`, 'rgba(90,50,30,.55)', .7); L(g, `M110,${y + 6} C113,${y + 4} 116,${y + 5} 119,${y + 8}`, 'rgba(90,50,30,.45)', .7); });
  }

  // 披帛：女的，从肩后绕过来，顺着袖子飘下去，越往下越往外
  function pibo(g, col, col2) {
    mir(g, () => {
      const P = 'M74,166 C62,176 56,192 56,212 C56,236 50,256 38,276 C30,290 24,304 22,322 L36,322 C38,306 44,292 52,278 C64,256 68,236 66,212 C66,196 70,182 80,170 Z';
      F(g, P, col, INK, 1); L(g, 'M70,172 C62,186 60,200 61,214 C62,238 56,258 44,280', col2 || 'rgba(255,255,255,.4)', 1);
      L(g, 'M64,176 C58,190 58,204 59,216', 'rgba(120,80,20,.35)', .8);
    });
  }
  function willow(g, x, y) {
    L(g, `M${x},${y + 40} C${x - 2},${y} ${x + 2},${y - 40} ${x - 8},${y - 78}`, '#4a3a20', 2.2);
    SEED = 21; for (let i = 0; i < 16; i++) { const t = i / 15, px = x - 8 * t - 1, py = y - 78 * t + 6; const ang = rr(.2, .9) * (i % 2 ? 1 : -1); g.save(); g.translate(px, py); g.rotate(ang + Math.PI / 2); F(g, 'M0,0 C3,6 3,16 0,24 C-3,16 -3,6 0,0 Z', i % 3 ? '#6a9a50' : '#4a7a3a', 'rgba(30,50,20,.6)', .6); g.restore(); }
  }
  function drumstick(g, x, y) {
    F(g, `M${x - 2.2},${y - 64} L${x + 2.2},${y - 64} L${x + 2.6},${y + 34} L${x - 2.6},${y + 34} Z`, '#7a3a1c', INK, 1);
    g.fillStyle = rad(g, x - 3, y - 72, 1, 12, [[0, '#e8b070'], [1, '#8a3a18']]); g.beginPath(); g.arc(x, y - 70, 9, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    F(g, `M${x - 2},${y + 34} C${x - 8},${y + 48} ${x - 4},${y + 60} ${x - 10},${y + 74} L${x - 4},${y + 74} C${x},${y + 60} ${x + 2},${y + 48} ${x + 2},${y + 34} Z`, '#b3301f', INK, .8);
  }
  function yueAxe(g, x, y) {
    F(g, `M${x - 3},${y - 140} L${x + 3},${y - 140} L${x + 3.4},${y + 100} L${x - 3.4},${y + 100} Z`, '#5a3a22', INK, 1);
    // 钺：直背绑在柄上，刃口是一道大弧，中间一个圆孔
    const B = `M${x + 3},${y - 126} L${x + 12},${y - 126} C${x + 22},${y - 128} ${x + 32},${y - 124} ${x + 34},${y - 118} C${x + 38},${y - 104} ${x + 38},${y - 88} ${x + 34},${y - 76} C${x + 32},${y - 70} ${x + 22},${y - 66} ${x + 12},${y - 68} L${x + 3},${y - 68} Z`;
    F(g, B, rad(g, x + 16, y - 98, 2, 32, [[0, '#e4cc8a'], [1, '#94742e']]), INK, 1.2);
    L(g, `M${x + 33},${y - 116} C${x + 37},${y - 102} ${x + 37},${y - 90} ${x + 33},${y - 78}`, 'rgba(255,250,220,.8)', 1.4);
    g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(x + 17, y - 97, 6, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    L(g, `M${x + 6},${y - 120} L${x + 6},${y - 74}`, 'rgba(60,40,10,.6)', 1);
    for (const yy of [y - 116, y - 80]) L(g, `M${x - 4},${yy} L${x + 6},${yy + 3}`, '#2a1a10', 2);
    F(g, `M${x - 5},${y - 140} L${x + 5},${y - 140} L${x + 3},${y - 150} L${x - 3},${y - 150} Z`, '#94742e', INK, 1);
  }
  function bellStaff(g, x, y) {
    F(g, `M${x - 2.4},${y - 110} L${x + 2.4},${y - 110} L${x + 2.8},${y + 100} L${x - 2.8},${y + 100} Z`, '#5a4a2a', INK, 1);
    for (const [dx, dy, c] of [[-14, -96, '#b3301f'], [12, -100, '#2a6a8a'], [-6, -90, '#e2b04a'], [6, -92, '#4a7a3a']]) L(g, `M${x},${y - 108} C${x + dx * .5},${y + dy + 10} ${x + dx},${y + dy + 30} ${x + dx * 1.3},${y + dy + 54}`, c, 3);
    for (const [dx, dy] of [[-10, -84], [10, -88], [0, -78]]) { g.fillStyle = rad(g, x + dx - 1, y + dy - 1, .5, 6, [[0, '#f0d890'], [1, '#9a7a2a']]); g.beginPath(); g.arc(x + dx, y + dy, 4.6, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = .8; g.stroke(); }
    F(g, `M${x - 8},${y - 110} C${x - 8},${y - 122} ${x + 8},${y - 122} ${x + 8},${y - 110} Z`, '#c8a040', INK, 1);
  }
  // 弓：手握在弓把（x,y），弓臂往上往下弯回来，弦在靠身子这边
  function bow(g, x, y) {
    const T = `M${x - 26},${y - 124} C${x + 6},${y - 80} ${x + 4},${y - 20} ${x},${y} C${x + 4},${y + 20} ${x + 6},${y + 80} ${x - 26},${y + 124}`;
    L(g, `M${x - 26},${y - 124} L${x - 26},${y + 124}`, 'rgba(250,240,220,.9)', .9);
    L(g, T, INK, 6); L(g, T, '#8a4a22', 4); L(g, T, 'rgba(255,220,160,.45)', 1);
    for (const d of [-118, 118]) { g.fillStyle = '#e2b04a'; g.beginPath(); g.arc(x - 25, y + d, 2.4, 0, TAU); g.fill(); }
  }
  function quiver(g) {
    g.save(); g.translate(70, 170); g.rotate(-.42);
    for (let i = 0; i < 5; i++) { const x = -8 + i * 4; L(g, `M${x},-4 L${x},-58`, '#6a4a2a', 1.4); F(g, `M${x - 3},-58 L${x},-70 L${x + 3},-58 Z`, i % 2 ? '#e8e0d0' : '#c84a2a', INK, .6); }
    F(g, 'M-14,-6 L14,-6 L12,60 L-12,60 Z', '#7a4a26', INK, 1.1); L(g, 'M-13,4 L13,4', '#c8963a', 2); L(g, 'M-12,44 L12,44', '#c8963a', 2);
    g.restore();
  }
  function crow(g, x, y) {
    g.save(); g.translate(x, y);
    F(g, 'M-14,0 C-16,-12 -8,-22 2,-22 C10,-22 14,-16 14,-10 L22,-8 L14,-5 C14,4 6,10 -4,10 L-26,22 L-22,12 L-30,14 Z', '#1e1a1c', INK, 1);
    F(g, 'M-12,-4 C-6,-12 4,-12 6,-4 C0,0 -6,2 -12,-4 Z', '#3a3438'); L(g, 'M-10,-2 C-4,-8 2,-8 5,-4', 'rgba(140,140,170,.6)', .8);
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(6, -14, 1.8, 0, TAU); g.fill(); F(g, 'M-4,10 L-5,16 M2,10 L2,16', null, '#3a2a10', 1.4);
    g.restore();
  }
  function strawCape(g) {
    F(g, 'M62,164 C80,156 100,150 110,150 C116,158 124,158 130,150 C140,150 160,156 178,164 C194,172 204,196 204,222 L36,222 C36,196 46,172 62,164 Z', '#a89458', INK, 1.1);
    g.strokeStyle = 'rgba(70,56,24,.7)'; g.lineWidth = .8; for (let i = 0; i < 60; i++) { const x = 38 + i * 2.8, t = Math.abs(x - 120) / 84; g.beginPath(); g.moveTo(x, 172 + t * 4 - (1 - t) * 18); g.lineTo(x + (x - 120) * .04, 224 + (i % 3) * 3); g.stroke(); }
    g.strokeStyle = 'rgba(70,56,24,.8)'; g.lineWidth = .9; for (let i = 0; i < 40; i++) { const x = 38 + i * 4.2; g.beginPath(); g.moveTo(x, 218); g.lineTo(x + (i % 2 ? 1 : -1), 228 + (i % 3) * 3); g.stroke(); }
    L(g, 'M44,196 C80,190 160,190 196,196', 'rgba(70,56,24,.6)', 1.2);
  }
  function douli(g) {
    F(g, 'M120,30 C104,44 78,62 60,74 C80,80 160,80 180,74 C162,62 136,44 120,30 Z', '#c8b070', INK, 1.2);
    g.strokeStyle = 'rgba(90,70,30,.6)'; g.lineWidth = .7; for (let i = 0; i < 15; i++) { const x = 64 + i * 8; g.beginPath(); g.moveTo(120, 32); g.lineTo(x, 76); g.stroke(); }
    F(g, 'M60,74 C80,80 160,80 180,74 C170,80 150,84 120,84 C90,84 70,80 60,74 Z', '#8a7440', INK, 1);
    L(g, 'M100,82 C102,100 104,120 110,140', '#3a2a18', .9); L(g, 'M140,82 C138,100 136,120 130,140', '#3a2a18', .9);
  }
  function furHat(g) {
    F(g, 'M92,82 C90,56 104,40 120,40 C136,40 150,56 148,82 C136,78 104,78 92,82 Z', '#8a6a44', INK, 1.1);
    g.strokeStyle = 'rgba(60,40,20,.55)'; g.lineWidth = .7; for (let i = 0; i < 22; i++) { const a = -Math.PI + i / 21 * Math.PI, x = 120 + Math.cos(a) * 26, y = 64 + Math.sin(a) * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4 + 2); g.stroke(); }
    F(g, 'M88,78 C100,72 140,72 152,78 C154,84 152,90 150,92 C138,86 102,86 90,92 C88,90 86,84 88,78 Z', '#d8c8a8', INK, 1.1);
    g.strokeStyle = 'rgba(120,100,70,.6)'; g.lineWidth = .6; for (let i = 0; i < 30; i++) { const x = 90 + i * 2; g.beginPath(); g.moveTo(x, 78 + Math.abs(x - 120) * .03); g.lineTo(x + 1, 86 + (i % 2) * 2); g.stroke(); }
    g.fillStyle = '#b3301f'; g.beginPath(); g.arc(120, 40, 3.6, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = .8; g.stroke();
  }
  function guan(g, col = '#1e1814') {
    F(g, 'M106,58 L106,30 C112,26 128,26 134,30 L134,58 Z', col, INK, 1.1);
    g.strokeStyle = 'rgba(200,190,170,.25)'; g.lineWidth = .6; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(107, 33 + i * 3); g.lineTo(133, 33 + i * 3); g.stroke(); }
    F(g, 'M100,58 C108,54 132,54 140,58 L140,63 C132,60 108,60 100,63 Z', col, INK, 1);
    L(g, 'M94,48 L146,48', '#c8a040', 2); g.fillStyle = '#c8a040'; for (const x of [93, 147]) { g.beginPath(); g.arc(x, 48, 2.6, 0, TAU); g.fill(); }
    L(g, 'M101,62 C99,80 100,100 103,118', '#2a1a10', 1); L(g, 'M139,62 C141,80 140,100 137,118', '#2a1a10', 1);
  }
  function antlers(g) {
    mir(g, () => { g.strokeStyle = '#d8c8a0'; g.lineCap = 'round'; for (const [w, c] of [[5, INK], [3.4, '#e6d6b0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(108, 62); g.bezierCurveTo(100, 40, 92, 26, 74, 12); g.moveTo(98, 40); g.quadraticCurveTo(84, 38, 76, 30); g.moveTo(92, 28); g.quadraticCurveTo(92, 16, 96, 6); g.moveTo(84, 20); g.quadraticCurveTo(74, 20, 66, 26); g.stroke(); } });
    const cols = ['#2a6a8a', '#e2b04a', '#b3301f', '#2a6a8a', '#4a7a3a', '#e2b04a', '#b3301f'];
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .26; g.save(); g.translate(120 + Math.cos(a) * 6, 62); g.rotate(a + Math.PI / 2); F(g, 'M0,0 C-6,-10 -5,-24 0,-34 C5,-24 6,-10 0,0 Z', cols[i], INK, .8); L(g, 'M0,-2 L0,-32', 'rgba(255,255,255,.5)', .6); g.restore(); }
    F(g, 'M98,66 C108,58 132,58 142,66 L142,72 C132,66 108,66 98,72 Z', '#2a1a10', INK, 1); g.fillStyle = '#e2b04a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(102 + i * 6, 67, 1.6, 0, TAU); g.fill(); }
  }
  function beads(g) { const cols = ['#b3301f', '#efe6d0', '#2a6a8a', '#efe6d0', '#e2b04a']; for (let i = 0; i < 17; i++) { const t = i / 16, x = 92 + t * 56, y = 160 + Math.sin(t * Math.PI) * 26; g.fillStyle = cols[i % 5]; g.beginPath(); g.arc(x, y, i === 8 ? 5 : 3, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = .7; g.stroke(); } F(g, 'M116,190 L124,190 L122,204 L118,204 Z', '#e2e0c8', INK, .8); }
  function facePaint(g) { mir(g, () => { for (let i = 0; i < 3; i++) L(g, `M${101 + i * 3.2},${107} L${100.4 + i * 3.2},${114}`, 'rgba(180,40,30,.8)', 1.4); }); F(g, 'M118,83 L120,78 L122,83 L120,88 Z', '#b3301f'); }

  /* ---------- 背景 ---------- */
  function halo(g, x, y, r, col) { g.fillStyle = rad(g, x, y, 4, r, [[0, col], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, 240, 320); }
  function silk(g, a, b) { g.fillStyle = lin(g, 0, 0, 0, 320, [[0, a], [1, b]]); g.fillRect(0, 0, 240, 320); g.strokeStyle = 'rgba(90,60,30,.05)'; g.lineWidth = 1; for (let y = 2; y < 320; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(240, y); g.stroke(); } }
  const BG = {
    fire: g => { silk(g, '#f2d8b6', '#d49a6a'); halo(g, 120, 120, 150, 'rgba(255,140,50,.45)');
      for (let i = 0; i < 7; i++) { const x = 16 + i * 35, h = 90 + (i % 3) * 30; g.save(); g.translate(x, 250); g.scale(1, h / 100); F(g, 'M-20,0 C-24,-30 -6,-50 -8,-80 C4,-64 10,-60 8,-94 C22,-70 26,-36 20,0 Z', `rgba(${190 + (i % 2) * 40},${60 + (i % 3) * 25},20,.28)`); g.restore(); } },
    rain: g => { silk(g, '#e6eef0', '#a8c0cc'); halo(g, 120, 110, 140, 'rgba(255,255,255,.5)');
      SEED = 11; g.strokeStyle = 'rgba(60,100,140,.35)'; g.lineWidth = 1; for (let i = 0; i < 46; i++) { const x = rr(0, 240), y = rr(30, 310); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 15); g.stroke(); }
      for (const [x, y, s] of [[34, 40, 1], [200, 30, 1.2], [120, 18, .9], [10, 120, .8], [232, 120, .9]]) { g.save(); g.translate(x, y); g.scale(s, s); F(g, 'M-34,6 C-36,-6 -24,-12 -16,-6 C-14,-18 4,-22 10,-10 C18,-18 34,-12 32,0 C40,2 40,12 30,12 L-30,12 C-40,12 -42,6 -34,6 Z', 'rgba(250,252,255,.92)', 'rgba(70,100,130,.6)', 1); L(g, 'M-20,4 C-14,-2 -6,-2 0,4', 'rgba(70,100,130,.5)', .9); g.restore(); } },
    drum: g => { silk(g, '#efe4d6', '#c4b0c8'); g.save(); g.translate(120, 108); for (const [r, c] of [[96, 'rgba(110,30,22,.8)'], [88, 'rgba(240,228,200,.9)'], [60, 'rgba(110,30,22,.18)']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(110,30,22,.55)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 74, 0, TAU); g.stroke(); g.fillStyle = '#d4a040'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(Math.cos(a) * 92, Math.sin(a) * 92, 2.6, 0, TAU); g.fill(); } g.restore(); },
    flood: g => { silk(g, '#ece2c8', '#b8a478'); halo(g, 120, 100, 130, 'rgba(255,240,200,.5)');
      for (const [x, h, w, c] of [[24, 150, 56, 'rgba(70,110,110,.55)'], [72, 100, 44, 'rgba(90,130,120,.45)'], [176, 136, 54, 'rgba(70,110,110,.5)'], [226, 104, 46, 'rgba(90,130,120,.45)']]) { F(g, `M${x - w},240 C${x - w * .5},${240 - h * .6} ${x - 6},${240 - h} ${x},${240 - h} C${x + 8},${240 - h} ${x + w * .5},${240 - h * .5} ${x + w},240 Z`, c); }
      g.strokeStyle = 'rgba(40,90,110,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const y = 236 + i * 14; g.beginPath(); for (let x = -10; x < 250; x += 20) { g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 7, x + 20, y); } g.stroke(); } },
    sun: g => { silk(g, '#f8e6c4', '#e6a464'); g.save(); g.translate(120, 96); g.fillStyle = rad(g, 0, 0, 10, 130, [[0, 'rgba(255,236,150,1)'], [.45, 'rgba(250,160,60,.75)'], [1, 'rgba(240,120,40,0)']]); g.fillRect(-130, -130, 260, 260);
      g.strokeStyle = 'rgba(200,90,30,.4)'; g.lineWidth = 1.4; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 62, Math.sin(a) * 62); g.lineTo(Math.cos(a) * (96 + (i % 2) * 18), Math.sin(a) * (96 + (i % 2) * 18)); g.stroke(); } g.restore(); },
    moon: g => { silk(g, '#dfe4d2', '#8a9e86'); g.fillStyle = 'rgba(244,246,230,.95)'; g.beginPath(); g.arc(120, 92, 70, 0, TAU); g.fill(); g.fillStyle = 'rgba(170,186,150,.35)'; for (const [x, y, r] of [[146, 72, 14], [100, 112, 9], [138, 118, 6]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(60,90,70,.35)'; g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const x = 20 + i * 8; g.beginPath(); g.moveTo(x, 300); g.bezierCurveTo(x + 14, 250, x - 12, 210, x + 6, 160); g.stroke(); } },
    nine: g => { silk(g, '#efe6d2', '#b8b89c'); halo(g, 120, 110, 140, 'rgba(250,220,160,.4)'); for (let i = 0; i < 10; i++) { const a = -Math.PI * .96 + i / 9 * Math.PI * .92, x = 120 + Math.cos(a) * 100, y = 118 + Math.sin(a) * 86; g.fillStyle = i === 4 ? 'rgba(80,60,40,.3)' : rad(g, x, y, 1, 11, [[0, '#f8a058'], [1, '#c8402a']]); g.beginPath(); g.arc(x, y, 10, 0, TAU); g.fill(); } },
    wild: g => { silk(g, '#ece4cc', '#b0a47c'); halo(g, 120, 110, 140, 'rgba(255,250,220,.5)');
      for (const [x, h, w] of [[30, 120, 50], [210, 140, 56]]) F(g, `M${x - w},250 C${x - w * .4},${250 - h * .7} ${x - 8},${250 - h} ${x},${250 - h} C${x + 10},${250 - h} ${x + w * .4},${250 - h * .6} ${x + w},250 Z`, 'rgba(100,110,70,.35)');
      SEED = 4; for (let i = 0; i < 5; i++) { const x = rr(10, 230), y = rr(30, 80); g.strokeStyle = 'rgba(50,40,30,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 6, y); g.stroke(); } }
  };

  /* ---------- 八个人 ---------- */
  const SPEC = {
    // 燧人：钻木取火的先民。乱发红巾、络腮胡，兽皮披肩，右手举火把
    suiren: { sex: 'm', skin: '#e8c49a', brow: 'thick', beard: 'full', bg: 'fire', hairC: '#1c120c', beardC: '#3a2618',
      robe: { c: '#a8643a', lt: '#c07a48', d: '#6a3418', trim: '#5a2410', trim2: '#e0a050', inner: '#efe0c4' }, beltC: '#4a2a16', sash: '#8a2a18',
      front: (g, o) => { armR(g, o, 178, 228); torch(g, o, 180, 222); fist(g, o, 180, 222, 1.05); },
      cape: g => { F(g, 'M64,164 C80,156 100,150 110,150 C116,160 124,160 130,150 C140,150 160,156 176,164 C192,172 200,190 198,206 L186,200 L178,212 L168,202 L156,214 L146,204 L134,216 L124,206 L114,216 L104,204 L92,214 L82,200 L70,212 L60,200 L44,206 C42,190 50,172 64,164 Z', '#c89a5a', INK, 1.1);
        SEED = 3; g.fillStyle = 'rgba(90,50,20,.55)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse(rr(54, 188), rr(166, 200), rr(3, 6), rr(2, 4), rr(0, 3), 0, TAU); g.fill(); }
        g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = .7; for (let i = 0; i < 30; i++) { const x = 50 + i * 5; g.beginPath(); g.moveTo(x, 186 + (i % 3) * 4); g.lineTo(x + 1, 194 + (i % 3) * 4); g.stroke(); } },
      head: (g, o) => { hairMale(g, o);
        L(g, 'M98,84 C94,92 92,100 93,110', o.hairC, 1.4); L(g, 'M142,84 C147,92 148,100 147,110', o.hairC, 1.4); L(g, 'M110,76 C104,80 101,86 100,92', o.hairC, 1.1);
        F(g, 'M94,82 C104,76 136,76 146,82 L146,89 C136,83 104,83 94,89 Z', '#b3301f', INK, 1);
        F(g, 'M107,46 C114,49 126,49 133,46 L133,51 C126,54 114,54 107,51 Z', '#b3301f', INK, .9);
        F(g, 'M146,84 C156,84 166,90 174,100 C164,98 156,94 146,90 Z', '#b3301f', INK, 1); F(g, 'M146,86 C156,90 164,98 168,112 C160,104 154,98 146,91 Z', '#9a2418', INK, .9); } },
    // 羲和：日官，掌日月。高髻插金日，红袍金缘，两手托着一轮小日
    xihe: { sex: 'f', skin: '#f4e0c6', brow: 'willow', bg: 'sun', hairC: '#1a110c',
      robe: { c: '#c0392b', lt: '#d4553a', d: '#7a1c14', trim: '#e2b04a', trim2: '#9a2418', inner: '#f6ecd6', fold: 'rgba(90,10,0,.45)' }, beltC: '#7a1c14', sash: '#e2b04a', beltY: 262,
      back: (g, o) => hairFemaleBack(g, o, false),
      front: (g, o) => { pibo(g, 'rgba(246,224,150,.92)', 'rgba(255,255,255,.6)'); orb(g, 120, 226, 15); },
      head: (g, o) => { hairFemaleFront(g, o);
        F(g, 'M104,66 C100,52 106,40 120,38 C134,40 140,52 136,66 C128,62 112,62 104,66 Z', o.hairC, INK, 1);
        mir(g, () => F(g, 'M112,42 C100,40 92,30 96,20 C100,12 112,12 116,20 C118,26 116,34 118,40 C114,36 112,30 110,24 C108,20 104,20 102,24 C100,30 106,38 114,42 Z', o.hairC, INK, 1));
        g.fillStyle = rad(g, 120, 36, 1, 10, [[0, '#fff0b0'], [1, '#e2a030']]); g.beginPath(); g.arc(120, 36, 8, 0, TAU); g.fill(); g.strokeStyle = '#8a4a10'; g.lineWidth = 1; g.stroke();
        g.strokeStyle = '#d4a040'; g.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(120 + Math.cos(a) * 10, 36 + Math.sin(a) * 10); g.lineTo(120 + Math.cos(a) * 14, 36 + Math.sin(a) * 14); g.stroke(); }
        mir(g, () => { L(g, 'M106,58 L90,46', '#c8962a', 1.6); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(89, 45, 2.4, 0, TAU); g.fill(); L(g, 'M92,48 L90,62', '#c8962a', .8); g.fillStyle = '#e2b04a'; g.beginPath(); g.arc(90, 64, 1.8, 0, TAU); g.fill(); });
        F(g, 'M118.6,80 C119,77.6 121,77.6 121.4,80 C121,82 119,82 118.6,80 Z', '#c0392b'); } },
    // 屏翳：雨师。束髻插玉簪、长发披肩、细须，青袍银缘，手执柳枝
    pingyi: { sex: 'm', skin: '#f0dcc0', brow: 'willow', beard: 'long', bg: 'rain', hairC: '#16120e',
      robe: { c: '#3e6e90', lt: '#5a8aaa', d: '#22425c', trim: '#dfe8ee', trim2: '#6a9ab8', inner: '#f4f2ea', fold: 'rgba(10,25,40,.45)' }, beltC: '#22425c', sash: '#dfe8ee',
      back: (g, o) => hairFemaleBack(g, o, true),
      front: (g, o) => { armR(g, o, 178, 230); willow(g, 182, 222); fist(g, o, 182, 224, 1); },
      head: (g, o) => { hairMale(g, o); L(g, 'M92,48 L150,40', '#7ab0a0', 2.6); L(g, 'M92,48 L150,40', 'rgba(255,255,255,.5)', .8); g.fillStyle = '#7ab0a0'; g.beginPath(); g.arc(150, 40, 3, 0, TAU); g.fill(); } },
    // 伶伦：鼓师。漆纱冠、山羊须，紫袍金缘，手执鼓槌
    linglun: { sex: 'm', skin: '#eed6b6', brow: 'sword', beard: 'goatee', bg: 'drum', hairC: '#1a1410',
      robe: { c: '#6a3e88', lt: '#845aa2', d: '#3e2052', trim: '#d4a040', trim2: '#7a1c10', inner: '#f2eadc', fold: 'rgba(25,8,35,.45)' }, beltC: '#2a1430', sash: '#b3301f',
      front: (g, o) => { armR(g, o, 178, 230); drumstick(g, 182, 224); fist(g, o, 182, 224, 1); },
      head: (g, o) => { hairMale(g, Object.assign({}, o, { knot: 0 })); guan(g); } },
    // 禹：武将。斗笠、络腮胡，粗麻袍外披蓑衣，手持大钺
    yu: { sex: 'm', skin: '#dcb488', brow: 'thick', beard: 'full', bg: 'flood', hairC: '#1c1410', beardC: '#2a1e16',
      robe: { c: '#7a6a4a', lt: '#948260', d: '#4a3e26', trim: '#3a2e1c', trim2: '#c8a050', inner: '#e8dcc0' }, beltC: '#3a2e1c', sash: '#7a2a18',
      cape: g => strawCape(g),
      front: (g, o) => { armR(g, o, 180, 232); yueAxe(g, 184, 226); fist(g, o, 184, 226, 1.1); },
      head: (g, o) => { hairMale(g, Object.assign({}, o, { knot: 0 })); douli(g); } },
    // 巫咸：女巫。鹿角羽冠、面上朱纹，青绿袍红缘，骨珠项链，手执铃杖
    wuxian: { sex: 'f', skin: '#ecd2b0', brow: 'sword', bg: 'moon', hairC: '#141010', paint: facePaint,
      robe: { c: '#2e6a54', lt: '#468268', d: '#17402e', trim: '#a8301f', trim2: '#e2b04a', inner: '#ece6d0', fold: 'rgba(5,25,15,.45)' }, beltC: '#17402e', sash: '#a8301f',
      back: (g, o) => hairFemaleBack(g, o, true),
      front: (g, o) => { beads(g); armR(g, o, 178, 232); bellStaff(g, 182, 226); fist(g, o, 182, 226, 1); },
      head: (g, o) => { hairFemaleFront(g, o); antlers(g); } },
    // 羿：射师。红抹额、束髻，无须，青袍皮护腕，背箭囊，手握长弓
    yi: { sex: 'm', skin: '#ecd0a8', brow: 'sword', bg: 'nine', hairC: '#16100c',
      robe: { c: '#2e7468', lt: '#46907e', d: '#184a40', trim: '#7a3a1c', trim2: '#e2b04a', inner: '#efe6d0', fold: 'rgba(5,25,20,.45)' }, beltC: '#5a2e14', sash: '#b3301f',
      back: (g, o) => quiver(g),
      front: (g, o) => { armR(g, o, 180, 230); bow(g, 188, 224); fist(g, o, 184, 224, 1.05); },
      head: (g, o) => { hairMale(g, o); F(g, 'M94,82 C104,76 136,76 146,82 L146,88 C136,82 104,82 94,88 Z', '#b3301f', INK, 1); F(g, 'M95,84 C86,90 80,100 78,116 C84,106 90,98 96,90 Z', '#b3301f', INK, .9); } },
    // 伯益：驭兽。皮毛帽、短须，赭绿袍，拳上站一只乌鸦
    boyi: { sex: 'm', skin: '#e2be92', brow: 'thick', beard: 'goatee', bg: 'wild', hairC: '#1c1410',
      robe: { c: '#6a7244', lt: '#848c5a', d: '#3e4424', trim: '#7a4a24', trim2: '#e0c070', inner: '#ece4cc', fold: 'rgba(20,25,5,.45)' }, beltC: '#4a2e18', sash: '#7a4a24',
      cape: (g, o) => { F(g, 'M64,164 C80,156 100,150 110,150 C116,160 124,160 130,150 C140,150 160,156 176,164 C192,172 200,190 198,204 L184,198 L174,208 L160,198 L148,208 L134,198 L120,208 L106,198 L92,208 L80,198 L66,208 L56,198 L42,204 C40,190 48,172 64,164 Z', '#9a7a4e', INK, 1.1); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = .7; for (let i = 0; i < 40; i++) { const x = 46 + i * 3.7; g.beginPath(); g.moveTo(x, 176 + (i % 4) * 3); g.lineTo(x + 1.5, 186 + (i % 4) * 3); g.stroke(); } },
      front: (g, o) => { armR(g, o, 178, 232); fist(g, o, 182, 228, 1.05); crow(g, 184, 212); },
      head: (g, o) => { hairMale(g, Object.assign({}, o, { knot: 0 })); furHat(g); } },
  };
  const TONE = { suiren: ['#f3dcc0', '#c98a58'], pingyi: ['#e6eef0', '#9ab8c8'], linglun: ['#efe4d8', '#b8a0c0'], yu: ['#ece2c8', '#b8a478'], xihe: ['#f8e8c8', '#e0a060'], wuxian: ['#e2e6d4', '#8aa088'], yi: ['#ece6d4', '#a8b89c'], boyi: ['#ece4cc', '#b0a47c'] };

  function figure(g, k) {
    const o = SPEC[k]; if (!o) return; SEED = 7 + k.length;
    BG[o.bg](g);
    if (o.back) o.back(g, o);
    neck(g, o); robe(g, o); if (o.cape) o.cape(g, o);
    if (o.front) o.front(g, o);
    face(g, o); beard(g, o); if (o.head) o.head(g, o); else hairMale(g, o);
    if (o.over) o.over(g, o);
  }
  function card(k, w = 240, h = 320) {
    const key = 'c' + k + w + 'x' + h; if (cache[key]) return cache[key];
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; const g = cv.getContext('2d'); g.scale(w * 2 / 240, h * 2 / 320);
    figure(g, k);
    g.fillStyle = rad(g, 120, 150, 110, 230, [[0, 'rgba(40,24,12,0)'], [1, 'rgba(40,24,12,.35)']]); g.fillRect(0, 0, 240, 320);
    return cache[key] = cv.toDataURL('image/jpeg', .9);
  }
  // 团扇：以脸为中心
  function drawFan(g, k, D) { g.save(); const s = D / 150; g.translate(D / 2 - 120 * s, D / 2 - 108 * s); g.scale(s, s); figure(g, k); g.restore(); }
  return { card, drawFan, figure, has: k => !!SPEC[k], TONE };
})();
