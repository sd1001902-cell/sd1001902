// 搬来的妖物、凶兽画法的冒烟测试：每只各画几帧，看有没有缺名字、抛错。node test/dycheck.js
const fs = require('fs');
const GR = { addColorStop() { } }, P = new Proxy(function () { }, { get: (t, k) => k === 'globalAlpha' ? 1 : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => GR : k === 'measureText' ? () => ({ width: 10 }) : typeof k === 'symbol' ? undefined : P, set: () => true, apply: () => P });
global.document = { createElement: () => ({ width: 1, height: 1, getContext: () => P }) }; global.Path2D = function () { return P };
const DY = new Function(fs.readFileSync(__dirname + '/../src/28_dy.js', 'utf8') + '; return DY')();
let n = 0, bad = [];
for (const id of DY.ids()) { try { for (let i = 0; i < 4; i++) DY.mon(P, id, i * .2 + .01); n++ } catch (e) { bad.push(id + ': ' + e.message) } }
for (const id of DY.bossIds()) { try { for (let i = 0; i < 4; i++) DY.boss(P, id, i * .7 + .1, { flinch: i % 2 }); n++ } catch (e) { bad.push('凶兽 ' + id + ': ' + e.message) } }
console.log('妖物', DY.ids().length, '种，凶兽', DY.bossIds().length, '只；画成', n, '；出错', bad.length); for (const b of bad.slice(0, 12)) console.log('  ' + b);
