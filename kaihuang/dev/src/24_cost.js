/* ================= 犯错的代价：前四个五人本（帮手「乙」，2026-12-15） =================
   玩家原话：「电脑ai玩家，不可能完全不犯错嘛，也有偶尔犯错，经常犯错的我就给他踢出去，组新的人。」——犯错得有代价，踢人才有意义。
   原来星陨遗迹、凶水泽、黑水玄宫、流波海墟「全经常犯错」的队伍也照样通关。这里只加重犯错的后果，不动首领血量和普攻，不犯错、正常水平的队伍时长基本不变：
   1. 地上的范围（扇形、直线、圈）打在不该站在那儿的人身上，伤害乘 DG_AVK（坦克吃首领正面的扇形是本分，不乘）。越往后的本越重。
   2. 各本机制没处理好的后果加重——数字直接改在各本的数据里，注释里写着原来的数（搜「犯错代价」）。
   3. 「破绽」：在这几个本里吃了一下该躲的（地上的范围、雷环、羽刺、潮水……坦克除外），身上留一层破绽（60 秒，再吃一下重新计时）；一分钟里吃到第三下起，每多一层多挨 DG_SCAR——
      偶尔失误一次能救回来，连着失误就倒，倒下记在他自己头上。同一下机制里连着挨（4 秒以内）算一次。队友格子上一个红点写着层数。
   4. 「越待越疼」：站在光束里（星陨遗迹的扫场光束）一下接一下挨的，连着挨的每一下比上一下多 DG_STAY——
      踩一脚马上出来不要紧，愣在里面不走（经常犯错的人「整个没反应过来」能愣十来秒）几秒就倒。
   5. 「首领更凶」：被首领该躲的招打中一下（同一下机制只算一次），这个首领这一场的伤害多 DG_RAGE（一直叠，团灭重来清掉）——
      一个人老吃机制，全队跟着挨更重的打；屏幕上写是谁吃的。九婴「九首连啼」漏一声它更凶，是同一个意思。
   野外、竞技场、战场、团本、北极天柜都不走这里。 */
const DG_AVK = { ruins: 1.6, xiong: 1.5, xuangong: 2.2, liubo: 1.75 };
const DG_SCAR = { ruins: .8, xiong: 1.5, xuangong: 3, liubo: 3.5 };
const DG_STAY = { ruins: .5 };
const DG_RAGE = { ruins: .05, xiong: .06, xuangong: .1, liubo: .035 };
const dgCostOn = (G, T) => G.kind === 'dungeon' && !G.raid ? T[G.dgId] || 0 : 0;
function dgAvK(G, u, z) { const k = dgCostOn(G, DG_AVK); if (!k || u.team !== 0 || (z.kind === 'cone' && u === G.tank)) return 1; return k }
/* 连着挨（两下之间不超过 gap 秒）：第 n 下乘 1 + n × DG_STAY */
function dgStay(G, u, gap) { const k = dgCostOn(G, DG_STAY); if (!k) return 1; const n = u.stayT !== undefined && G.t - u.stayT <= gap + .05 ? (u.stayN || 0) + 1 : 0; u.stayN = n; u.stayT = G.t; return 1 + n * k }
function dgScar(G, u, src) {
  const k = dgCostOn(G, DG_SCAR); if (!k || u === G.tank) return 1;
  const b = hasBuff(u, 'scar'), n = b ? b.n : 0; if (b && G.t - b.at < 4) return 1 + Math.max(0, n - 3) * k;      // 同一下机制里连着挨：照上一下算，不再叠
  addBuff(u, 'scar', 60, { n: n + 1, at: G.t });
  const B = src ? (src.kind === 'boss' ? src : src.sumBy ? G.byId[src.sumBy] : null) : null, r = dgCostOn(G, DG_RAGE);      // 首领更凶
  if (r && B && B.alive && B.kind === 'boss') { B.dmgK *= 1 + r; B.dgRage = (B.dgRage || 0) + 1; ev(G, { k: 'dgRage', u: B.id, t: u.id, n: B.dgRage }) }
  return 1 + Math.max(0, n - 2) * k;      // 一分钟里第三下起才多挨：偶尔失误一两次不要紧，接二连三就倒
}
/* 画面（40_render.js 的事件转过来；内核不调）：首领头上冒「更凶 ×n」，下面一行字写是谁吃的 */
function dgRageEv(G, e) { const B = G.byId[e.u], u = G.byId[e.t], P = G.player; if (B) ftext(B.x, B.y, 110, '更凶 ×' + e.n, '#ff7050', 13, { vx: 0 }); toast((u === P ? '你' : u ? u.name : '有人') + '吃了机制——首领更凶了（×' + e.n + '）', 'rage'); return true }
