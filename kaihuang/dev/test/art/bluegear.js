/* 蓝装、高档绿装样板（帮手「卯」）。test/bluesheet.py 在前面加一行 const PAGE = n; 再交给 art.py 画。
   0 凶水泽 1 青岚泽精英 2 黑水玄宫 3 幽都山精英 4 流波海墟 5 涿鹿之野精英 6 北极天柜：每件能上身的，西陆人、东土人各穿一次（别的部位白装），右上放背包图标；戒指、饰品只放图标
   7 绿装十到十四档（九档对照）、8 绿装十五到十九档（十四档对照）：每档六个人（布、皮、板 × 西陆、东土）穿这一档整套，右边这一档的图标
   9 游戏里的大小：手机上一比一（844×390），各副本挑几件穿上，下排绿装十到十九档 */
const PG = typeof PAGE === 'undefined' ? 0 : PAGE;
const FONT = '"Noto Serif CJK SC","Songti SC",serif', SANS = '"Noto Sans CJK SC","PingFang SC",sans-serif';
const VIS = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet'];
const DG = [['凶水泽', '毕方、钦䲹与鼓、九婴', /^e[123]_/], ['青岚泽 · 精英', '白蓑、判木、镇渊', /^(b_m9_|b_panmu$|b_baisuo$|b_zhenyuan$)/], ['黑水玄宫', '蛊雕、九尾狐、窫窳', /^x[123]_/], ['幽都山 · 精英', '白首、乌鬣、蜂君', /^(b_baishou$|b_wulie$|b_fengjun$|b_y8_)/], ['流波海墟', '夔、大蟹、鲲', /^l[123]_/], ['涿鹿之野 · 精英', '戍魁、洪彘、啼虎', /^(b_shukui$|b_heyu$|b_mafu$|b_z9_)/], ['北极天柜', '巴蛇、龙螭、九凤', /^tg[123]_/]];
let c;
function txt(s, x, y, px, col, font, al) { c.font = (font === SANS ? '500 ' : '700 ') + px + 'px ' + (font || FONT); c.textAlign = al || 'center'; c.fillStyle = col || '#e8d8ac'; c.fillText(s, x, y) }
function floor(x0, x1, y) { const g = c.createLinearGradient(0, y - 6, 0, y + 26); g.addColorStop(0, 'rgba(70,62,50,.55)'); g.addColorStop(1, 'rgba(30,27,24,0)'); c.fillStyle = g; c.fillRect(x0, y - 6, x1 - x0, 32) }
function man(x, y, cls, race, fac, eq, k, o) { FIG.draw(c, x, y, WEAR.look(cls, race, fac, eq), Object.assign({ t: 1.2, s: k, dir: 1 }, o || {})) }
function icon(it, x, y, s) { c.fillStyle = '#26221e'; c.strokeStyle = QCOL[it.q] + 'cc'; c.lineWidth = 1.4; c.beginPath(); c.rect(x - s / 2, y - s / 2, s, s); c.fill(); c.stroke(); drawItemIcon(c, it, x, y, s / 28) }
const plain = cls => WEAR.setEq(cls, 0);
const RACE_OF = { warrior: ['dwarf', 'kuafu'], paladin: ['human', 'kuafu'], hunter: ['elf', 'qingqiu'], rogue: ['human', 'qingqiu'], priest: ['human', 'zhong'], mage: ['elf', 'zhong'] };
let W = 1600, H = 900;
if (PG <= 6) {
  const [dn, mobs, re] = DG[PG], all = Object.keys(ITEM).filter(id => ITEM[id].q === 2 && re.test(id)), vis = all.filter(id => VIS.indexOf(ITEM[id].slot) >= 0), oth = all.filter(id => VIS.indexOf(ITEM[id].slot) < 0);
  const per = 5, cw = 290, rh = 300; W = 20 + per * cw; H = 70 + Math.ceil(vis.length / per) * rh + (oth.length ? 190 : 10);
  c = ART_CV(W, H, '#1d1a17'); txt(dn + ' · 蓝装', 24, 42, 26, '#f0dca0', FONT, 'left'); txt(mobs + '｜左西陆、右东土（别的部位白装），右上背包图标', 24 + dn.length * 26 + 110, 41, 14, '#a89c84', SANS, 'left');
  vis.forEach((id, i) => { const it = ITEM[id], x = 20 + (i % per) * cw + cw / 2, gy = 70 + Math.floor(i / per) * rh + 238; floor(x - cw / 2 + 6, x + cw / 2 - 6, gy);
    const cs = Object.keys(CLS).filter(k => canUse(k, it)), a = cs[0], b = cs[cs.length - 1]; const e1 = plain(a), e2 = plain(b); e1[it.slot] = id; e2[it.slot] = id;
    man(x - 70, gy, a, RACE_OF[a][0], 'seal', e1, 3.2); man(x + 50, gy, b, RACE_OF[b][1], 'star', e2, 3.2); icon(it, x + 108, gy - 196, 50);
    txt(it.n, x, gy + 28, 16, '#6aa6ff'); txt(SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : it.wt ? ' · ' + WT_N[it.wt] : ''), x, gy + 46, 12, '#8f8672', SANS) });
  if (oth.length) { const y = 70 + Math.ceil(vis.length / per) * rh + 20; oth.forEach((id, i) => { const it = ITEM[id], x = 90 + i * 200; icon(it, x, y + 64, 110); icon(it, x + 74, y + 104, 30); txt(it.n, x, y + 140, 15, '#6aa6ff'); txt(SLOT_N[it.slot], x, y + 158, 12, '#8f8672', SANS) }) }
} else if (PG === 7 || PG === 8) {
  const TS = PG === 7 ? [9, 10, 11, 12, 13, 14] : [14, 15, 16, 17, 18, 19], rows = [['priest', 'seal', 'human'], ['mage', 'star', 'zhong'], ['hunter', 'seal', 'elf'], ['rogue', 'star', 'qingqiu'], ['warrior', 'seal', 'dwarf'], ['paladin', 'star', 'kuafu']];
  const cw = 132, rh = 236, ic = ['g_cloth_chest_', 'g_leather_chest_', 'g_plate_chest_', 'g_cloth_head_', 'g_leather_head_', 'g_plate_head_', 'g_sword_', 'g_staff_', 'g_bow_', 'g_plate_feet_'];
  W = 120 + rows.length * cw + 5 * 62 + 30; H = 70 + TS.length * rh;
  c = ART_CV(W, H, '#1d1a17'); txt(PG === 7 ? '绿装 · 九到十四档' : '绿装 · 十四到十九档', 24, 42, 26, '#f0dca0', FONT, 'left'); txt(PG === 7 ? '一档一个样子：十 霜白毛边、十一 银钉、十二 白羽、十三 青绿鬼火、十四 星晶，越高越多；九档放在最上面对照' : '涿鹿之野（30–40 级）：十五 赤缨铜钉、十六 护心镜、十七 金云飘带、十八 背上小令旗、十九 金焰，越高越多；十四档放在最上面对照', 290, 41, 14, '#a89c84', SANS, 'left');
  TS.forEach((t, r) => { const gy = 70 + r * rh + 190; floor(0, W, gy); txt(t + ' 档', 24, gy - 160, 18, r === 0 ? '#8f8672' : '#7ad070', FONT, 'left'); txt('装等 ' + (ITEM['g_sword_' + t] ? ITEM['g_sword_' + t].il : ''), 24, gy - 140, 12, '#8f8672', SANS, 'left');
    rows.forEach(([cls, fac, race], i) => { const k = race === 'kuafu' ? 2.1 : 2.6; man(120 + cw * (i + .5), gy, cls, race, fac, WEAR.setEq(cls, 1, t), k); if (r === 0) txt(AT_N[CLS[cls].at] + ' · ' + (fac === 'seal' ? '西陆' : '东土'), 120 + cw * (i + .5), 64, 12, '#8f8672', SANS) });
    ic.forEach((p, j) => { const it = ITEM[p + t]; if (it) icon(it, 120 + rows.length * cw + 40 + (j % 5) * 62, gy - 150 + Math.floor(j / 5) * 70, 56) }) });
} else {
  W = 844; H = 390; c = ART_CV(W, H, '#3a3a30'); txt('游戏里的大小（一比一）：上排各副本蓝装（含北极天柜、洪彘兵器），下排绿装十到十九档', 14, 22, 13, '#e8d8ac', SANS, 'left');
  const sets = [['warrior', 'dwarf', 'seal', { weapon: 'e3_sword', head: 'e3_head3', chest: 'e2_chest3', hands: 'e2_hands', legs: 'e1_legs', feet: 'e1_feet3' }], ['rogue', 'qingqiu', 'star', { weapon: 'b_y8_dagger', head: 'x1_head', chest: 'x2_chest2' in ITEM && ITEM.x2_chest2.at === 'leather' ? 'x2_chest2' : 'e2_chest', hands: 'x1_hands', legs: 'x2_legs', feet: 'x1_feet' }], ['mage', 'zhong', 'star', { weapon: 'l3_staff', head: 'l3_head', chest: 'x2_chest', legs: 'l2_legs', feet: 'l1_feet' }], ['hunter', 'elf', 'seal', { weapon: 'l3_bow', head: 'l3_head2', chest: 'l1_chest', hands: 'l1_hands', feet: 'l2_feet' }], ['paladin', 'kuafu', 'star', { weapon: 'b_y8_mace', head: 'l3_head3', chest: 'l2_chest', hands: 'l2_hands', legs: 'x3_legs', feet: 'x3_feet' }], ['priest', 'human', 'seal', { weapon: 'tg3_staff', head: 'tg3_head', chest: 'tg1_chest', hands: 'tg2_hands', legs: 'tg2_legs', feet: 'tg1_feet' }], ['warrior', 'kuafu', 'star', { weapon: 'tg3_sword', head: 'tg3_head3', chest: 'tg1_chest3', hands: 'tg2_hands3', legs: 'tg2_legs3', feet: 'tg1_feet3' }], ['rogue', 'elf', 'seal', { weapon: 'b_z9_dagger', head: 'tg3_head2', chest: 'tg1_chest2', hands: 'tg2_hands2', legs: 'tg2_legs2', feet: 'tg1_feet2' }]];
  sets.forEach(([cls, race, fac, eq], i) => { const e = WEAR.setEq(cls, 0); for (const s in eq) if (ITEM[eq[s]] && canUse(cls, ITEM[eq[s]])) e[s] = eq[s]; man(50 + i * 92, 190, cls, race, fac, e, race === 'kuafu' ? 1.05 : 1.3, i % 2 ? { act: { k: CLS[cls].wt === 'bow' ? 'shoot' : CLS[cls].wt === 'staff' ? 'cast' : 'slash', p: .5 } } : {}) });
  [10, 11, 12, 13, 14, 15, 16, 17, 18, 19].forEach((t, i) => [['warrior', 'dwarf', 'seal'], ['mage', 'zhong', 'star']].forEach(([cls, race, fac], j) => man(30 + i * 82 + j * 36, 360, cls, race, fac, WEAR.setEq(cls, 1, t), 1.1)));
}
return W + ',' + H;
