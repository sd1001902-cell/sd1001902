/* 团本紫装样板（帮手「卯」）。test/raidsheet.py 在前面加一行 const PAGE = n; 再交给 art.py 画。
   0 全套：六职业 × 两阵营，左边凶水泽蓝装全套、右边团本紫装全套（按职业能拿到的那几件）
   1 每件特写：能上身的每一件紫装，西陆人、东土人各穿一次（别的部位是白装），旁边放大的背包图标
   2 图标：二十几件紫装的图标按首领排，每个首领一张画像，下面一排同部位的蓝装图标比着看
   3 动作：每个职业穿全套紫装——站、走、举、劈（射、放）、挨打、朝左
   4 游戏里的大小：手机上一比一
   5 手机上一比一（844×390）：幽都狱新加的鼍、鸓、颙几件穿上
   6 手机上一比一（844×390）：天倾墟紫装
   7 天倾墟紫装每件特写（跟 1 一样，只放天倾墟的）
   第 3 页（动作）穿的是天倾墟那身（天倾墟没有的部位用幽都狱的） */
const PG = typeof PAGE === 'undefined' ? 0 : PAGE;
const FONT = '"Noto Serif CJK SC","Songti SC",serif', SANS = '"Noto Sans CJK SC","PingFang SC",sans-serif';
const CL = ['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'mage'], FACS = [['seal', 'human', '西陆 · 封星'], ['star', 'zhong', '东土 · 逐星']];
const VIS = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet'];
const RB = typeof RAID_BOSS !== 'undefined' ? RAID_BOSS : Object.keys(DROP3);
const purplesAll = () => Object.keys(ITEM).filter(id => ITEM[id].q === 3 && ITEM[id].from && DROP3[ITEM[id].from]);
const isTQ = id => String(ITEM[id].from).slice(0, 3) === 'tq_';      /* 天倾墟（第二个团本）掉的 */
const purples = () => purplesAll().filter(id => !isTQ(id)), tqPurples = () => purplesAll().filter(isTQ);
const raidSet = cls => { const eq = WEAR.setEq(cls, 2); for (const id of purples()) { const it = ITEM[id]; if (VIS.indexOf(it.slot) >= 0 && canUse(cls, it)) eq[it.slot] = id } return eq };
const tqSet = cls => { const eq = raidSet(cls); for (const id of tqPurples()) { const it = ITEM[id]; if (VIS.indexOf(it.slot) >= 0 && canUse(cls, it)) eq[it.slot] = id } return eq };      /* 天倾墟有的部位换成天倾墟的，其余还是幽都狱的 */
const plain = cls => WEAR.setEq(cls, 0);
let c;
function txt(s, x, y, px, col, font, al) { c.font = (font === SANS ? '500 ' : '700 ') + px + 'px ' + (font || FONT); c.textAlign = al || 'center'; c.fillStyle = col || '#e8d8ac'; c.fillText(s, x, y) }
function floor(x0, x1, y) { const g = c.createLinearGradient(0, y - 6, 0, y + 26); g.addColorStop(0, 'rgba(70,62,50,.55)'); g.addColorStop(1, 'rgba(30,27,24,0)'); c.fillStyle = g; c.fillRect(x0, y - 6, x1 - x0, 32) }
function man(x, y, cls, race, fac, eq, k, o) { FIG.draw(c, x, y, WEAR.look(cls, race, fac, eq), Object.assign({ t: 1.2, s: k, dir: 1 }, o || {})) }
function icon(it, x, y, s) { c.fillStyle = '#26221e'; c.strokeStyle = QCOL[it.q] + 'cc'; c.lineWidth = 1.4; c.beginPath(); c.rect(x - s / 2, y - s / 2, s, s); c.fill(); c.stroke(); drawItemIcon(c, it, x, y, s / 28) }
const bossN = b => MOB[b].n.split(' · ').pop();
let W = 1600, H = 900;
if (PG === 0) {
  const cw = 190, rh = 270; W = 40 + 6 * cw + 20; H = 70 + CL.length * rh;
  c = ART_CV(W, H, '#1d1a17'); txt('团本紫装 · 全套', 24, 42, 26, '#f0dca0', FONT, 'left'); txt('每行一个职业，西陆、东土各三个：一身最好的蓝装（北极天柜）、一身幽都狱紫装、天倾墟紫装（前四个首领掉的部位换上，其余是幽都狱的）', 230, 41, 13, '#a89c84', SANS, 'left');
  CL.forEach((cls, r) => { const gy = 70 + r * rh + 215; floor(0, W, gy); txt(CLS[cls].n + ' / ' + CLS_E[cls], 24, gy - 190, 16, '#e8d8ac', FONT, 'left');
    FACS.forEach(([fac, race, fn], f) => { const x0 = 40 + f * 3 * cw; man(x0 + cw * .5, gy, cls, race, fac, WEAR.setEq(cls, 2), 2.8); man(x0 + cw * 1.5, gy, cls, race, fac, raidSet(cls), 2.8); man(x0 + cw * 2.5, gy, cls, race, fac, tqSet(cls), 2.8); txt(fn + ' · 蓝装', x0 + cw * .5, gy + 26, 12, '#6aa6ff', SANS); txt(fn + ' · 幽都狱', x0 + cw * 1.5, gy + 26, 12, '#c58cff', SANS); txt(fn + ' · 天倾墟', x0 + cw * 2.5, gy + 26, 12, '#e8b8ff', SANS) }) });
} else if (PG === 1 || PG === 7) {
  const ids = (PG === 7 ? tqPurples() : purples()).filter(id => VIS.indexOf(ITEM[id].slot) >= 0), per = 5, cw = 290, rh = 300; W = 20 + per * cw; H = 70 + Math.ceil(ids.length / per) * rh;
  c = ART_CV(W, H, '#1d1a17'); txt(PG === 7 ? '天倾墟紫装 · 每件特写' : '团本紫装 · 每件特写', 24, 42, 26, '#f0dca0', FONT, 'left'); txt('能上身的每一件：左边西陆人、右边东土人穿（别的部位是白装、不戴帽，好看清这一件），右上是背包里的图标', 300, 41, 14, '#a89c84', SANS, 'left');
  ids.forEach((id, i) => { const it = ITEM[id], x = 20 + (i % per) * cw + cw / 2, gy = 70 + Math.floor(i / per) * rh + 238; floor(x - cw / 2 + 6, x + cw / 2 - 6, gy);
    const cs = CL.filter(k => canUse(k, it)), a = cs[0], b = cs[cs.length - 1]; const e1 = plain(a), e2 = plain(b); e1[it.slot] = id; e2[it.slot] = id;
    man(x - 70, gy, a, 'human', 'seal', e1, 3.2); man(x + 50, gy, b, 'zhong', 'star', e2, 3.2); icon(it, x + 108, gy - 196, 50);
    txt(it.n, x, gy + 28, 16, '#c58cff'); txt(SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : it.wt ? ' · ' + WT_N[it.wt] : '') + ' · ' + bossN(it.from), x, gy + 46, 12, '#8f8672', SANS) });
} else if (PG === 2) {
  const bs = RB.filter(b => DROP3[b]), rh = 190; W = 1500; H = 80 + bs.length * rh + 150;
  c = ART_CV(W, H, '#1d1a17'); txt('团本紫装 · 背包图标', 24, 42, 26, '#f0dca0', FONT, 'left'); txt('按首领排：左边是首领，右边是它掉的每一件（大的 = 背包里点开的大小，小的 = 背包格子的大小）', 300, 41, 14, '#a89c84', SANS, 'left');
  bs.forEach((b, r) => { const y = 80 + r * rh; c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(10, y, W - 20, rh - 12); try { if (MOB[b].art[0] === 'human') { const e = WEAR.setEq('priest', 0); for (const id of tqPurples()) if (ITEM[id].from === b && VIS.indexOf(ITEM[id].slot) >= 0) e[ITEM[id].slot] = id; man(110, y + 150, 'priest', 'human', 'star', e, 2.2) } else drawDyBoss(c, 110, y + 150, MOB[b].art[1], { s: .62, t: 1 }) } catch (e) { } txt(MOB[b].n, 110, y + 172, 14, '#e8d8ac');
    const th = (typeof RAID_THEME !== 'undefined' && RAID_THEME[b]) || ['', '']; txt(th[0] + '｜' + th[1], 230, y + 24, 12, '#8f8672', SANS, 'left');
    DROP3[b].forEach((o, i) => { const it = ITEM[o.id], x = 290 + i * 165; icon(it, x, y + 92, 96); icon(it, x + 64, y + 136, 32); txt(it.n, x, y + 162, 13, '#c58cff') }) });
  { const y = 80 + bs.length * rh + 20; txt('比一比：同部位的蓝装（北极天柜，满级最好的蓝装）', 24, y, 14, '#a89c84', SANS, 'left'); ['tg3_head3', 'tg3_head', 'tg1_chest3', 'tg1_chest', 'tg2_hands3', 'tg2_hands2', 'tg1_feet3', 'tg2_legs3', 'tg3_sword', 'tg3_mace', 'tg3_bow', 'tg3_staff'].filter(id => ITEM[id]).forEach((id, i) => { const it = ITEM[id], x = 70 + i * 115; icon(it, x, y + 60, 72); txt(it.n, x, y + 112, 12, '#6aa6ff') }) }
} else if (PG === 3) {
  const cw = 172, rh = 250; W = 40 + 2 * 6 * cw; H = 70 + 3 * rh;
  c = ART_CV(W, H, '#1d1a17'); txt('团本紫装 · 动作', 24, 42, 26, '#f0dca0', FONT, 'left'); txt('穿全套紫装：站、走、举、出手、挨打、朝左走——兵器、披风、飘带、翅、獠牙不穿模', 230, 41, 14, '#a89c84', SANS, 'left');
  const rows = [['warrior', 'seal', 'dwarf', 'slash'], ['paladin', 'star', 'kuafu', 'slash'], ['hunter', 'seal', 'elf', 'shoot'], ['rogue', 'star', 'qingqiu', 'slash'], ['priest', 'seal', 'human', 'cast'], ['mage', 'star', 'zhong', 'cast']];
  rows.forEach(([cls, fac, race, act], r) => { const col = r % 2, row = r >> 1, ox = 30 + col * 6 * cw, gy = 70 + row * rh + 200, k = race === 'kuafu' ? 1.85 : 2.3, eq = tqSet(cls); floor(ox, ox + 6 * cw - 10, gy); txt(RACE[race].n + clsN(cls, fac), ox + 6, gy - 178, 15, '#e8d8ac', FONT, 'left');
    const ps = act === 'slash' ? [.3, .48] : act === 'shoot' ? [.4, .56] : [.5, .68];
    [[{}, '站'], [{ mv: 1, ph: 1.2, t: 1.7 }, '走'], [{ act: { k: act, p: ps[0] } }, act === 'slash' ? '举' : act === 'shoot' ? '拉弓' : '蓄'], [{ act: { k: act, p: ps[1] } }, act === 'slash' ? '劈' : act === 'shoot' ? '放箭' : '放'], [{ hit: .8 }, '挨打'], [{ dir: -1, mv: 1, ph: 2.6, t: 2.3 }, '朝左走']].forEach(([o, n], i) => { man(ox + cw * (i + .5), gy, cls, race, fac, eq, k, o); txt(n, ox + cw * (i + .5), gy + 24, 12, '#8f8672', SANS) }) });
} else if (PG === 5) {
  /* 5 手机上一比一（844×390）：幽都狱新加的鼍、鸓、颙几件穿上（其余部位是别的团本紫装），上排西陆、下排东土，每人站一个、出手一个 */
  W = 844; H = 390; c = ART_CV(W, H, '#3a3a30'); txt('游戏里的大小（一比一）：幽都狱新加的鼍、鸓、颙紫装穿在身上（其余部位是别的团本紫装）', 14, 22, 13, '#e8d8ac', SANS, 'left');
  const NEW = ['r5_chest3', 'r5_feet2', 'r5_legs', 'r6_staff', 'r6_hands3', 'r6_legs2', 'r7_bow', 'r7_hands2', 'r7_feet'];
  const setN = cls => { const eq = raidSet(cls); for (const id of NEW) { const it = ITEM[id]; if (it && canUse(cls, it)) eq[it.slot] = id } return eq };
  const R = { warrior: ['dwarf', 'kuafu'], paladin: ['human', 'kuafu'], hunter: ['elf', 'qingqiu'], rogue: ['human', 'qingqiu'], priest: ['human', 'zhong'], mage: ['elf', 'zhong'] };
  [['seal', 0, 180], ['star', 1, 350]].forEach(([fac, ri, gy]) => CL.forEach((cls, i) => { const race = R[cls][ri], k = race === 'kuafu' ? 1.05 : 1.3, x = 44 + i * 136, eq = setN(cls); man(x, gy, cls, race, fac, eq, k); man(x + 58, gy, cls, race, fac, eq, k, { act: { k: CLS[cls].wt === 'bow' ? 'shoot' : CLS[cls].wt === 'staff' ? 'cast' : 'slash', p: .5 } }) }));
} else if (PG === 6) {
  /* 6 手机上一比一（844×390）：天倾墟紫装（前四个首领掉的部位换上，其余是幽都狱的），上排西陆、下排东土，每人站一个、出手一个 */
  W = 844; H = 390; c = ART_CV(W, H, '#3a3a30'); txt('游戏里的大小（一比一）：天倾墟紫装（犀渠鞋、鲲鹏腿、相柳头、三祝手和兵器；其余部位是幽都狱的）', 14, 22, 13, '#e8d8ac', SANS, 'left');
  const R = { warrior: ['dwarf', 'kuafu'], paladin: ['human', 'kuafu'], hunter: ['elf', 'qingqiu'], rogue: ['human', 'qingqiu'], priest: ['human', 'zhong'], mage: ['elf', 'zhong'] };
  [['seal', 0, 185], ['star', 1, 355]].forEach(([fac, ri, gy]) => CL.forEach((cls, i) => { const race = R[cls][ri], k = race === 'kuafu' ? 1.05 : 1.3, x = 44 + i * 136, eq = tqSet(cls); man(x, gy, cls, race, fac, eq, k); man(x + 58, gy, cls, race, fac, eq, k, { act: { k: CLS[cls].wt === 'bow' ? 'shoot' : CLS[cls].wt === 'staff' ? 'cast' : 'slash', p: .5 } }) }));
} else {
  W = 1560; H = 560; c = ART_CV(W, H, '#1d1a17'); txt('团本紫装 · 游戏里的大小', 24, 42, 26, '#f0dca0', FONT, 'left'); txt('手机上一比一。每个职业：第一排西陆蓝装、西陆紫装、东土蓝装、东土紫装；第二排紫装出手、走路；第三排换个种族', 340, 41, 14, '#a89c84', SANS, 'left');
  c.fillStyle = '#3a3a30'; c.fillRect(0, 60, W, H - 60);
  CL.forEach((cls, i) => FACS.forEach(([fac, race], f) => { const x = 60 + i * 250 + f * 118, gy = 210; man(x, gy, cls, race, fac, WEAR.setEq(cls, 2), 1.25); man(x + 56, gy, cls, race, fac, raidSet(cls), 1.25); man(x, gy + 145, cls, race, fac, raidSet(cls), 1.25, { act: { k: CLS[cls].wt === 'bow' ? 'shoot' : CLS[cls].wt === 'staff' ? 'cast' : 'slash', p: .5 } }); man(x + 56, gy + 145, cls, race, fac, raidSet(cls), 1.25, { mv: 1, ph: 1, t: 2 }); man(x + 28, gy + 290, cls, FAC[fac].races[2], fac, raidSet(cls), 1.25) }));
}
return W + ',' + H;
