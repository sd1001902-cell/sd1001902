// 机器人自动打：node test/sim.js [局数] [职业|all] [详情1]
// 玩家的角色也交给电脑打（auto），看胜率、时长、谁倒了；同一个种子跑两遍对指纹，确认算得一样
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['00_util', '10_data', '20_sim'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n');
const ctx = { module: { exports: {} }, console, process }; vm.createContext(ctx); vm.runInContext(src, ctx);
const { newFight, tickFight, fightHash, CLS } = ctx.module.exports;
const N = +process.argv[2] || 20, who = process.argv[3] || 'all', detail = process.argv[4] === '1';
const SK0 = process.env.SKILL === undefined ? null : +process.env.SKILL;   // SKILL=0 玩家站着不动只按主技能，看电脑队友能不能带过去
function run(cls, seed) {
  const G = newFight(cls, seed, { auto: SK0 === null, noev: true }); let n = 0;
  while (G.state !== 'done' && n++ < 30 * 600) { if (SK0 !== null) { G.input.hold[0] = 1 } tickFight(G) }
  return G;
}
for (const cls of who === 'all' ? ['warrior', 'mage', 'priest'] : [who]) {
  let win = 0, tsum = 0, dead = 0, pdead = 0, miss = 0, shock = 0; const dps = {}, hps = {};
  for (let i = 0; i < N; i++) {
    const G = run(cls, 1000 + i * 7919), t = G.t - G.pullT;
    if (G.result === 'win') { win++; tsum += t } dead += G.st.deaths; if (!G.player.alive) pdead++; shock += G.st.shock;
    for (const u of G.party) { dps[u.cls] = (dps[u.cls] || 0) + u.dmg / t; hps[u.cls] = (hps[u.cls] || 0) + u.heal / t }
    if (detail) console.log(cls, 'seed', 1000 + i * 7919, G.result, t.toFixed(0) + 's', '倒', G.st.deaths, '打断', G.st.intr, '震荡', G.st.shock, '首领剩', Math.round(G.boss.hp / G.boss.hpMax * 100) + '%', G.party.map(u => u.cls[0] + Math.round(u.hp / u.hpMax * 100)).join(' '));
  }
  console.log(`${CLS[cls].n}：胜 ${win}/${N}，平均 ${win ? (tsum / win).toFixed(0) : '-'} 秒，每局倒 ${(dead / N).toFixed(1)} 人，玩家倒 ${pdead} 局，震荡放出来 ${(shock / N).toFixed(1)} 次`);
  console.log('  每秒伤害', Object.keys(dps).map(k => CLS[k].n + ' ' + Math.round(dps[k] / N)).join('，'), '｜每秒治疗', Object.keys(hps).filter(k => hps[k] / N > 5).map(k => CLS[k].n + ' ' + Math.round(hps[k] / N)).join('，'));
}
// 确定性：同种子两遍
const a = run('mage', 4242), b = run('mage', 4242); console.log('同种子两遍指纹', fightHash(a), fightHash(b), fightHash(a) === fightHash(b) ? '一致' : '不一致！');
