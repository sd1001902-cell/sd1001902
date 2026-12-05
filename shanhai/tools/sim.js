// 整局模拟：一个「谨慎的玩家」机器人从小虫一路吃到山海之主，量每一蜕要多少回合、点几下、死几次。
// 用法：node shanhai/tools/sim.js [局数=20] [起始种子=1] [--path=随机|偏五行]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..');
const ctx = { console, Math, JSON, Date };
vm.createContext(ctx);
for (const f of ['sh-data.js', 'sh-game.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^'use strict';/m, ''), ctx, { filename: f });
const G0 = vm.runInContext('GAME', ctx), D = vm.runInContext('({STAGES, FORMS, SKILLS, EL})', ctx);

const G = Object.create(G0);
G.step = function (a) { const e = G0.step(a); if (process.argv.includes('-g') && G0.S.stage === 5 && G0.S.mons.some(m => m.boss === 2 && G0.cheb(m, G0.S.P) <= 2)) console.log('   act', JSON.stringify(a), e.map(x => x.t + (x.d ? ':' + x.d : '')).join(' ')); return e; };
Object.defineProperty(G, 'S', { get() { return G0.S; } });
const N = +process.argv[2] || 20, SEED0 = +process.argv[3] || 1;
const pathMode = (process.argv.find(a => a.startsWith('--path=')) || '--path=top').slice(7);

function expDmg(atk, def) { return atk * 1.2 / (1.2 + def / Math.max(1, atk)); }

function runOne(seed) {
  G.newRun(seed);
  let S = G.S;
  const rec = { stages: [], won: false, turns: 0 };
  let cur = { turns: 0, taps: 0, deaths: 0, kills: 0, gulps: 0, casts: 0, minHp: 1 };
  let k0 = 0, g0 = 0;
  let snap = G.dump(), target = null, dest = null, resting = false, lastTarget = null, stuck = 0;
  const tap = () => cur.taps++;
  let guard = 0;
  while (!S.won && guard++ < 60000) {
    S = G.S; const P = S.P, ps = G.pstat();
    // 死了：从这一蜕开头重来
    if (S.dead) {
      cur.deaths++; tap(); KILL[S.stage + ' ' + String(S.dead.by).replace(/^[白青玄赤黄]/, '') + (S.dead.by && /[白青玄赤黄]/.test(S.dead.by[0]) ? '' : '')] = (KILL[S.stage + ' ' + String(S.dead.by).replace(/^[白青玄赤黄]/, '')] || 0) + 1;
      if (process.argv.includes('-d')) { const P = S.P, ms = S.mons.filter(m => G.cheb(m, P) <= 3).map(m => G.mname(m) + m.s + (G.isHostile(m) ? '!' : '') + '@' + G.cheb(m, P)); console.log('死', S.stage, 'lv' + P.lv, S.dead.by, ms.join(' ')); }
      if (cur.deaths > 12) { rec.fail = S.stage; break; }
      G.revive(); S = G.S; target = null; dest = null; resting = true; continue;
    }
    if (S.offer) { tap(); const o = S.offer; let pick = 0; let drop = -1;
      if (P.sk.length >= 4 && !P.sk.find(k => k.id === o.list[0])) { let lo = 9; P.sk.forEach((k, i) => { if (k.id !== P.inn && k.lv < lo) { lo = k.lv; drop = i; } }); }
      G.takeOffer(pick, drop); continue; }
    if (S.ready) {
      tap(); tap();
      const opts = G.evoOptions(); const f = pathMode === 'rand' ? opts[Math.floor(Math.random() * opts.length)] : opts[0];
      cur.turns = S.turn - (S.stageStart || 0); cur.kills = S.stats.kills - k0; cur.gulps = S.stats.gulps - g0;
      rec.stages.push(cur);
      G.evolve(f); snap = G.dump(); S = G.S; k0 = S.stats.kills; g0 = S.stats.gulps;
      cur = { turns: 0, taps: 0, deaths: 0, kills: 0, gulps: 0, casts: 0, minHp: 1 }; target = null; dest = null;
      continue;
    }
    const hpF = P.hp / ps.hp; cur.minHp = Math.min(cur.minHp, hpF);
    if (process.argv.includes('-g') && S.stage === 5) { const g = S.mons.find(m => m.boss === 2 && G.cheb(m, P) <= 2); if (g) console.log('T' + S.turn, 'lv' + P.lv, (hpF * 100 | 0) + '%', G.mname(g) + g.s, 'hp' + g.hp + '/' + G.mstat(g).hp, 'd' + G.cheb(g, P), 'host' + G.isHostile(g), 'tile' + G.tile(g.x, g.y), JSON.stringify(P.st)); }
    const vis = S.mons.filter(m => m.hp > 0 && G.visible(m.x, m.y));
    const threats = vis.filter(m => G.isHostile(m) && (G.relOf(m) >= -1 || m.boss));
    // 估一估打这一只要挨多少
    const evalM = m => {
      if (G.gulpable(m)) return { ok: true, cost: 0, t: 0 };
      const pe = G.form().el, KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };
      const kf = (a, b) => a && b && KE[a] === b ? 1.2 : a && b && KE[b] === a ? 0.9 : 1;
      const ms = G.mstat(m), my = expDmg(ps.atk, ms.def) * kf(pe, m.el), th = expDmg(ms.atk, ps.def) * kf(m.el, pe);
      const t = Math.ceil(m.hp / my) + (m.sp === 'xingtian' && !m.revived ? 2 : 0), others = vis.filter(q => q !== m && G.isHostile(q) && G.cheb(q, P) <= 2 && !G.gulpable(q)).reduce((a, q) => a + expDmg(G.mstat(q).atk, ps.def), 0);
      const cost = (t - 0.5) * (th + others) * (m.boss === 1 ? 1.25 : m.boss === 2 ? 1.1 : 1);
      return { ok: P.hp - cost > ps.hp * (m.boss === 1 ? 0.55 : m.boss === 2 ? 0.25 : 0.4), cost, t };
    };
    // 歇着：血少、身边没有要咬你的
    if (resting) { if (hpF > 0.92 || threats.some(m => G.cheb(m, P) <= 3)) resting = false; else { G.step({ t: 'rest' }); continue; } }
    // 有凶物贴脸、自己打不过：跑
    const near = threats.filter(m => G.cheb(m, P) <= (m.beh === 'wander' && !m.ang ? 1 : 3));
    const danger = near.filter(m => !evalM(m).ok || (m.boss === 2 && P.lv < m.s + 3));
    if (danger.length && hpF < 0.95) {
      // 有能用的控制就先用
      const ctl = P.sk.find(k => D.SKILLS[k.id].t === 'act' && k.cd === 0 && ['hou', 'yin', 'hundun', 'leigu', 'tusi'].includes(k.id));
      if (ctl) { const tgs = G.skillTargets(ctl.id); const tg = D.SKILLS[ctl.id].r ? (tgs.find(m => danger.includes(m)) || null) : null; if (!D.SKILLS[ctl.id].r || tg) { tap(); cur.casts++; G.step({ t: 'skill', id: ctl.id, target: tg && tg.id }); continue; } }
      let best = null, bd = -1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const x = P.x + dx, y = P.y + dy; if (G.monAt(x, y)) continue; const t = G.tile(x, y); if (t === 1 || (t === 2 && !(G.form().el === '水'))) continue;
        const d = Math.min(...danger.map(m => Math.hypot(m.x - x, m.y - y))); if (d > bd) { bd = d; best = [dx, dy]; }
      }
      if (best) { if (target !== 'flee') { tap(); target = 'flee'; } G.step({ t: 'move', dx: best[0], dy: best[1] }); continue; }
    }
    // 贴脸咬你的、打得过：先咬它
    const adj = threats.find(m => G.cheb(m, P) === 1 && !danger.includes(m));
    if (adj) { if (lastTarget !== adj.id) { tap(); lastTarget = adj.id; } G.step({ t: 'move', dx: adj.x - P.x, dy: adj.y - P.y }); continue; }
    if (hpF < 0.45 && !threats.length) { tap(); resting = true; target = null; continue; }
    // 第五蜕：够大了就直奔凶兽
    if (S.stage === 5 && hpF > 0.9) {
      const g = S.mons.filter(m => m.boss === 2 && P.lv >= m.s + 3).sort((a, b) => G.cheb(a, P) - G.cheb(b, P))[0];
      if (g) {
        if (lastTarget !== g.id) { tap(); lastTarget = g.id; }
        const k = P.sk.find(q => D.SKILLS[q.id].t === 'act' && q.cd === 0 && (D.SKILLS[q.id].r === 0 ? G.cheb(g, P) <= 2 : G.skillTargets(q.id).includes(g)));
        if (k && G.cheb(g, P) <= 3) { cur.casts++; tap(); G.step({ t: 'skill', id: k.id, target: g.id }); continue; }
        if (G.cheb(g, P) === 1) { G.step({ t: 'move', dx: g.x - P.x, dy: g.y - P.y }); continue; }
        const st = G.nextStep(g.x, g.y); if (st && (st[0] || st[1])) { G.step({ t: 'move', dx: st[0], dy: st[1] }); continue; }
      }
    }
    // 挑吃的：值多少 / 要多久
    let best = null, bv = 0;
    for (const m of vis) {
      const e = evalM(m); if (!e.ok) continue;
      if (m.boss === 2 && (hpF < 0.9 || P.lv < m.s + 3)) continue;
      const r = G.relOf(m); let g = G.expOf(m.s); if (r < -4) g *= Math.pow(0.7, (-r - 4) / 2); if (r > 0) g *= 1 + 0.12 * r; if (m.boss) g *= 5;
      const d = G.cheb(m, P), v = g / (d + e.t + 1 + e.cost / ps.hp * 8);
      if (v > bv) { bv = v; best = m; }
    }
    if (best) {
      if (lastTarget !== best.id) { tap(); lastTarget = best.id; }
      dest = null;
      // 能放的伤害本事先放
      const atkSk = P.sk.find(k => D.SKILLS[k.id].t === 'act' && k.cd === 0 && ['tuhuo', 'shuijian', 'pu', 'chong', 'leigu', 'tuntian'].includes(k.id) && !G.gulpable(best));
      if (atkSk) {
        const tgs = G.skillTargets(atkSk.id);
        if (D.SKILLS[atkSk.id].r === 0 ? G.cheb(best, P) <= 3 : tgs.includes(best)) { cur.casts++; tap(); G.step({ t: 'skill', id: atkSk.id, target: best.id }); continue; }
      }
      if (G.cheb(best, P) === 1) { G.step({ t: 'move', dx: best.x - P.x, dy: best.y - P.y }); continue; }
      const st = G.nextStep(best.x, best.y);
      if (st && (st[0] || st[1])) { G.step({ t: 'move', dx: st[0], dy: st[1] }); continue; }
    }
    // 没东西吃：往没去过的地方走
    if (!dest || (P.x === dest[0] && P.y === dest[1]) || stuck > 6) {
      tap(); stuck = 0;
      // 最近的一块没看过的地方
      let bd = 1e9; dest = null;
      for (let k = 0; k < 60; k++) {
        const x = 2 + Math.floor(Math.random() * (S.n - 4)), y = 2 + Math.floor(Math.random() * (S.n - 4));
        if (G.tile(x, y) !== 0) continue; const seen = S.seen[G.idx(x, y)];
        if (vis.some(m => !evalM(m).ok && Math.hypot(m.x - x, m.y - y) < 5) || (S.bossAt && !S.bossDone && Math.hypot(S.bossAt.x - x, S.bossAt.y - y) < 7 && P.lv < S.bossAt.s)) continue;
        const d = Math.hypot(x - P.x, y - P.y) + (seen ? 12 : 0) + (Math.random() * 4);
        if (d < bd && d > 3) { bd = d; dest = [x, y]; }
      }
      if (S.stage < 5 && !S.bossDone && S.bossAt && P.lv >= S.bossAt && false) dest = [S.bossAt.x, S.bossAt.y];
      if (S.stage === 5) { const g = S.mons.filter(m => m.boss === 2).sort((a, b) => a.s - b.s)[0]; if (g && P.lv >= g.s + 3 && hpF > 0.9) dest = [g.x, g.y]; }
      if (!dest) { G.step({ t: 'rest' }); continue; }
    }
    const st = G.nextStep(dest[0], dest[1]);
    if (st && (st[0] || st[1])) { const bx = P.x; G.step({ t: 'move', dx: st[0], dy: st[1] }); if (G.S.P.x === bx) stuck++; }
    else { stuck++; G.step({ t: 'rest' }); }
  }
  S = G.S;
  cur.turns = S.turn - (S.stageStart || 0); cur.kills = S.stats.kills - k0; cur.gulps = S.stats.gulps - g0; rec.stages.push(cur);
  rec.won = S.won; rec.turns = S.turn; rec.route = S.stats.route.map(f => D.FORMS[f].n).join('→'); rec.kills = S.stats.kills; rec.deaths = S.stats.deaths;
  rec.sk = S.P.sk.map(k => D.SKILLS[k.id].n + k.lv).join(' ');
  return rec;
}

// 估时间：一回合动画 0.16 秒；一次「点」（挑目标、点地面、选本事）算 2.5 秒；蜕变 30 秒；死一次 20 秒
function minutes(st) { return (st.turns * 0.16 + st.taps * 2.5 + st.deaths * 20) / 60; }

const KILL = {};
const all = [];
for (let i = 0; i < N; i++) { const r = runOne(SEED0 + i); all.push(r); }
const avg = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const names = ['一蜕 草泽', '二蜕 山涧', '三蜕 青山', '四蜕 群山', '五蜕 山海'];
console.log(`局数 ${N}，通关 ${all.filter(r => r.won).length}，卡死 ${all.filter(r => r.fail).map(r => r.fail).join(',') || '无'}`);
console.log('阶段\t回合\t点击\t吞\t一口吞\t死\t最低血\t估时(分)');
let totMin = 0;
for (let s = 0; s < 5; s++) {
  const xs = all.map(r => r.stages[s]).filter(Boolean);
  const m = avg(xs.map(minutes)) + (s ? 0.5 : 0); totMin += m;
  console.log(`${names[s]}\t${avg(xs.map(x => x.turns)).toFixed(0)}\t${avg(xs.map(x => x.taps)).toFixed(0)}\t${avg(xs.map(x => x.kills || 0)).toFixed(0)}\t${avg(xs.map(x => x.gulps || 0)).toFixed(0)}\t${avg(xs.map(x => x.deaths)).toFixed(2)}\t${(avg(xs.map(x => x.minHp)) * 100).toFixed(0)}%\t${m.toFixed(1)}`);
}
console.log(`合计估时 ${totMin.toFixed(0)} 分钟；平均回合 ${avg(all.map(r => r.turns)).toFixed(0)}；平均死 ${avg(all.map(r => r.deaths)).toFixed(1)} 次`);
if (process.argv.includes('-v')) for (const r of all) console.log(r.won ? '通' : '败', r.turns, r.route, r.kills, '死' + r.deaths, r.sk);

console.log(Object.entries(KILL).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>k+':'+v).join('  '));
