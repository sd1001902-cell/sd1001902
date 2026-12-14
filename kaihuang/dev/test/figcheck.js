// 新人物画法的冒烟测试：所有身量 × 行头 × 档次 × 动作各画一遍，看会不会抛错。node test/figcheck.js
const fs = require('fs'); const FIG = new Function(fs.readFileSync(__dirname + '/../src/29_fig.js', 'utf8') + '; return FIG')();
const G = { addColorStop() { } }, P = new Proxy(function () { }, { get: (t, k) => k === 'globalAlpha' ? 1 : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => G : typeof k === 'symbol' ? undefined : P, set: () => true, apply: () => P });
let n = 0; for (const race of Object.keys(FIG.BUILD)) for (const cls of Object.keys(FIG.OUTFIT)) for (let tier = 0; tier < 3; tier++) for (const act of [null, { k: 'slash', p: .4 }, { k: 'slash', p: .7 }, { k: 'shoot', p: .4 }, { k: 'shoot', p: .6 }, { k: 'cast', p: .5 }, { k: 'cast', p: .7 }]) { FIG.draw(P, 0, 0, FIG.look(race, cls, tier), { t: 1.3, s: 1, dir: 1, mv: act ? 0 : 1, ph: 1, act, hit: .5 }); n++ }
console.log('画了', n, '种组合，没有报错');
