// 坦克位置留着挑衅（乙，1.0.2 以后）：各种点法点完，技能栏上该有的有、不该动的没动。哪一条不对就报错退出。
// 用法：node test/tank.js（all.sh 里也跑）
const K = require('./load.js');
let bad = 0;
const ok = (c, msg, ch) => { if (!c) { bad++; console.log('不对：' + msg + (ch ? '｜' + ch.bar.join(',') : '')) } };
const fill = (cls, order, lv) => { const ch = K.newChar('seal', 'human', cls, 't'); ch.lv = lv || 40; for (const ti of order) for (const t of K.TREE[cls][ti].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id); return ch };
const has = (ch, id) => ch.bar.indexOf(id) >= 0;
// 坦克主修 + 各副系：挑衅在，震地 / 灼地、盾击 / 圣锤也在
for (const [cls, sub, tt, aoe, intr] of [['warrior', 1, 'w_taunt', 'w_quake', 'w_bash'], ['warrior', 2, 'w_taunt', 'w_quake', 'w_bash'], ['paladin', 1, 'pl_taunt', 'pl_ground', 'pl_hammer'], ['paladin', 2, 'pl_taunt', 'pl_ground', 'pl_hammer']])
  for (const lv of [20, 30, 40]) { const ch = fill(cls, [0, sub], lv), n = cls + ' 坦克 + 副系 ' + sub + '（' + lv + ' 级）'; ok(K.roleOfChar(ch) === 'tank', n + ' 不是坦克位置', ch); ok(has(ch, tt), n + ' 没有挑衅', ch); ok(has(ch, aoe), n + ' 没有范围仇恨技能', ch); ok(has(ch, intr), n + ' 没有打断', ch) }
// 坦克系自己学的（盾反、镇岳、圣盾）照旧上栏
{ const ch = fill('warrior', [0, 1]); ok(has(ch, 'w_reflect') && has(ch, 'w_mount'), '战士坦克的盾反、镇岳不在栏上', ch) }
{ const ch = fill('paladin', [0, 1]); ok(has(ch, 'pl_shield'), '圣骑士坦克的圣盾不在栏上', ch) }
// 输出、治疗位置照旧：挑衅照样被顶掉
{ const ch = fill('warrior', [1, 2]); ok(K.roleOfChar(ch) === 'dps' && !has(ch, 'w_taunt') && has(ch, 'w_rend'), '输出战士变了', ch) }
{ const ch = fill('paladin', [1, 0]); ok(K.roleOfChar(ch) === 'heal' && has(ch, 'pl_dawn') && !has(ch, 'pl_taunt'), '治疗圣骑士变了', ch) }
{ const ch = fill('paladin', [2, 0]); ok(K.roleOfChar(ch) === 'dps' && has(ch, 'pl_judge') && !has(ch, 'pl_taunt'), '输出圣骑士变了', ch) }
// 先点几点副系（那时算输出位置，挑衅被裂锋顶了），再点满坦克系：挑衅回来
{ const ch = K.newChar('seal', 'human', 'warrior', 't'); ch.lv = 40; for (const t of K.TREE.warrior[1].t.slice(0, 4)) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id); ok(!has(ch, 'w_taunt'), '先点破阵时挑衅应该被顶掉', ch);
  for (const t of K.TREE.warrior[0].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id); ok(K.roleOfChar(ch) === 'tank' && has(ch, 'w_taunt') && has(ch, 'w_quake'), '点成坦克以后挑衅没回来', ch) }
// 自己在技能页把挑衅换下来：再点天赋不放回；自己放回去以后取消记号
{ const ch = fill('warrior', [0]), sl = ch.bar.indexOf('w_taunt'); K.barSwap(ch, sl, 'w_rend'); ok(ch.tkOff === 1 && !has(ch, 'w_taunt'), '自己换下挑衅没记上', ch);
  for (const t of K.TREE.warrior[1].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id); ok(!has(ch, 'w_taunt'), '自己换下的挑衅被放回来了', ch);
  K.barSwap(ch, sl, 'w_taunt'); ok(!ch.tkOff && has(ch, 'w_taunt'), '自己放回挑衅以后记号没取消', ch) }
// 老存档（1.0.2 以前点出来的坦克，挑衅被断岳 / 普照顶掉）：读档放回一次；记了 tkFix 以后不再管
{ const ch = fill('warrior', [0]); ch.bar[ch.bar.indexOf('w_taunt')] = 'w_cleave'; ch.tal.w24 = 1; delete ch.tkFix; K.talFix(ch); K.tkFix(ch); ok(has(ch, 'w_taunt') && !has(ch, 'w_cleave') && ch.tkFix === 1, '老存档战士坦克没放回挑衅', ch);
  ch.bar[ch.bar.indexOf('w_taunt')] = 'w_cleave'; K.tkFix(ch); ok(!has(ch, 'w_taunt'), 'tkFix 跑了第二次', ch) }
{ const ch = fill('paladin', [0]); ch.bar[ch.bar.indexOf('pl_taunt')] = 'pl_dawn'; ch.tal.l24 = 1; delete ch.tkFix; K.tkFix(ch); ok(has(ch, 'pl_taunt') && !has(ch, 'pl_dawn'), '老存档圣骑士坦克没放回喝令', ch) }
// 老存档的输出战士：读档不动
{ const ch = fill('warrior', [1, 2]), before = ch.bar.join(','); delete ch.tkFix; K.tkFix(ch); ok(ch.bar.join(',') === before, '老存档输出战士读档被动了', ch) }
// 重置天赋：技能栏回到职业默认（挑衅在），自己换下的记号清掉
{ const ch = fill('warrior', [0]); K.barSwap(ch, ch.bar.indexOf('w_taunt'), 'w_rend'); ch.gold = 1e6; K.talReset(ch); ok(has(ch, 'w_taunt') && !ch.tkOff, '重置天赋以后挑衅不在或记号没清', ch) }
// 电脑坦克（24_bottal.js）照旧有挑衅
for (const c of ['warrior', 'paladin']) for (const lv of [10, 20, 30, 40]) { const s = K.botSheet(c, lv, 'seal', '某人'); ok(s.sk.indexOf(c === 'warrior' ? 'w_taunt' : 'pl_taunt') >= 0, c + ' ' + lv + ' 级电脑坦克没有挑衅') }
if (bad) { console.log('坦克挑衅：' + bad + ' 处不对'); process.exit(1) }
console.log('坦克挑衅：各种点法都对（坦克留挑衅、输出治疗照旧、自己换下的不放回、老存档放回一次、重置清记号、电脑坦克有挑衅）');
