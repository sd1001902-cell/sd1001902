// 铁钩「飞钩」把人拉过来：真的跑一遍内核，玩家站着不动（不开自动、不推摇杆），看拉到哪儿。
// 一、野外：铁钩在原地，人站在它四周各个方向、各个距离；二、副本的石柱旁边：故意让落点压在柱子上，看会不会推出来；三、贴着地图边。
// 查：钩中了没有、拉过来的位置在不在地图里、在不在柱子里、是不是在铁钩跟前、有没有晕、后面的横钩有没有跟上。 node test/pull.js
const K = require('./load.js'), { MOB } = K;
let bad = 0, n = 0; const say = (ok, s) => { n++; if (!ok) bad++; if (!ok || process.env.V) console.log((ok ? '  ok ' : '  错 ') + s) };
function ch(lv) { const c = K.testChar('seal', 'human', 'warrior'); return K.charStats(c) }
function inB(G, u) { const B = G.bounds; return B.t === 'c' ? Math.hypot(u.x, u.y) <= B.r - u.r + .01 : Math.abs(u.x) <= B.w / 2 - u.r + .01 && Math.abs(u.y) <= B.h / 2 - u.r + .01 }
/* 让 e 对着 P 放一次飞钩，跑到拉完为止；返回 { got, P 落点, 横钩跟上没有 } */
function hookOnce(G, e, P, others) {
  for (const u of G.units) if (u.team === 1 && u !== e) { u.alive = false }      // 别的怪先不要（只看这一招）
  e.combat = true; e.reset = false; e.threat = {}; e.threat[P.id] = 100; e.target = P.id; e.bc = null; e.swing = null; e.stun = 0; e.lock = 0;
  for (const ab of e.abil) ab.t = ab.a.k === 'pull' ? 0 : 30;
  P.stun = 0; G.input.mx = G.input.my = 0; let got = null, follow = false, cast = false, t0 = G.t;
  for (let i = 0; i < 30 * 4; i++) {
    K.tickG(G); for (const v of G.ev) { if (v.k === 'mcast' && v.id === 'pull') cast = true; if (v.k === 'pulled' && v.t === P.id) got = { x: P.x, y: P.y, ox: v.ox, oy: v.oy, stun: P.stun }; if (v.k === "mcast" && v.n === "横钩" && got) follow = true } G.ev.length = 0;
    if (got && (follow || G.t - t0 > 3.5)) break;
    P.hp = P.hpMax; for (const o of others || []) { o.hp = o.hpMax }
  }
  return { cast, got, follow };
}
console.log('一、野外，铁钩四周站着不动（8 个方向 × 3 个距离）');
for (const ang of [0, 45, 90, 135, 180, 225, 270, 315]) for (const D of [120, 190, 270]) {
  const G = K.newField(ch(6), 'seal', 900 + ang + D, { auto: false }), P = G.player, e = G.units.find(u => u.mob === 'hook');
  const a = ang * Math.PI / 180; P.x = P.px = e.x + Math.cos(a) * D; P.y = P.py = e.y + Math.sin(a) * D;
  const r = hookOnce(G, e, P), g = r.got;
  if (!g) { say(false, `${ang}° ${D} 码：没钩中（出招 ${r.cast}）`); continue }
  const d = Math.hypot(P.x - e.x, P.y - e.y), want = e.r + P.r + 20, side = ((g.ox - e.x) * (g.x - e.x) + (g.oy - e.y) * (g.y - e.y)) > 0;
  say(inB(G, P) && Math.abs(d - want) < 2 && side && g.stun > 0 && r.follow, `${ang}° ${D} 码：拉到离铁钩 ${d.toFixed(0)} 码（应为 ${want}），在原来那一侧 ${side}，在地图里 ${inB(G, P)}，晕 ${g.stun.toFixed(2)} 秒，横钩跟上 ${r.follow}`);
}
console.log('二、副本石柱旁边（凶水泽火巢那一关的四根柱子）：铁钩和人隔着柱子，落点正好压在柱子上');
{
  const ps = K.dgStats(K.testChar('seal', 'human', 'warrior'), 'xiong'), G = K.newDungeon(ps, 'xiong', 77, { auto: false }); K.nextStage(G);
  const P = G.player, bots = G.party.filter(u => u !== P); for (const b of bots) { b.x = b.px = 500; b.y = b.py = 380; b.stun = 9999 }      /* 队友定住不动：点了天赋的坦克会用盾击、震地打断飞钩（这里只看拉的落点） */
  for (const [i, pl] of G.pillars.entries()) for (const off of [-45, -40, -30, 0, 30]) {
    const e = K.mkMob(G, 'hook', 20, pl.x, pl.y - 70 + (off === 0 ? 0 : 0), {}); e.x = e.px = pl.x + (off > 0 ? 8 : 0); e.y = e.py = pl.y + off - 49; e.hp = e.hpMax = 1e9;      /* 电脑队友点了天赋以后输出高，别让它们在出招前把铁钩打死（这里只看拉的落点） */      // 落点 = 铁钩往人那边 49 码，正好落在柱心附近
    P.x = P.px = pl.x; P.y = P.py = pl.y + 120; P.alive = true; P.hp = P.hpMax;
    const r = hookOnce(G, e, P, bots), g = r.got; e.alive = false;
    if (!g) { say(false, `柱子 ${i} 偏 ${off}：没钩中`); continue }
    const dp = Math.min(...G.pillars.map(q => Math.hypot(P.x - q.x, P.y - q.y) - q.r - P.r));
    say(dp >= -.01 && inB(G, P), `柱子 ${i} 偏 ${off}：拉到 (${P.x.toFixed(0)}, ${P.y.toFixed(0)})，离最近的柱子边 ${dp.toFixed(1)} 码，在场地里 ${inB(G, P)}`);
  }
}
console.log('三、贴着地图边');
{
  const G0 = K.newField(ch(6), 'seal', 5, { auto: false }), B = G0.bounds;
  for (const [ex, ey, ang] of [[B.w / 2 - 30, 0, 0], [-B.w / 2 + 30, 0, 180], [0, B.h / 2 - 30, 90], [0, -B.h / 2 + 30, 270]]) {
    const G = K.newField(ch(6), 'seal', 6 + ex, { auto: false }), P = G.player, e = G.units.find(u => u.mob === 'hook');
    e.x = e.px = e.hx = ex - Math.cos(ang * Math.PI / 180) * 150; e.y = e.py = e.hy = ey - Math.sin(ang * Math.PI / 180) * 150; P.x = P.px = ex; P.y = P.py = ey;
    const r = hookOnce(G, e, P), g = r.got;
    say(!!g && inB(G, P), `边上 ${ang}°：钩中 ${!!g}，拉到 (${P.x.toFixed(0)}, ${P.y.toFixed(0)})，在地图里 ${inB(G, P)}`);
  }
}
console.log(bad ? `有 ${bad} / ${n} 处不对` : `全部 ${n} 处都对`);
process.exit(bad ? 1 : 0);
