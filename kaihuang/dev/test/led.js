// 伤害统计按来源记账（24_led.js）在 node 里查：十八套天赋 + 不点天赋，各进一趟副本（玩家交给电脑打），看每个人的账跟 dmg / heal 对不对得上、「其他」占多少、各来源占比
// 用法：node test/led.js [职业] [LV=40]；DG=youdu 换副本（默认：LV 40 进北极天柜，10 级进星陨遗迹）；SEC=秒 最多打多久（默认打完为止，最多 20 分钟）
const K = require('./load.js'), only = process.argv[2], LV = +process.env.LV || 40;
const DG = process.env.DG || (LV >= 40 ? 'tiangui' : 'ruins'), SEC = +process.env.SEC || 1200;
const NM = k => k === 'auto' ? '普攻' : k === 'pet' ? '契兽' : k === 'tal' ? '天赋' : k === 'pot' ? '药水' : k === 'other' ? '其他' : (K.SK[k] ? K.SK[k].n : k);
const pct = (v, t) => (t > 0 ? v / t * 100 : 0).toFixed(1) + '%';
let bad = 0, worstOther = 0, rows = 0;
function show(G, u, tag) {
  const A = G.led.m[u.id] || { d: {}, h: {}, sd: 0, sh: 0, ab: 0 }, sd = Object.values(A.d).reduce((a, b) => a + b, 0), shd = Object.values(A.h).reduce((a, b) => a + b, 0);
  const okD = Math.abs(sd - u.dmg) < 1 && Math.abs(A.sd - u.dmg) < 1, okH = Math.abs(A.sh - u.heal) < 1 && Math.abs(shd - (A.sh + A.ab)) < 1; if (!okD || !okH) bad++;
  const oth = (A.d.other || 0) / Math.max(1, u.dmg), othH = (A.h.other || 0) / Math.max(1, A.sh + A.ab); worstOther = Math.max(worstOther, u.dmg > 1000 ? oth : 0, A.sh > 1000 ? othH : 0); rows++;
  const top = (M, t) => Object.keys(M).sort((a, b) => M[b] - M[a]).map(k => NM(k) + ' ' + pct(M[k], t)).join(' · ');
  console.log('  ' + tag.padEnd(9, '　') + (u === G.player ? '【你】' : '      ') + '伤害 ' + Math.round(u.dmg) + (okD ? '（账对得上）' : '（账对不上：' + Math.round(sd) + '）') + '  ' + top(A.d, u.dmg));
  if (A.sh + A.ab > 0) console.log('  ' + ''.padEnd(9, '　') + '      治疗 ' + Math.round(u.heal) + ' + 吸收 ' + Math.round(A.ab) + (okH ? '（账对得上）' : '（账对不上：' + Math.round(A.sh) + '）') + '  ' + top(A.h, A.sh + A.ab));
}
function sub(cls, ti) { const T = K.TREE[cls], r = T[ti].role || 'dps'; for (let k = 1; k < 3; k++) { const j = (ti + k) % 3; if ((T[j].role || 'dps') === r) return j } return (ti + 1) % 3 }
for (const cls of K.CLS_LIST) {
  if (only && cls !== only) continue;
  for (let ti = -1; ti < 3; ti++) {
    const ch = K.testChar('seal', 'human', cls); ch.lv = LV; if (ti >= 0) { if (LV <= 10) { for (const t of K.TREE[cls][ti].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id) } else { const fillT = j => { for (const t of K.TREE[cls][j].t) for (let i = 0; i < t.max; i++) K.talAdd(ch, t.id) }; fillT(ti); fillT(sub(cls, ti)) }      /* 发布线没有 talAuto（新天赋规矩还没上线），照老办法点 */ }
    const st = K.dgStats(Object.assign({}, ch, { lv: 10 }), DG), G = K.newDungeon(st, DG, 500 + ti * 77, { auto: true });
    for (let n = 0; n < 30 * SEC && G.state !== 'done'; n++) { K.tickG(G); G.ev.length = 0; if (G.state === 'wipe') K.retryStage(G); if (G.cleared && G.state === 'play') K.nextStage(G) }
    console.log(K.CLS[cls].n + ' · ' + (ti < 0 ? '不点天赋' : K.TREE[cls][ti].n) + '：' + K.DUNGEON[DG].n + ' ' + Math.round(G.t) + ' 秒' + (G.state === 'done' ? '（打完）' : ''));
    show(G, G.player, '');
    for (const u of G.party) if (u !== G.player) show(G, u, K.CLS[u.cls].n);
  }
}
console.log('—— ' + rows + ' 个人的账：对不上 ' + bad + ' 个；「其他」最多占 ' + (worstOther * 100).toFixed(2) + '%');
process.exit(bad ? 1 : 0);
