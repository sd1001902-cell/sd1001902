// 整局模拟（第二版，实时）：机器人在地图上找吃的、躲大的，战斗开自动出招，凶性满了按大招，残血了自己吞。
// 量的是真实秒数：地图上走的时间 + 战斗时间，再加每场战斗进出 1.5 秒、每次蜕变 30 秒、每次死 20 秒。
// 用法：node shanhai/tools/sim.js [局数=12] [起始种子=1] [-v]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..');
const ctx = { console, Math, JSON }; vm.createContext(ctx);
for (const f of ['sh-data.js', 'sh-game.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^'use strict';/m, ''), ctx, { filename: f });
const G = vm.runInContext('GAME', ctx), D = vm.runInContext('({STAGES, FORMS, SKILLS, EL, BAT, PARTS})', ctx), PARTS = D.PARTS;
const REAL_T = 0.5, REAL_C = 0.25;   // 估算偏悲观：真打起来带招、先手、吞字收尾，时间约一半、掉血约四分之一（按 2026-12 实测）
const N = +process.argv[2] || 12, SEED0 = +process.argv[3] || 1, DIFF = +((process.argv.find(a => a.startsWith('--diff=')) || '--diff=0').slice(7));
const expDmg = (atk, def) => atk * 1.2 / (1.2 + def / Math.max(1, atk));
const KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };
const kf = (a, b) => a && b && KE[a] === b ? 1.2 : a && b && KE[b] === a ? 0.9 : 1;

function runOne(seed) {
  G.newRun(seed, { diff: DIFF }); let S = G.S;
  const rec = { stages: [], won: false };
  let cur = { t0: 0, b0: 0, deaths: 0, k0: 0, g0: 0, tu0: 0, ba0: 0 };
  let think = 0, inp = {}, dest = null, resting = false, guard = 0, lastChase = 0; const bad = new Set();
  const KILL = rec.kill = {};
  const push = () => { const time = S.time + S.stats.btime; rec.stages.push({ sec: time - cur.t0, bsec: S.stats.btime - cur.b0, battles: S.stats.battles - cur.ba0, deaths: cur.deaths, kills: S.stats.kills - cur.k0, gulps: S.stats.gulps - cur.g0, tuns: S.stats.tuns - cur.tu0 }); };
  while (!S.won && guard++ < 600000) {
    S = G.S; const P = S.P, ps = G.pstat(), hpF = P.hp / ps.hp;
    if (S.dead) { cur.deaths++; const k = String(S.dead.by).replace(/^[白青玄赤黄]/, ''); KILL[S.stage + k] = (KILL[S.stage + k] || 0) + 1; if (cur.deaths > 15) { rec.fail = S.stage; break; } G.revive(); resting = true; continue; }
    if (S.offer) { G.takeOffer(0); continue; }
    if (S.partOffer) { const pp = S.P.pp, low = S.P.parts.map((id, i) => [i, pp[id] || 0]).sort((a, b) => a[1] - b[1])[0]; G.takePart(low && (pp[S.partOffer] || 0) > low[1] ? low[0] : -1); continue; }
    if (!S.B && S.boonQ > 0) { const l = G.boonOffer(); if (l) { G.takeBoon(Math.floor(Math.random() * l.length)); continue; } }
    if (S.ready && !S.B) {
      push(); G.evolve(G.evoOptions()[0]); S = G.S;
      cur = { t0: S.time + S.stats.btime, b0: S.stats.btime, deaths: 0, k0: S.stats.kills, g0: S.stats.gulps, tu0: S.stats.tuns, ba0: S.stats.battles };
      continue;
    }
    if (S.B) {
      S.B.auto = true;
      let cmd = null;
      if (P.rage >= 100) cmd = { k: 'ult' };
      if (hpF < 0.18 && G.alive().some(f => f.hp > f.mhp * 0.35)) cmd = { k: 'flee' };
      G.battleTick(0.1, cmd);
      if (S.B && S.B.end && S.B.end !== 'dead') G.leaveBattle();
      continue;
    }
    think -= 0.1;
    if (think <= 0) {
      think = 0.3; inp = {};
      const vis = S.mons.filter(m => m.hp > 0 && G.monVis(m));
      const evalM = m => {
        if (G.gulpable(m)) return { ok: true, t: 0, cost: 0 };
        if (G.canBrawl(m)) { const e = G.fightEst(m); return { ok: P.hp - e.cost * D.BAT.brawlK > ps.hp * 0.35, t: 1, cost: e.cost * D.BAT.brawlK }; }
        const e = G.fightEst(m), t = e.t * G.hpK() * REAL_T * (m.sp === 'xingtian' ? 1.3 : 1), cost = e.cost * G.hpK() * REAL_C * (m.boss ? 1.2 : 1);
        return { ok: P.hp - cost > ps.hp * (m.boss === 1 ? 0.5 : m.boss === 2 ? 0.25 : 0.4), t, cost };
      };
      const danger = vis.filter(m => (G.isHostile(m) || m.boss === 1) && !evalM(m).ok && Math.hypot(m.x - P.x, m.y - P.y) < (m.hunter ? 6 : m.boss ? 4.4 : 3.5));
      if (danger.length) {
        let bx = 0, by = 0; for (const m of danger) { const d = Math.hypot(P.x - m.x, P.y - m.y) || 0.1; bx += (P.x - m.x) / d; by += (P.y - m.y) / d; }
        inp = { jx: bx, jy: by }; resting = false;
      } else if (resting || hpF < 0.45) {
        resting = hpF < 0.92; inp = {};
      } else {
        let best = null, bv = 0;
        for (const m of vis) {
          if (bad.has(m.id)) continue;
          if (m.boss === 2 && (hpF < 0.9 || P.lv < m.s + 3)) continue;
          const e = evalM(m); if (!e.ok) continue;
          const r = G.relOf(m); let g = G.expOf(m.s); if (r < -4) g *= Math.pow(0.7, (-r - 4) / 2); if (r > 0) g *= 1 + 0.12 * r; if (m.boss) g *= 5; if (m.omen) g *= 3;
          const d = Math.hypot(m.x - P.x, m.y - P.y) / G.pSpeed(), v = g / (d + e.t + 1 + e.cost / ps.hp * 10);
          if (v > bv) { bv = v; best = m; }
        }
        // 成群的小东西：一整群的分量 / 走过去要多久
        let bf = null, bfv = 0;
        if (!process.argv.includes('-nofry')) {
          const cnt = {}; for (const q of S.fry) if (G.fryEd(q) && G.visible(q.x, q.y)) { const c = cnt[q.f] || (cnt[q.f] = { n: 0, x: 0, y: 0, g: 0 }); c.n++; c.x += q.x; c.y += q.y; c.g += G.fryExp(q); }
          for (const id in cnt) { const c = cnt[id], x = c.x / c.n, y = c.y / c.n, v = c.g / (Math.hypot(x - P.x, y - P.y) / G.pSpeed() + 1.2); if (v > bfv) { bfv = v; bf = [x, y]; } }
        }
        if (bf && bfv > bv * 1.1) { best = null; }
        if (S.stage === 5 && hpF > 0.9) { const g = S.mons.filter(m => m.boss === 2 && P.lv >= m.s + 3).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; if (g) best = g; }
        // 奇遇：灵脉站上去、蛋和灵果去捡
        const mai = (S.events || []).find(e => e.k === 'mai' && G.visible(e.x, e.y));
        const it = S.items.filter(i => (i.egg || i.rain) && G.visible(i.x, i.y)).concat((S.caches || []).filter(c => !c.got && G.visible(c.x, c.y))).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
        const mk = (S.marks || []).filter(m => !m.done && m.k !== 'undying' && Math.hypot(m.x - P.x, m.y - P.y) < G.sight() * 1.6).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
        if (mk && !best && !mai) { inp = { goto: [mk.x, mk.y] }; }
        else if (mai && !best) { inp = { goto: [mai.x, mai.y] }; }
        else if (it && (!best || Math.hypot(it.x - P.x, it.y - P.y) < 3)) { inp = { goto: [it.x, it.y] }; }
        else if (best) { inp = G.visible(best.x, best.y) ? { chase: best.id } : { goto: [best.x, best.y] }; lastChase = best.id; dest = null; }
        else if (bf) { inp = { goto: bf }; dest = null; }
        else {
          if (!dest || Math.hypot(dest[0] - P.x, dest[1] - P.y) < 0.6 || Math.random() < 0.02) {
            dest = null; let bd = 1e9;
            for (let k = 0; k < 40; k++) { const x = 2 + Math.floor(Math.random() * (S.n - 4)), y = 2 + Math.floor(Math.random() * (S.n - 4)); if (G.tile(x, y) !== 0) continue; const d = Math.hypot(x - P.x, y - P.y) + (S.seen[G.idx(x, y)] ? 10 : 0) + Math.random() * 4; if (d < bd && d > 3) { bd = d; dest = [x + 0.5, y + 0.5]; } }
          }
          if (dest) inp = { goto: dest };
        }
      }
    }
    if (process.argv.includes('-dbg') && S.time - cur.t0 > 1500 && !rec.dbg) { rec.dbg = 1; const vis = S.mons.filter(m => G.visible(m.x, m.y)); console.log('卡住', 'seed', seed, '蜕', S.stage, 'lv', P.lv, 'P', P.x.toFixed(1), P.y.toFixed(1), 'hp', Math.round(hpF * 100), 'resting', resting, 'inp', JSON.stringify(inp), 'dest', JSON.stringify(dest), 'vis', vis.map(m => G.mname(m) + m.s + (G.isHostile(m) ? '!' : '') + '@' + Math.hypot(m.x - P.x, m.y - P.y).toFixed(1)).join(' '), 'mons', S.mons.length, 'chase', P.chase, 'inv', P.inv.toFixed(1)); }
    // 地图上的两招：追的东西在两到四格外就冲；嘴边一大片吃得动的就大吸；被追就往反方向冲
    if (!process.argv.includes('-nosk') && !S.B) {
      const tgt = inp.chase ? S.mons.find(m => m.id === inp.chase) : null;
      if (!(P.cdDash > 0) && tgt && Math.hypot(tgt.x - P.x, tgt.y - P.y) > 2 && Math.hypot(tgt.x - P.x, tgt.y - P.y) < 4) inp.dash = 1;
      if (!(P.cdSuck > 0)) { const R2 = G.suckR() * 2.2; let n = 0; for (const q of S.fry) if (G.fryEd(q) && Math.hypot(q.x - P.x, q.y - P.y) < R2) n++; if (n >= 7) inp.bigsuck = 1; }
    }
    const ev = G.update(0.1, inp);
    delete inp.dash; delete inp.bigsuck;
    delete inp.chase; delete inp.goto;
    if (ev.some(e => e.t === 'stuck' || e.t === 'lost')) { dest = null; if (lastChase) bad.add(lastChase); }
  }
  S = G.S; push();
  rec.extra = `名山${S.stats.marks || 0} 拾${S.stats.caches || 0} 全图${S.stats.atlas || 0} 跳崖${S.stats.leaps || 0} 伏击${S.stats.ambush || 0} 扑咬${S.stats.pounces || 0} 兆${S.stats.omenGot || 0}/${S.stats.omens || 0} 偷袭${S.stats.sneaks || 0} 被吞${S.stats.swallowed || 0}挣${S.stats.bursts || 0} 夜${S.stats.nights || 0} 部件${S.P.parts.map(id => PARTS[id].n + G.partLv(id)).join('/')} 之力${Object.values(S.P.boons).reduce((a, b) => a + b, 0)} 冲${S.stats.dashes || 0} 大吸${S.stats.bigsucks || 0} 闪${S.stats.dodges || 0} 抢食${S.stats.steals || 0} 小东西${S.stats.fry} 连吞最多${S.stats.maxCombo} 打断${S.stats.cuts} 目标${S.stats.goals} 奇遇${S.stats.events} 甩掉天敌${S.stats.escapes}`;
  rec.won = S.won; rec.route = S.stats.route.map(f => D.FORMS[f].n).join('→');
  rec.book = Object.entries(S.P.book).map(([k, v]) => D.SKILLS[k].n + v).join(' ');
  return rec;
}
const all = []; for (let i = 0; i < N; i++) all.push(runOne(SEED0 + i));
const avg = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const names = ['一蜕 草泽', '二蜕 山涧', '三蜕 青山', '四蜕 群山', '五蜕 山海'];
console.log(`局数 ${N}，通关 ${all.filter(r => r.won).length}，卡住 ${all.filter(r => r.fail).map(r => r.fail).join(',') || '无'}`);
console.log('阶段\t地图秒\t战斗秒\t战斗场\t吞\t一口吞\t吞字\t死\t分钟');
let tot = 0;
for (let s = 0; s < 5; s++) {
  const xs = all.map(r => r.stages[s]).filter(Boolean);
  const min = avg(xs.map(x => (x.sec + x.battles * 1.5 + x.deaths * 20) / 60)) + (s ? 0.5 : 0); tot += min;
  console.log(`${names[s]}\t${avg(xs.map(x => x.sec - x.bsec)).toFixed(0)}\t${avg(xs.map(x => x.bsec)).toFixed(0)}\t${avg(xs.map(x => x.battles)).toFixed(0)}\t${avg(xs.map(x => x.kills)).toFixed(0)}\t${avg(xs.map(x => x.gulps)).toFixed(0)}\t${avg(xs.map(x => x.tuns)).toFixed(0)}\t${avg(xs.map(x => x.deaths)).toFixed(2)}\t${min.toFixed(1)}`);
}
console.log(`合计 ${tot.toFixed(0)} 分钟`);
const K = {}; for (const r of all) for (const k in r.kill) K[k] = (K[k] || 0) + r.kill[k];
console.log('死因', Object.entries(K).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + v).join(' '));
for (const r of all.slice(0, 4)) console.log(r.won ? '通' : '败', r.route, r.extra);
if (process.argv.includes('-v')) for (const r of all) console.log(r.won ? '通' : '败', r.route, r.book);
