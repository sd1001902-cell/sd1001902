/* ================= 关卡：主线、不周山、秘境 ================= */
const CHAPTERS = [
  { k: 'nan', n: '南山经', sub: '鹊山之首', boss: 'huahuai', gift: 'jiuwei', scene: 'nan',
    pool: ['xingxing', 'lushu', 'guanguan', 'lili', 'jiuwei', 'xuangui', 'gudiao', 'fenghuang'],
    hills: ['招摇之山', '堂庭之山', '猨翼之山', '杻阳之山', '柢山', '青丘之山', '箕尾之山', '柜山', '长右之山', '羽山', '鹿吴之山', '尧光之山'] },
  { k: 'xi', n: '西山经', sub: '华山之首', boss: 'gu', gift: 'zheng', scene: 'xi',
    pool: ['jufu', 'manman', 'tiangou', 'bifang', 'zheng', 'dijiang', 'qiongqi', 'luwu'],
    hills: ['钱来之山', '太华之山', '小华之山', '符禺之山', '崇吾之山', '章莪之山', '槐江之山', '昆仑之丘', '玉山', '阴山', '天山', '钟山'] },
  { k: 'bei', n: '北山经', sub: '单狐之山', boss: 'paoxiao', gift: 'huashe', scene: 'bei',
    pool: ['jingwei', 'huashe', 'tiangou', 'gudiao', 'xuangui', 'zheng', 'qiongqi', 'bifang', 'jiuwei', 'luwu'],
    hills: ['单狐之山', '求如之山', '带山', '谯明之山', '涿光之山', '虢山', '丹熏之山', '发鸠之山', '阳山', '敦薨之山', '少咸之山', '钩吾之山'] },
];
const PER_CH = 12, MAIN_N = CHAPTERS.length * PER_CH;
// 关卡主题：决定这一关偏哪种敌人，也给提示
const THEMES = {
  均衡: { pick: () => true, tip: '' },
  灼烧: { pick: k => ['jiuwei', 'bifang', 'fenghuang', 'zheng', 'tiangou'].includes(k), tip: '这一关灼烧多，带鹿蜀或者天狗清火。' },
  冰冻: { pick: k => ['xuangui', 'huashe', 'jingwei', 'lushu'].includes(k), tip: '这一关会冰冻，速度快的先手更划算。' },
  厚甲: { pick: k => ['lili', 'tiangou', 'xuangui', 'luwu', 'zheng'].includes(k), tip: '这一关血厚甲硬，带能破甲的（狸力、狰、穷奇）。' },
  速攻: { pick: k => ['xingxing', 'gudiao', 'qiongqi', 'jiuwei', 'manman'].includes(k), tip: '这一关出手快、伤害高，前排要扛得住。' },
  中毒: { pick: k => ['gudiao', 'guanguan', 'jufu'].includes(k), tip: '这一关会叠毒，带鹿蜀清毒。' },
  控制: { pick: k => ['guanguan', 'dijiang', 'jufu', 'huashe', 'zheng'].includes(k), tip: '这一关晕人多，带陆吾、天狗解控，或者先手把它打掉。' },
};
const THEME_SEQ = ['均衡', '均衡', '速攻', '厚甲', '均衡', '灼烧', '均衡', '冰冻', '中毒', '控制', '均衡'];
function mainInfo(i) { const ci = Math.floor((i - 1) / PER_CH), j = (i - 1) % PER_CH + 1, ch = CHAPTERS[ci]; return { i, ci, j, ch, kind: j === PER_CH ? 'boss' : j === 6 ? 'elite' : 'norm', hill: ch.hills[j - 1], code: `${ci + 1}-${j}` }; }
const mainLv = i => i <= 8 ? i : Math.round(1 + (i - 1) * 1.4) - 2;
function buildTeam(keys, lv, opt, r) {
  return keys.map((k, n) => ({ k, lv, aw: opt.aw && r() < opt.aw, sl: 1 + Math.floor(r() * (opt.sl || 0)), ul: 1 + Math.floor(r() * (opt.sl || 0)), mul: opt.mul || 1 }));
}
// 从池子里挑 n 只：前两只尽量合主题；caps 是每一格允许的最高稀有度
function pickKeys(pool, n, theme, rare, r, caps) {
  const th = THEMES[theme] || THEMES.均衡, out = [];
  const take = (src) => { const fresh = src.filter(k => !out.includes(k)); const a = fresh.length ? fresh : src; return a[Math.floor(r() * a.length)]; };
  for (let i = 0; i < n; i++) {
    const cap = caps ? caps[i] : rare;
    const P = pool.filter(k => BK[k].r <= cap), PP = P.length ? P : pool.filter(k => BK[k].r === 0);
    const pref = theme === '均衡' ? [] : PP.filter(k => th.pick(k));
    out.push(take(i < 2 && pref.length ? pref : PP));
  }
  return out;
}
// 主线第 i 关的敌阵
function mainTeam(i) {
  const info = mainInfo(i), r = rng(i * 7919 + 101), lv = mainLv(i), ch = info.ch;
  const ramp = 1 + .015 * (i - 1);
  const rare = i < 6 ? 0 : i < 20 ? 1 : 2;
  const opt = { aw: i > 24 ? (i - 24) / 20 : 0, sl: i > 14 ? Math.min(4, (i - 14) / 6) : 0, mul: ramp };
  if (info.kind === 'boss') {
    const keys = pickKeys(ch.pool, 3, '均衡', 1, r);
    return [{ boss: ch.boss, lv, mul: ramp }, ...buildTeam(keys, lv, { ...opt, mul: ramp * .9 }, r)];
  }
  const theme = THEME_SEQ[(info.j - 1) % THEME_SEQ.length];
  const nR = i < 6 ? 0 : i < 9 ? 1 : i < 15 ? 2 : 3, nG = i >= 30 ? 2 : i >= 20 ? 1 : 0;
  const caps = [0, 1, 2, 3, 4].map(x => x < nG ? 2 : x < nG + nR ? 1 : 0);
  const keys = pickKeys(ch.pool, 5, theme, rare, r, caps);
  const t = buildTeam(keys, lv, opt, r);
  if (info.kind === 'elite') { t[0].mul *= 1.3; t[0].aw = info.ci > 0; t[0].elite = 1; }
  // 坦站前排
  t.sort((a, b) => (BK[b.k].role === '坦') - (BK[a.k].role === '坦'));
  t.theme = theme; return t;
}
function mainTip(i) { const info = mainInfo(i); if (info.kind === 'boss') return BOSS[info.ch.boss].tip; return (THEMES[THEME_SEQ[(info.j - 1) % THEME_SEQ.length]] || {}).tip || ''; }

/* ---------- 不周山 ---------- */
const TOWER_N = 30, TOWER_BOSS = { 10: 'fei', 20: 'jiufeng', 30: 'gonggong' };
const towerLv = f => Math.round(10 + (f - 1) * 1.75);
const TOWER_THEME = ['厚甲', '灼烧', '冰冻', '速攻', '中毒', '控制', '均衡', '灼烧', '厚甲'];
function towerTeam(f) {
  const r = rng(f * 4241 + 7), lv = towerLv(f), ramp = 1.15 + .03 * (f - 1);
  const all = BEASTS.map(b => b.k), opt = { aw: Math.min(1, f / 30), sl: Math.min(4, f / 6), mul: ramp };
  if (TOWER_BOSS[f]) return [{ boss: TOWER_BOSS[f], lv, mul: ramp }, ...buildTeam(pickKeys(all, 3, '均衡', 2, r), lv, { ...opt, mul: ramp * .9 }, r)];
  const theme = TOWER_THEME[(f - 1) % TOWER_THEME.length];
  const t = buildTeam(pickKeys(all, 5, theme, f < 5 ? 1 : 2, r), lv, opt, r);
  t.sort((a, b) => (BK[b.k].role === '坦') - (BK[a.k].role === '坦')); t.theme = theme; return t;
}
function towerTip(f) { if (TOWER_BOSS[f]) return BOSS[TOWER_BOSS[f]].tip; return THEMES[TOWER_THEME[(f - 1) % TOWER_THEME.length]].tip; }

/* ---------- 秘境 ---------- */
const LANDS = [
  { k: 'fire', n: '丹穴', mat: 'fire', king: 'bifang', pool: ['jiuwei', 'bifang', 'zheng', 'tiangou', 'fenghuang'], scene: 'fire' },
  { k: 'ice', n: '弱水', mat: 'ice', king: 'huashe', pool: ['xuangui', 'huashe', 'jingwei', 'lushu'], scene: 'ice' },
  { k: 'thunder', n: '雷泽', mat: 'thunder', king: 'qiongqi', pool: ['xingxing', 'lili', 'jufu', 'gudiao', 'qiongqi'], scene: 'thunder' },
  { k: 'wind', n: '风穴', mat: 'wind', king: 'dijiang', pool: ['guanguan', 'manman', 'dijiang', 'luwu'], scene: 'wind' },
];
const LAND_N = 10;
const landLv = L => 6 + (L - 1) * 6;
const landDrop = L => 1 + Math.round((L - 1) * 5 / 9);
function landTeam(li, L) {
  const land = LANDS[li], r = rng(li * 977 + L * 31), lv = landLv(L), ramp = 1 + .03 * (L - 1);
  const keys = pickKeys(land.pool, 3, '均衡', L < 4 ? 1 : 2, r);
  return [{ k: land.king, king: true, lv, mul: ramp, aw: L >= 6 }, ...buildTeam(keys, lv, { aw: L >= 7 ? .5 : 0, sl: Math.min(4, L / 3), mul: ramp }, r)];
}
