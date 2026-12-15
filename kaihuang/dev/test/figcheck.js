// 人物画法的冒烟测试。node test/figcheck.js
// 一：原来按档次的画法——所有身量 × 行头 × 档次 × 动作各画一遍。
// 二：按一身具体装备的画法（29b_wear.js）——六职业 × 两阵营 × 全部种族，白装、绿装各档、每件蓝装单穿、全套蓝装、
//     光着的、穿错甲种的、还没出的新装备（假装加几件）、电脑队友各等级的一身，各个动作都画一遍。看会不会抛错。
const fs = require('fs'), rd = f => fs.readFileSync(__dirname + '/../src/' + f + '.js', 'utf8');
if (typeof Path2D === 'undefined') global.Path2D = class { constructor(d) { this.d = d } };      // 图标（33_icon.js）用 Path2D，node 里没有，给个空的
const { FIG, WEAR, ITEM, CLS, FAC, addItem, ICO, DROP3 } = new Function(['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '14_dg3', '14_zone3', '15_raid', '15_tianqing', '16_anim', '14_dg4', '14_zone4', '14_dg5', '29_fig', '29b_wear', '33_icon'].map(rd).join('\n') + '; return { FIG, WEAR, ITEM, CLS, FAC, addItem, ICO, DROP3 }')();
const G = { addColorStop() { } }, P = new Proxy(function () { }, { get: (t, k) => k === 'globalAlpha' ? 1 : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => G : typeof k === 'symbol' ? undefined : P, set: () => true, apply: () => P });
const ACTS = [null, { k: 'slash', p: .4 }, { k: 'slash', p: .7 }, { k: 'shoot', p: .4 }, { k: 'shoot', p: .6 }, { k: 'cast', p: .5 }, { k: 'cast', p: .7 }];
let n = 0; for (const race of Object.keys(FIG.BUILD)) for (const cls of Object.keys(FIG.OUTFIT)) for (let tier = 0; tier < 3; tier++) for (const act of ACTS) { FIG.draw(P, 0, 0, FIG.look(race, cls, tier), { t: 1.3, s: 1, dir: 1, mv: act ? 0 : 1, ph: 1, act, hit: .5 }); n++ }
console.log('按档次：画了', n, '种组合，没有报错');
// 假装别的帮手加了新装备：高档绿装、没单独设计的蓝装、在装备上直接写 look 的、没见过的武器类型
for (const at of ['cloth', 'leather', 'plate']) for (const s of ['head', 'chest', 'hands', 'legs', 'feet']) { addItem({ id: 'zz_g_' + at + '_' + s + '_12', n: '测试', slot: s, at, q: 1, il: 16, tier: 12 }); addItem({ id: 'zz_b_' + at + '_' + s, n: '测试蓝', slot: s, at, q: 2, il: 18 }); addItem({ id: 'zz_e_' + at + '_' + s, n: '测试紫', slot: s, at, q: 3, il: 22 }) }
for (const wt of ['staff', 'bow', 'dagger', 'sword', 'mace']) { addItem({ id: 'zz_g_' + wt + '_12', n: '测试', slot: 'weapon', wt, q: 1, il: 16, tier: 12 }); addItem({ id: 'zz_b_' + wt, n: '测试蓝', slot: 'weapon', wt, q: 2, il: 18 }) }
addItem({ id: 'zz_look', n: '自带样子', slot: 'chest', at: 'plate', q: 2, il: 18, look: { pal: ['#405060', '#202830', '#ffd070', '#802020'], e: 5 } }); addItem({ id: 'zz_axe', n: '怪武器', slot: 'weapon', wt: 'axe', q: 2, il: 18 });
const SL = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet'], ids = Object.keys(ITEM); let m = 0, sets = 0;
const drawAll = (cls, race, fac, eq) => { const L = WEAR.look(cls, race, fac, eq); if (!L.G) throw new Error('没有按装备画'); FIG.top(L); for (const act of ACTS) { FIG.draw(P, 0, 0, L, { t: 1.3, s: 1, dir: act && act.p > .5 ? -1 : 1, mv: act ? 0 : 1, ph: 1, act, hit: .5 }); m++ } sets++ };
for (const cls of Object.keys(CLS)) for (const fac of Object.keys(FAC)) {
  const C = CLS[cls], races = FAC[fac].races, ok = it => !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt);
  for (const race of races) {
    drawAll(cls, race, fac, {}); drawAll(cls, race, fac, WEAR.setEq(cls, 0));
    for (let t = 0; t < 10; t++) drawAll(cls, race, fac, WEAR.setEq(cls, 1, t));
    drawAll(cls, race, fac, WEAR.setEq(cls, 2)); drawAll(cls, race, fac, WEAR.setEq(cls, 2, 14));
    for (let lv = 1; lv <= 22; lv += 3) drawAll(cls, race, fac, WEAR.botEq(cls, lv, '甲乙丙丁'[lv % 4], lv > 15 ? 2 : 0));
  }
  // 每一件能穿的装备单穿在绿装二档上；穿不了的（甲种、武器不对）也画一遍，不许抛错
  for (const id of ids) { const it = ITEM[id]; if (SL.indexOf(it.slot) < 0) continue; const eq = WEAR.setEq(cls, 1, 2); eq[it.slot] = id; if (ok(it) || it.q >= 2) drawAll(cls, races[0], fac, eq) }
  for (const s of SL) { const eq = WEAR.setEq(cls, 1, 3); delete eq[s]; drawAll(cls, races[1], fac, eq) }      // 少穿一件
}
// 敌人的身量也能穿（竞技场的对手、以后的人形首领）
for (const race of Object.keys(FIG.BUILD)) drawAll('warrior', race, 'seal', WEAR.setEq('warrior', 2));
// 同一件装备，两次算出来的样子要一模一样；不同的装备不许撞脸
const a = WEAR.spec('zz_b_plate_chest', 'warrior', 'seal'), b = WEAR.spec('zz_b_plate_chest', 'warrior', 'seal'), k2 = s => [s.k, s.e, s.c1, s.c2, s.c3, s.alt, s.u, s.se, s.thk].join('|');
if (k2(a) !== k2(b)) throw new Error('同一件装备两次样子不一样');
const seen = {}; let dup = 0; for (const id of ids) for (const [cls, fac] of [['warrior', 'seal'], ['mage', 'star'], ['hunter', 'seal'], ['priest', 'seal'], ['rogue', 'star'], ['paladin', 'star']]) { const it = ITEM[id], C = CLS[cls]; if (SL.indexOf(it.slot) < 0 || (it.at && it.at !== C.at) || (it.wt && it.wt !== C.wt)) continue; if (id.indexOf('zz_') === 0) continue; const s = WEAR.spec(id, cls, fac), key = cls + fac + it.slot + '|' + k2(s); if (seen[key]) { dup++; console.log('  撞脸：', id, '和', seen[key]) } else seen[key] = id }
// 配色是从图标那边（33_icon.js）抄来的，那边改了这里要报出来
{ const ic = rd('33_icon'), me = rd('29b_wear'), grab = (src, name) => { const i = src.indexOf('const ' + name + ' = '), j = src.indexOf(name === 'MAT' || name === 'IMAT' ? '};' : '];', i); return src.slice(src.indexOf('=', i) + 1, j).replace(/\s+/g, '').replace(/STEEL_D/g, "'#98a6b6'").replace(/STEEL/g, "'#e4eaf0'") }; if (grab(ic, 'MAT') !== grab(me, 'IMAT')) { console.log('图标的 MAT 配色改过了，29b_wear.js 的 IMAT 要跟着改'); process.exit(1) } if (grab(ic, 'BLADE') !== grab(me, 'IBLADE')) { console.log('图标的 BLADE 配色改过了，29b_wear.js 的 IBLADE 要跟着改'); process.exit(1) } }
console.log('按装备：' + sets + ' 身行头 × 7 个动作 = ' + m + ' 张，没有报错；撞脸 ' + dup + ' 对');
// 团本紫装（帮手「卯」）：每件上身的都要有单独设计（不用兜底的自动画法），每件都要有自己的图标；图标画一遍不报错
{ const raid = ids.filter(id => ITEM[id].q === 3 && ITEM[id].from && DROP3[ITEM[id].from]), miss = [];
  for (const id of raid) { const it = ITEM[id]; if (SL.indexOf(it.slot) >= 0) { const cls = Object.keys(CLS).find(k => !(it.at && it.at !== CLS[k].at) && !(it.wt && it.wt !== CLS[k].wt)); for (const fac of Object.keys(FAC)) if (!WEAR.spec(id, cls, fac).u) miss.push(id + '（身上）') } if (!ICO.art[id]) miss.push(id + '（图标）'); ICO.item(P, it) }
  if (miss.length) console.log('团本紫装：' + raid.length + ' 件，画一遍没有报错；【要补设计】还走兜底画法的：' + miss.join('、') + '（29b_wear.js、33_icon.js 末尾「团本紫装」一段照着加；这里只提醒、不算失败，免得挡住合并）');
  else console.log('团本紫装：' + raid.length + ' 件，身上、图标都是单独设计，画一遍没有报错') }
// 蓝装（帮手「卯」）：每件上身的都要有自己的样子（WEAR_U 里写了 u 单独画、或者 dk 在通用画法上叠标志物），每件都要有自己的图标；只提醒、不算失败
{ const blue = ids.filter(id => ITEM[id].q === 2 && id.slice(0, 3) !== 'zz_'), miss = [];      /* zz_ 开头的是上面假装出来的 */
  for (const id of blue) { const it = ITEM[id]; if (SL.indexOf(it.slot) >= 0) { const cls = Object.keys(CLS).find(k => !(it.at && it.at !== CLS[k].at) && !(it.wt && it.wt !== CLS[k].wt)); const s = cls && WEAR.spec(id, cls, Object.keys(FAC)[0]); if (s && !s.u && !s.dk) miss.push(id + '（身上）') } if (!ICO.art[id]) miss.push(id + '（图标）'); ICO.item(P, it) }
  console.log('蓝装：' + blue.length + ' 件，图标画一遍没有报错' + (miss.length ? '；【要补设计】还走兜底画法的 ' + miss.length + ' 处：' + miss.join('、') : '，身上、图标都有自己的样子')) }
{ let n = 0; for (const id of ids) { ICO.item(P, ITEM[id]); n++ } console.log('图标：全部 ' + n + ' 件画一遍没有报错') }      // 卯：白绿蓝紫每件的图标都过一遍（高档绿装的记号、兜底画法都算上）
if (dup) process.exit(1);
