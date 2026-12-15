/* ================= 主城排版（帮手丁三）：两套排法，CITY_LAY = 'a' | 'b'，开关在 __dbg.lay('a' | 'b')、网址 ?lay=b，记在 localStorage 的 kh_city_lay =================
   两套都一样的：
   - 大屏不放大：主城这一页单独换算（cityView）。手机照旧；iPad 横屏这种「界面整体放得很大」的屏，主城按宽 866 的设计来排，
     多出来的高度给场景（天和地面），人、热点牌、按钮都不跟着放大。主城的画（32_city.js）一笔没改，只是画布按这个大小画。
   - 顶栏一行：名字、等级职业、经验条（数字写在条里）、金币、阵营营地，挤不下时经验条先缩。
   - 底栏八个键一样大：左边聊天、公会，右边角色……设置。
   - 自己缩到跟场景相称的大小，站在广场中下、底栏上面，跟左下的消息条错开。
   - 走动的人只在自己右边那片空地走；头上的名字不叠：前面的人先占位，跟别人的名字、自己、热点牌、顶栏底栏撞了就只留名字（不写公会），还撞就不写。
   A：热点牌一样大，出城、副本、战场、竞技场排成右边一列；商人牌挂在左边摊子上方。
   B：热点牌做成朱漆小匾，挂在场景里对应的东西上方（城门、天边的遗迹、摊子、兵器架、战鼓……），下面一个小尖指着它。 */
let CITY_LAY = 'a';      /* 玩家挑定 A（右边一列）；B 的代码留着，只能用 __dbg.lay('b') 临时看 */
const CITY_L = { z: 1, w: 866, h: 400, hero: null, folk: null, block: [], blockT: -9 };
/* 主城这一页的换算：z = 主城相对全局界面的缩放（手机 1），w × h = 主城的设计尺寸 */
function cityView() {
  const k = LH ? CSSH / LH : 1; let z = 1;
  if (k >= 1.3) z = Math.min(1, Math.max(LW / 866, 1.3 / k));      /* 界面放大到 1.3 倍以上（iPad、电脑大窗口）才缩：宽按 866 排，高度多出来的给场景 */
  CITY_L.z = z; CITY_L.w = LW / z; CITY_L.h = LH / z; return CITY_L;
}
/* 场景里几样东西的位置（画面坐标）：扶桑营按「地面线 + 设计单位 u」，钟塔城按画面比例；跟 32_city.js 的画对得上 */
function cityAt(fac, W, H, p) { const u = Math.min(W / 866, H / 400), gy = H * .6; return fac === 'star' ? [W * p[0] + p[1] * u, gy + p[2] * u] : [W * p[0] + p[1] * u, H * p[2]] }
/* B 的匾挂在哪（匾下面尖角指的那一点）：[横向比例, 横向偏移 u, 扶桑营离地面线 u / 钟塔城画面高度比例] */
const CITY_B = {
  star: { 'sp-gate': [.82, 0, -104], 'sp-dg': [.56, 0, -140], 'sp-shop': [.2, 0, -100], 'sp-arena': [.335, 0, -128], 'sp-bg': [.655, 0, -84] },      /* 城门的门匾、天边的遗迹、摊子、兵器架、战鼓 */
  seal: { 'sp-gate': [.8, 0, .29], 'sp-dg': [.635, 0, .44], 'sp-shop': [.27, 0, .47], 'sp-arena': [.37, 0, .31], 'sp-bg': [.14, 0, .33] },      /* 城门、天边的遗迹、摊子、两面蓝旗 */
};
/* A 的商人牌：摊子顶上 */
const CITY_SHOP = { star: [.2, 0, -110], seal: [.27, 0, .45] };
const CITY_COL = ['sp-gate', 'sp-dg', 'sp-bg', 'sp-arena'];      /* A 右边一列的顺序 */
/* 自己站哪、多大（画面坐标）：x 跟左下的消息条错开，脚踩在底栏上面一点 */
function cityHero(W, H) {
  const u = Math.min(W / 866, H / 400), strip = Math.min(W * .3, 260);
  return { x: Math.max(W * .36, 14 + strip + 42 * u), y: H - 60, s: 1.75 * u, u };
}
function cityCss() {
  if ($('#city-css')) return; const st = document.createElement('style'); st.id = 'city-css';
  st.textContent = `
#s-city.lay{transform-origin:0 0;right:auto;bottom:auto}
#s-city.lay #ctop{flex-wrap:nowrap;white-space:nowrap;gap:11px;padding:8px 0 0;min-width:0}
#s-city.lay #ctop>*{flex:0 0 auto}
#s-city.lay #ctop b{letter-spacing:2px}
#s-city.lay #ctop .xp{flex:0 1 190px;min-width:84px;height:14px;border-radius:3px;display:flex;align-items:center;justify-content:center}
#s-city.lay #ctop .xp em{position:relative;font:600 10px/1 var(--num);letter-spacing:.5px;color:#f0e8d8;font-style:normal;text-shadow:0 0 3px #000,0 1px 2px #000}
#s-city.lay #ctop .rw{display:flex;align-items:center;gap:3px}
#s-city.lay #cname2{margin-left:auto;letter-spacing:2px;font-size:13.5px}
#s-city.lay #cbar{gap:6px;align-items:flex-end;padding:0 0 10px}
#s-city.lay #cbar .btn{width:58px;height:46px;padding:3px 0 0;justify-content:center;font-size:12px;gap:2px}
#s-city.lay #soc-strip{max-width:min(30%,260px);bottom:62px}
#s-city.lay .spot{transform:none;box-sizing:border-box}
#s-city.lay .spot>span{flex:1;min-width:0}
#s-city.lay .spot small{overflow:hidden;text-overflow:ellipsis}
#s-city.lay-a .spot{width:178px;height:50px;padding:0 10px 0 9px;gap:9px;background:rgba(16,13,10,.8);border-color:#b8985e;box-shadow:0 2px 10px rgba(0,0,0,.45)}
#s-city.lay-a .spot.lock{border-color:#5a4f3c;background:rgba(16,13,10,.72)}
#s-city.lay-b .spot{width:136px;height:44px;padding:0 7px 0 5px;gap:5px;font-size:13.5px;letter-spacing:1px;border:1px solid #e0b870;border-radius:2px;background:linear-gradient(#5a1e16,#36100c);box-shadow:inset 0 0 0 2px rgba(20,6,4,.55),inset 0 0 0 3px rgba(224,184,112,.25),0 4px 12px rgba(0,0,0,.6);overflow:visible}
#s-city.lay-b .spot::after{content:'';position:absolute;left:var(--px,50%);bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top:7px solid #e0b870;border-bottom:0}
#s-city.lay-b .spot small{font-size:10.5px;color:#e0c8a0;opacity:.85}
#s-city.lay-b .spot.lock{border-color:#6a5e4a;background:linear-gradient(#34302a,#201d19);color:#9a9282}
#s-city.lay-b .spot.lock::after{border-top-color:#6a5e4a}
#s-city.lay-b .spot.lock small{color:#8a8272}`;
  document.head.appendChild(st);
}
/* buildCity 最后叫：换算、排热点牌、记下自己和走动的人的位置 */
function cityLay() {
  const sc = $('#s-city'); if (!sc || !CH) return; cityCss(); if (window.__dbg && !window.__dbg.lay) window.__dbg.lay = setCityLay;      /* 调试口在 70_main.js 里才建 */
  const V = cityView(), W = V.w, H = V.h, z = V.z, fac = CH.fac, lay = CITY_LAY === 'b' ? 'b' : 'a';
  sc.classList.add('lay'); sc.classList.toggle('lay-a', lay === 'a'); sc.classList.toggle('lay-b', lay === 'b');
  sc.style.width = W + 'px'; sc.style.height = H + 'px'; sc.style.transform = z < 1 ? 'scale(' + z + ')' : '';
  sc.style.setProperty('--sl', SAFE.l / z + 'px'); sc.style.setProperty('--sr', SAFE.r / z + 'px');
  const sl = 14 + SAFE.l / z, sr = 14 + SAFE.r / z, top = 46, P = cityHero(W, H), place = (id, x, y) => { const e = $('#' + id); if (e) { e.style.left = x + 'px'; e.style.top = y + 'px' } };
  let folkR = W - sr - 20;
  if (lay === 'a') {
    const cw = 178, ch = 50, gap = 6, x = W - sr - cw; CITY_COL.forEach((id, i) => place(id, x, top + i * (ch + gap)));
    const [sx, sy] = cityAt(fac, W, H, CITY_SHOP[fac]); place('sp-shop', clamp(sx - cw / 2, sl, x - cw - 12), Math.max(top, sy - ch));
    folkR = x - 18;
  } else {
    const bw = 136, bh = 44, R = [], free = (x, y) => !R.some(r => x < r[2] + 6 && r[0] < x + bw + 6 && y < r[3] + 8 && r[1] < y + bh + 8);
    for (const id of ['sp-dg', 'sp-gate', 'sp-arena', 'sp-shop', 'sp-bg']) {      /* 先排的占位；后排的撞了先左右挪（小尖还指着原来那点），再往上下挪 */
      const [ax, ay] = cityAt(fac, W, H, CITY_B[fac][id]), y0 = clamp(ay - 9 - bh, top, H - 72 - bh), lim = bw / 2 - 16; let best = null;
      for (const dy of [0, -28, 28, -56, 56]) { for (const dx of [0, -24, 24, -48, 48, -lim, lim]) { const x = clamp(ax - bw / 2 + dx, sl, W - sr - bw), y = clamp(y0 + dy, top, H - 72 - bh); if (free(x, y)) { best = [x, y]; break } } if (best) break }
      const [x, y] = best || [clamp(ax - bw / 2, sl, W - sr - bw), y0]; R.push([x, y, x + bw, y + bh]); place(id, x, y);
      const e = $('#' + id); if (e) e.style.setProperty('--px', clamp(ax - x, 12, bw - 12) + 'px');      /* 小尖指着场景里那样东西 */
    }
  }
  const fx0 = P.x + 58 * P.u; CITY_L.hero = P; CITY_L.folk = [fx0 / W, folkR / W]; CITY_L.folkN = clamp(Math.floor((folkR - fx0) / 70), 3, 5); CITY_L.blockT = -9;      /* 空地窄就少站几个人 */
}
/* 名字不能压的地方（画面坐标）：热点牌、顶栏、底栏的键、消息条、自己。半秒量一次 */
function cityBlocks() {
  if (NOW - CITY_L.blockT < .5) return CITY_L.block; CITY_L.blockT = NOW; const z = CITY_L.z, B = [];
  for (const e of $$('#s-city .spot, #s-city #ctop>*, #cbar .btn, #soc-strip')) { const b = e.getBoundingClientRect(); if (!b.width) continue; const a = toLog({ clientX: b.left, clientY: b.top }), c = toLog({ clientX: b.right, clientY: b.bottom }); B.push([Math.min(a.x, c.x) / z, Math.min(a.y, c.y) / z, Math.max(a.x, c.x) / z, Math.max(a.y, c.y) / z]) }
  const P = CITY_L.hero; if (P) B.push([P.x - 20 * P.s, P.y - 72 * P.s, P.x + 20 * P.s, P.y]);      /* 自己：大约 40 × 72 个单位 */
  return CITY_L.block = B;
}
/* 走动的人头上的名字：前面（离镜头近）的先占位；撞了只留名字，还撞就不写。返回每个人写几行（2 名字加公会、1 只写名字、0 不写） */
function cityNames(c, list) {
  const B = cityBlocks().slice(), out = new Map(), hit = r => B.some(b => r[0] < b[2] && b[0] < r[2] && r[1] < b[3] && b[1] < r[3]);
  c.font = '600 10.5px ' + FONT;
  for (const f of list.slice().sort((a, b) => b.Y - a.Y)) {
    const w1 = c.measureText(f.n).width / 2 + 3, w2 = f.g ? f.g.length * 4.6 + 4 : 0, r1 = [f.X - w1, f.ny - 12, f.X + w1, f.ny + 5], r2 = [f.X - Math.max(w1, w2), f.ny - 12, f.X + Math.max(w1, w2), f.ny + 16];      /* 上下多留几像素，免得两个人的名字摞成一列像「名字 + 公会」 */
    let n = 0; if (f.g && !hit(r2)) { n = 2; B.push(r2) } else if (!hit(r1)) { n = 1; B.push(r1) }
    out.set(f, n);
  }
  return out;
}
function setCityLay(k) { CITY_LAY = k === 'b' ? 'b' : 'a'; try { localStorage.setItem('kh_city_lay', CITY_LAY) } catch (e) { } if (typeof SOCU !== 'undefined') SOCU.folk = null; if (CH && SCREEN === 'city') buildCity(); return CITY_LAY }      /* 换排法时走动的人重新站 */
