// 野外精英单挑：六个职业各在精英的等级上（比等级低一档的绿装、3 瓶药）自动打 N 局，看打不打得过、要多久、挨了几下能躲的招。
// node test/elite.js [局数 6] [精英名，不写就是当前地图上的全部]
const K = require('./load.js'), { CLS, CLS_LIST, MOB, ZONE } = K;
const N = +process.argv[2] || 6, only = process.argv[3];
function charAt(cls, lv) {
  const ch = K.newChar('seal', 'human', cls, 't'); ch.lv = lv; ch.pot = 3;
  if (lv >= 2) for (const s of K.SLOTS) if (s !== 'trinket' && !(s === 'ring' && lv < 4) && !(s === 'head' && lv < 5)) ch.eq[s] = K.greenFor(cls, s, Math.max(0, K.tierOf(lv) - (lv >= 9 ? 0 : 1)));
  let go = true; while (go) { go = false; for (const tr of K.TREE[cls]) for (const t of tr.t) if (!go && K.talAdd(ch, t.id)) go = true }
  return ch;
}
for (const E of ZONE.elites) {
  if (only && E.mob !== only) continue; const D = MOB[E.mob];
  console.log(`—— ${D.n}（${E.lv} 级）：` + D.abil.map(a => a.n + (a.an ? '〔' + a.an + '〕' : '')).join('、'));
  for (const cls of CLS_LIST) {
    let win = 0, deaths = 0, tt = 0, zoneHit = 0, hpLeft = 0; const cnt = {};
    for (let i = 0; i < N; i++) {
      const ch = charAt(cls, E.lv), G = K.newField(K.charStats(ch), 'seal', 500 + i * 977, { auto: true, at: [E.x + 150, E.y + 30] }); G.autoMob = [E.mob]; G.player.pot = 3;
      let done = false, n = 0;
      for (; n < 30 * 240 && !done; n++) {
        K.tickG(G);
        for (const e of G.ev) { if (e.k === 'kill' && e.mob === E.mob) done = true; else if (e.k === 'respawn') deaths++; else if (e.k === 'dmg' && e.t === G.player.id && e.av && e.v > 0) zoneHit++; else if (e.k === 'mcast' && e.n) cnt[e.n] = (cnt[e.n] || 0) + 1; else if (e.k === 'pulled') cnt['被钩'] = (cnt['被钩'] || 0) + 1 }
        G.ev.length = 0;
      }
      if (done) { win++; tt += n / 30; hpLeft += G.player.alive ? G.player.hp / G.player.hpMax : 0 }
    }
    console.log(`  ${CLS[cls].n}：打赢 ${win}/${N}，平均 ${(tt / Math.max(1, win)).toFixed(0)} 秒，剩血 ${Math.round(hpLeft / Math.max(1, win) * 100)}%，死 ${deaths} 次，挨了能躲的招 ${(zoneHit / N).toFixed(1)} 下/局｜出招 ` + Object.keys(cnt).map(k => k + ' ' + (cnt[k] / N).toFixed(1)).join('、'));
  }
}
