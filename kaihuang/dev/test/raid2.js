// 第二个团本「天倾墟」：各种装备、各种水平的队伍打一遍，看每个首领打多久、团灭几次、机制做得怎么样。
// 用法：node test/raid2.js [装备=purple|blue] [队伍=none|steady|ok|sloppy|mix] [每个职业几趟=1] [职业=all] [从第几个首领开始=1] [详情=0]
//   purple：玩家一身幽都狱紫装（电脑跟着玩家的装等，所以就是「全队带幽都狱装备」）；blue：一身北极天柜的蓝装。
//   队伍的水平照 test/skill.js（none：原来的电脑，一个错不犯）。玩家的角色也交给电脑打（开自动）。团灭了在区域的复活点站起来接着打，一共最多团灭 MAXW 次（默认 8）。
const K = require('./load.js'), { CLS, CLS_LIST, MOB } = K;
const arg = process.argv, gear = arg[2] || 'purple', team = arg[3] || 'none', N = +arg[4] || 1, list = (arg[5] || 'all') === 'all' ? CLS_LIST : arg[5].split(','), from = (+arg[6] || 1) - 1, detail = arg[7] === '1';
const MAXW = +process.env.MAXW || 8, DG = 'tianqing', bosses = K.raidBosses(DG);
function pick(t, R) { if (t === 'mix') { let r = R(); for (const [k, w] of K.SK_MIX) { r -= w; if (r < 0) { t = k; break } } } const T = K.SK_TIER[t]; return T.lo + (T.hi - T.lo) * R() }
const tot = {}; for (const b of bosses) tot[b] = { n: 0, kill: 0, t: 0, tries: 0, wipe: 0, dead: 0, m: {}, ts: [] };
let wins = 0, runs = 0, allT = 0;
for (const cls of list) for (let i = 0; i < N; i++) {
  const ch = K.gearChar('seal', cls, gear), seed = 6100 + i * 7919 + cls.length * 131, G = K.newDungeon(K.charStats(ch), DG, seed, { auto: true, done: bosses.slice(0, from) }), R = K.mkRng(seed ^ 0x5bd1e995);
  if (team !== 'none') { let j = 0; for (const u of G.party) if (u.kind === 'bot') { u.name += '·' + i + '·' + (j++); u.skill = +pick(team, R).toFixed(2) } }
  runs++; let w = 0, n = 0, cur = null, t0 = 0, d0 = 0; const M = {}, bump = (k, v) => { M[k] = (M[k] || 0) + (v === undefined ? 1 : v) };
  while (G.state !== 'done' && n++ < 30 * 5400) {
    K.tickG(G);
    const B = G.boss; if (B && B.combat && bosses.indexOf(B.mob) >= 0 && cur !== B.mob && !(B.m7main)) { cur = B.mob; t0 = G.t; d0 = G.st.deaths; for (const k in M) delete M[k]; tot[cur].tries++ }
    for (const e of G.ev) {
      switch (e.k) {
        case 'm7goreHit': if (e.boss) { bump('抵角次'); if (!e.tank) bump('抵角没坦克接'); bump('冲的路上挨了', e.n) } break;
        case 'm7sunk': bump('坠海没出来', e.n); break;
        case 'm7lanes': if (e.boss) bump('撼林次'); break;
        case 'm7coreBoom': bump('熔核炸了'); break;
        case 'm7kindleBoom': bump('焚心炸了'); break;
        case 'm7armorEnd': bump('铁甲没射穿'); break;
        case 'm7duelEnd': if (e.lost) bump('斩将输了'); break;
        case 'm7chop': bump('钺斩'); break;
        case 'm7ramBlock': bump('触柱接住'); break;
        case 'm7ramBreak': bump('柱子断了'); break;
        case 'm7flood': bump('泡洪水'); break;
        case 'm7tethHit': bump('线没做对'); break;
        case 'm7tethOk': bump('线做对'); break;
        case 'm7sealOk': if (e.kind === 'neck') bump('封颈'); break;
        case 'm7regrow': bump('长回来'); break;
        case 'm7chorusHit': bump('齐啸头数', e.h); bump('齐啸次'); break;
        case 'm7inherit': bump('承咒'); break;
        case 'enrage': bump('狂暴'); break;
        case 'clear': { const b = e.boss; if (tot[b]) { const T = tot[b]; T.n++; T.kill++; T.t += G.t - t0; T.ts.push(Math.round(G.t - t0)); T.dead += G.st.deaths - d0; for (const k in M) T.m[k] = (T.m[k] || 0) + M[k]; if (detail) console.log(' ', cls, MOB[b].n, '打倒', (G.t - t0).toFixed(0) + 's', '倒', G.st.deaths - d0, JSON.stringify(M)); cur = null } } break;
      }
    }
    G.ev.length = 0;
    if (G.state === 'wipe') { w++; if (cur) { tot[cur].wipe++; if (detail) { const b = G.byId && G.boss; console.log(' ', cls, MOB[cur].n, '团灭', (G.t - t0).toFixed(0) + 's', G.units.filter(u => u.team === 1 && u.alive && u.combat).map(u => u.mob + ':' + Math.round(u.hp / u.hpMax * 100)).join(' '), JSON.stringify(M)) } cur = null } if (w >= MAXW) break; K.retryStage(G) }
  }
  if (G.result === 'win') { wins++; allT += G.t }
  if (detail) console.log(cls, G.result === 'win' ? '打通' : '没打通', (G.t / 60).toFixed(1) + ' 分钟', '团灭', w);
}
console.log(`天倾墟 · ${gear === 'purple' ? '幽都狱紫装' : '蓝装'} · 队伍 ${team}：打通 ${wins}/${runs}${wins ? '，平均 ' + (allT / wins / 60).toFixed(1) + ' 分钟' : ''}`);
for (const b of bosses.slice(from)) { const T = tot[b]; if (!T.tries) continue; const m = Object.keys(T.m).map(k => k + ' ' + (T.m[k] / Math.max(1, T.kill)).toFixed(1)).join('，');
  const ts = T.ts.sort((a, b) => a - b), q = f => ts.length ? ts[Math.min(ts.length - 1, Math.floor(ts.length * f))] : '-';
  console.log(`  ${MOB[b].n}：打倒 ${T.kill}/${runs}，开打 ${T.tries} 次（团灭 ${T.wipe}），打倒的那次平均 ${T.kill ? (T.t / T.kill).toFixed(0) : '-'} 秒（最快 ${q(0)} / 中间 ${q(.5)} / 最慢 ${q(.99)}，狂暴 ${MOB[b].enrage}）、倒 ${T.kill ? (T.dead / T.kill).toFixed(1) : '-'} 人次｜${m}`) }
