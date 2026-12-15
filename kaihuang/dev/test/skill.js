// 电脑队友的水平：各种水平的队伍打副本，看通关率、时长、倒人、团灭、每人犯了几次错。
// 用法：node test/skill.js [副本=ruins|xiong|xuangong|youdu|all] [每个职业几趟=2] [队伍=none,steady,ok,sloppy,mix] [职业=all]
//   none：原来的电脑（不设水平，一个错不犯）；steady：全是很稳的；ok：全是偶尔犯错的（正常水平）；sloppy：全是经常犯错的；mix：照招人的比例随机抽（大多偶尔犯错，少数经常犯错，极少数很稳）
//   玩家的角色也交给电脑打（开自动，不犯错），跟 sim.js dg 一样；LAZY=1 是玩家站着不动只按第一个技能。团灭了从这一关重来，最多重来 5 次。
//   PSK=1：玩家自己（开着自动）也带上同样的水平——「全队」都这个水平（玩家的打断还是不会漏，那一段不归水平管）。
//   HASH=1：只看确定性——同一个种子、同一队「经常犯错」的人跑两遍，指纹要一样。
const K = require('./load.js'), { CLS, CLS_LIST } = K;
const arg = process.argv, dgs = (arg[2] || 'all') === 'all' ? ['ruins', 'xiong', 'xuangong', 'youdu'] : arg[2].split(','), N = +arg[3] || 2, teams = (arg[4] || 'none,steady,ok,sloppy,mix').split(','), list = (arg[5] || 'all') === 'all' ? CLS_LIST : arg[5].split(',');
const V = [1.5, 5];      /* 跟 67_party.js 的 CREW_V 对上 */
const TN = { none: '原来（不犯错）', steady: '全很稳', ok: '全偶尔犯错（正常）', sloppy: '全经常犯错', mix: '随机路人' };
/* 给队友定水平：tier 档里均匀抽一个数；mix 先按比例抽档 */
function pick(team, R) { let t = team; if (t === 'mix') { let r = R(); for (const [k, w] of K.SK_MIX) { r -= w; if (r < 0) { t = k; break } } } const T = K.SK_TIER[t]; return T.lo + (T.hi - T.lo) * R() }
function setTeam(G, team, R, run) { if (team === 'none') return; let i = 0; for (const u of G.party) if (u.kind === 'bot' || (process.env.PSK && u === G.player)) { u.name = u.name + '·' + run + '·' + (i++); u.skill = +pick(team, R).toFixed(2) } }
function one(dg, cls, team, i) {
  const ch = K.DUNGEON[dg].gearIl ? K.gearChar('seal', cls, process.env.GEAR || 'purple') : K.testChar('seal', 'human', cls), seed = 3000 + i * 7919, G = K.newDungeon(K.dgStats(ch, dg), dg, seed, { auto: !process.env.LAZY }), R = K.mkRng(seed ^ 0x5bd1e995);
  if (process.env.LAZY) G.input.hold[0] = 1; setTeam(G, team, R, i);
  const raid = !!K.DUNGEON[dg].raid, cap = 30 * (raid ? 5400 : 1800); let n = 0, w = 0;
  while (G.state !== 'done' && n++ < cap) {
    K.tickG(G); G.ev.length = 0;
    if (G.state === 'wipe') { w++; if (w > 5) break; K.retryStage(G) }
    else if (G.cleared && G.state === 'play') K.nextStage(G);
  }
  const bots = G.party.filter(u => u.kind === 'bot'), mis = { hit: 0, intr: 0, die: 0, gap: 0, pull: 0 }, per = [];
  for (const u of bots) { const m = u.mis || {}; for (const k in mis) mis[k] += m[k] || 0; if (u.skill !== undefined) per.push({ tier: K.skTier(u.skill), m, t: G.t }) }
  return { win: G.result === 'win', t: G.t, deaths: G.st.deaths, wipes: w, mis, nb: bots.length, per, hash: K.fightHash(G) };
}
if (process.env.HASH) {
  for (const dg of dgs) { const a = one(dg, 'mage', 'sloppy', 1), b = one(dg, 'mage', 'sloppy', 1); console.log(K.DUNGEON[dg].n + ' 经常犯错的队伍同种子两遍', a.hash, b.hash, a.hash === b.hash ? '一致' : '不一致！', '（倒 ' + a.deaths + ' 人次、团灭 ' + a.wipes + ' 次）') }
  process.exit(0);
}
const rows = [], byTier = {};
for (const dg of dgs) for (const team of teams) {
  let win = 0, T = 0, tw = 0, D = 0, W = 0, n = 0, nb = 0; const mis = { hit: 0, intr: 0, die: 0, gap: 0, pull: 0 };
  for (const cls of list) for (let i = 0; i < N; i++) {
    const r = one(dg, cls, team, i); n++; if (r.win) { win++; tw += r.t } T += r.t; D += r.deaths; W += r.wipes; nb += r.nb; for (const k in mis) mis[k] += r.mis[k];
    for (const p of r.per) { const b = byTier[p.tier] || (byTier[p.tier] = { n: 0, t: 0, hit: 0, intr: 0, die: 0, gap: 0, pull: 0, sc: [] }); b.n++; b.t += p.t; for (const k of ['hit', 'intr', 'die', 'gap', 'pull']) b[k] += p.m[k] || 0; b.sc.push(((p.m.hit || 0) + 1.5 * (p.m.intr || 0) + 2.5 * (p.m.die || 0) + .5 * (p.m.gap || 0) + (p.m.pull || 0)) / Math.max(1, p.t / 300)) }
  }
  const per = k => (mis[k] / nb).toFixed(1);
  const row = `${K.DUNGEON[dg].n} | ${TN[team]} | ${win}/${n} | ${(tw / Math.max(1, win) / 60).toFixed(1)} 分 | ${(D / n).toFixed(1)} | ${(W / n).toFixed(2)} | ${per('hit')} / ${per('intr')} / ${per('die')} / ${per('gap')} / ${per('pull')}`;
  rows.push(row); console.log(row);
}
console.log('\n副本 | 队伍 | 通关 | 通关的平均时长 | 每趟倒人次 | 每趟团灭 | 每个电脑每趟：吃机制 / 漏打断 / 倒下 / 发呆 / 抢开怪');
for (const r of rows) console.log(r);
console.log('\n按这个人的水平分（每个电脑、按 5 分钟折算的失误分——跟游戏里小卡上的评价一个算法：吃机制 1、漏打断 1.5、倒下 2.5、发呆 0.5、抢开怪 1；评价：≤' + V[0] + ' 很稳，≤' + V[1] + ' 偶尔失误，再多 老犯错）');
for (const t of ['steady', 'ok', 'sloppy']) { const b = byTier[t]; if (!b) continue; b.sc.sort((x, y) => x - y); const q = f => b.sc[Math.min(b.sc.length - 1, Math.floor(b.sc.length * f))].toFixed(1); const pc = f => Math.round(b.sc.filter(f).length / b.sc.length * 100); console.log(`${K.SK_TIER[t].n}（${b.n} 人次）：每 5 分钟 吃机制 ${(b.hit / b.t * 300).toFixed(2)}，漏打断 ${(b.intr / b.t * 300).toFixed(2)}，倒下 ${(b.die / b.t * 300).toFixed(2)}，发呆 ${(b.gap / b.t * 300).toFixed(2)}；失误分 中位 ${q(.5)}，十分位 ${q(.1)}–${q(.9)}；评成 很稳 ${pc(v => v <= V[0])}% / 偶尔失误 ${pc(v => v > V[0] && v <= V[1])}% / 老犯错 ${pc(v => v > V[1])}%`) }
