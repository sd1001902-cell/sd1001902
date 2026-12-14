#!/usr/bin/env python3
"""装备上身的样板：python3 test/gearsheet.py [页码…] → out/gearsheet.html 和 out/gear_<页>.png
页：0–5 六个职业（上排西陆、下排东土：白装、绿装五档、每件蓝装单穿、全套蓝装）；6 动作和种族；7 蓝装特写；8 游戏里的大小"""
import os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(R, '..', 'src'); O = os.path.join(R, '..', 'out'); os.makedirs(O, exist_ok=True)
js = '\n'.join(open(os.path.join(S, f + '.js'), encoding='utf8').read() for f in ['00_util', '10_data', '11_items', '12_mobs', '29_fig', '29b_wear'])
page = '''<!DOCTYPE html><meta charset=utf8><body style="margin:0;background:#1b1a18"><canvas id=c></canvas><script>''' + js + r'''
const CV = document.getElementById('c'), c = CV.getContext('2d'), FONT = '"Noto Serif CJK SC","Songti SC","Source Han Serif SC",serif', SANS = '"Noto Sans CJK SC","PingFang SC",sans-serif';
const CL = ['warrior', 'paladin', 'hunter', 'rogue', 'priest', 'mage'], FACS = [['seal', 'human', '西陆 · 封星'], ['star', 'zhong', '东土 · 逐星']];
const TN = { cloth: TIER_N.cloth, leather: TIER_N.leather, plate: TIER_N.plate };
function size(w, h) { CV.width = w * 2; CV.height = h * 2; CV.style.width = w + 'px'; CV.style.height = h + 'px'; c.setTransform(2, 0, 0, 2, 0, 0); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#26231f'); g.addColorStop(1, '#1a1816'); c.fillStyle = g; c.fillRect(0, 0, w, h); window.SZ = [w, h] }
function txt(s, x, y, px, col, font, al) { c.font = (font === SANS ? '500 ' : '700 ') + px + 'px ' + (font || FONT); c.textAlign = al || 'center'; c.fillStyle = col || '#e8d8ac'; c.fillText(s, x, y) }
function floor(x0, x1, y) { const g = c.createLinearGradient(0, y - 6, 0, y + 26); g.addColorStop(0, 'rgba(70,62,50,.55)'); g.addColorStop(1, 'rgba(30,27,24,0)'); c.fillStyle = g; c.fillRect(x0, y - 6, x1 - x0, 32) }
function man(x, y, cls, race, fac, eq, k, o) { FIG.draw(c, x, y, WEAR.look(cls, race, fac, eq), Object.assign({ t: 1.2, s: k, dir: 1 }, o || {})) }
const usable = (cls, q) => Object.keys(ITEM).filter(id => { const it = ITEM[id]; return it.q === q && ['weapon', 'head', 'chest', 'hands', 'legs', 'feet'].indexOf(it.slot) >= 0 && canUse(cls, it) });
const ORD = { weapon: 0, head: 1, chest: 2, hands: 3, legs: 4, feet: 5 };
function classPage(ci) {
  const cls = CL[ci], C = CLS[cls], blues = usable(cls, 2).sort((a, b) => ORD[ITEM[a].slot] - ORD[ITEM[b].slot] || ITEM[a].il - ITEM[b].il), cols = 6 + blues.length + 1, cw = 118, x0 = 96, W = x0 + cols * cw + 24, rh = 262, H = 78 + rh * 2 + 10, K = 2.7;
  size(W, H); txt(C.n + ' / ' + CLS_E[cls], 24, 40, 26, '#f0dca0', FONT, 'left'); txt('装备穿在身上的样子　·　' + AT_N[C.at] + '　·　' + WT_N[C.wt] + '　·　一件一件地换：武器、头、胸（连肩和披风）、手、腿、鞋各按实际穿的那件画　·　单穿蓝装的那几个人，别的部位是绿装三档', 24 + (C.n.length + CLS_E[cls].length + 3) * 27, 39, 14, '#a89c84', SANS, 'left');
  FACS.forEach(([fac, race, fn], r) => {
    const gy = 78 + rh * r + 196; floor(0, W, gy); c.save(); c.translate(30, gy - 76); c.rotate(-Math.PI / 2); txt(fn, 0, 0, 17, fac === 'seal' ? '#9fc4f0' : '#f0a890', FONT); c.restore();
    let i = 0; const put = (eq, l1, l2, col) => { const x = x0 + i * cw + cw / 2; man(x, gy, cls, race, fac, eq, K); txt(l1, x, gy + 26, 14, col || '#e8d8ac'); if (l2) txt(l2, x, gy + 43, 11.5, '#8f8672', SANS); i++ };
    put(WEAR.setEq(cls, 0), '白装', '旧' + PIECE_N[C.at].chest + '、旧' + WPN_N[C.wt][0], '#c8c2b6');
    for (let t = 0; t < 5; t++) put(WEAR.setEq(cls, 1, t), '绿装 ' + '一二三四五'[t] + '档', TN[C.at][t] + ' · ' + WPN_N[C.wt][t], '#6ad070');
    for (const id of blues) { const eq = WEAR.setEq(cls, 1, 2); eq[ITEM[id].slot] = id; put(eq, ITEM[id].n, '蓝装 · ' + SLOT_N[ITEM[id].slot], '#6aa6ff') }
    put(WEAR.setEq(cls, 2), '全套蓝装', '星陨遗迹毕业', '#6aa6ff');
    if (r === 0) { c.strokeStyle = 'rgba(232,216,172,.14)'; c.lineWidth = 1; for (const k of [1, 6, 6 + blues.length]) { c.beginPath(); c.moveTo(x0 + k * cw, 62); c.lineTo(x0 + k * cw, H - 8); c.stroke() } }
  });
}
function actPage() {
  const W = 1560, H = 800, K = 2.4; size(W, H); txt('动作和种族', 24, 40, 26, '#f0dca0', FONT, 'left'); txt('换了兵器，挥砍、射箭、施法、走路、挨打的动作还对得上；矮人、精灵、夸父、青丘穿同一身也合身（前五个穿全套蓝装，第六个穿绿装二档）', 180, 39, 14, '#a89c84', SANS, 'left');
  const rows = [['warrior', 'seal', 'human', 'slash'], ['paladin', 'star', 'kuafu', 'slash'], ['hunter', 'seal', 'dwarf', 'shoot'], ['rogue', 'star', 'qingqiu', 'slash'], ['priest', 'seal', 'elf', 'cast'], ['mage', 'star', 'zhong', 'cast']];
  rows.forEach(([cls, fac, race, act], r) => {
    const col = r % 2, row = r >> 1, ox = 20 + col * 780, gy = 262 + row * 244, k = race === 'kuafu' ? 1.9 : K; floor(ox, ox + 760, gy); txt(RACE[race].n + clsN(cls, fac), ox + 8, gy - 168, 15, '#e8d8ac', FONT, 'left');
    const eq = WEAR.setEq(cls, 2), eq2 = WEAR.setEq(cls, 1, 1), ps = act === 'slash' ? [.3, .5, .62] : act === 'shoot' ? [.4, .56, .45] : [.5, .68, .55], xs = [70, 196, 322, 448, 574, 690];
    man(ox + xs[0], gy, cls, race, fac, eq, k); man(ox + xs[1], gy, cls, race, fac, eq, k, { mv: 1, ph: 1.2 }); man(ox + xs[2], gy, cls, race, fac, eq, k, { act: { k: act, p: ps[0] } }); man(ox + xs[3], gy, cls, race, fac, eq, k, { act: { k: act, p: ps[1] } }); man(ox + xs[4], gy, cls, race, fac, eq, k, { dir: -1, hit: .8 }); man(ox + xs[5], gy, cls, race, fac, eq2, k, { act: { k: act, p: ps[2] } });
    ['站', '走', act === 'slash' ? '举' : act === 'shoot' ? '拉弓' : '蓄', act === 'slash' ? '劈' : act === 'shoot' ? '放箭' : '放', '朝左挨打', '绿装二档出手'].forEach((s, i) => txt(s, ox + xs[i], gy + 24, 12, '#8f8672', SANS));
  });
}
function closePage() {
  const ids = Object.keys(ITEM).filter(id => ITEM[id].q === 2 && ORD[ITEM[id].slot] !== undefined).sort((a, b) => ORD[ITEM[a].slot] - ORD[ITEM[b].slot] || ITEM[a].il - ITEM[b].il), per = 9, cw = 170, rh = 330, W = 30 + per * cw, H = 70 + Math.ceil(ids.length / per) * rh, K = 4.6;
  size(W, H); txt('蓝装特写', 24, 40, 26, '#f0dca0', FONT, 'left'); txt('每件单独设计：左边西陆人穿、右边东土人穿（别的部位是白装，好看清这一件）', 150, 39, 14, '#a89c84', SANS, 'left');
  ids.forEach((id, i) => { const it = ITEM[id], cls = CL.find(k => canUse(k, it) && (it.slot !== 'weapon' || 1)), x = 30 + (i % per) * cw + cw / 2, gy = 70 + Math.floor(i / per) * rh + 262; floor(x - cw / 2 + 6, x + cw / 2 - 6, gy);
    const cs = CL.filter(k => canUse(k, it)), a = cs[0], b = cs[cs.length - 1]; const e1 = WEAR.setEq(a, 0), e2 = WEAR.setEq(b, 0); e1[it.slot] = id; e2[it.slot] = id; if (it.slot !== 'head') { e1.head = null; e2.head = null }
    const k = it.slot === 'weapon' ? 3.1 : it.slot === 'head' ? 3.4 : 3.3; man(x - 40, gy, a, 'human', 'seal', e1, k); man(x + 42, gy, b, 'zhong', 'star', e2, k);
    txt(it.n, x, gy + 28, 16, '#6aa6ff'); txt(SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : '') + ' · ' + (it.from ? MOB[it.from].n.split(' · ').pop() : '精英任务'), x, gy + 46, 11.5, '#8f8672', SANS) });
}
function gamePage() {
  const W = 1300, H = 610; size(W, H); txt('游戏里的大小', 24, 40, 26, '#f0dca0', FONT, 'left'); txt('战场上人就这么大（手机上一比一）。一行一个职业：白装、绿装一到五档、九级和十级的电脑队友、全套蓝装', 200, 39, 14, '#a89c84', SANS, 'left');
  c.fillStyle = '#3a3a30'; c.fillRect(0, 60, W, H - 60);
  CL.forEach((cls, r) => FACS.forEach(([fac, race], f) => { const gy = 138 + r * 86, ox = 20 + f * 640; for (let i = 0; i < 9; i++) { const eq = i === 0 ? WEAR.setEq(cls, 0) : i <= 5 ? WEAR.setEq(cls, 1, i - 1) : i === 6 ? WEAR.botEq(cls, 9, '甲') : i === 7 ? WEAR.botEq(cls, 10, '乙') : WEAR.setEq(cls, 2); man(ox + 36 + i * 68, gy, cls, race, fac, eq, 1.14 * 1.1) } }));
}
function draw(p) { if (p < 6) classPage(p); else if (p === 6) actPage(); else if (p === 7) closePage(); else gamePage(); return SZ.join(',') }
draw(+(location.hash.slice(1) || 0));
</script>'''
html = os.path.join(O, 'gearsheet.html'); open(html, 'w', encoding='utf8').write(page)
pages = [int(a) for a in sys.argv[1:]] or list(range(9))
SZ = {6: (1500, 760), 8: (1280, 420)}
for p in pages:
    # 先问页面这一页多大，再按那个大小截
    out = subprocess.run([sys.executable, os.path.join(R, 'shot.py'), html + '#' + str(p), os.path.join(O, 'gear_%d.png' % p), '400', '300', '300', 'draw(%d)' % p, '1'], capture_output=True, text=True).stdout
    w, h = 1800, 620
    for line in out.splitlines():
        if line.startswith('JS>'): w, h = [int(v) for v in line[3:].strip().split(',')]
        elif line.startswith('ERR>'): print(line)
    r = subprocess.run([sys.executable, os.path.join(R, 'shot.py'), html + '#' + str(p), os.path.join(O, 'gear_%d.png' % p), str(w), str(h), '400', '', '2'], capture_output=True, text=True).stdout
    print('第', p, '页', w, 'x', h, r.strip())
