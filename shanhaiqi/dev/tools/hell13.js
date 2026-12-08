// 秘境炼狱的强度怎么定：node tools/hell13.js <fire|ice|thunder|wind> [场数]
// 每一层量两个数：
//   低：照进度玩到打完第七章的七个号（out/snap_*.json 第 7 格，技能压到三级——没进炼狱以前升不上去），八成胜率能扛的倍数，取第三弱的再打九折
//   高：六套流派各带上一只通用的神品（陆吾、凤皇、帝江里最合适的那只），养成是养满的：满级、全五阶、技能五级、御魂六星强满；六成胜率能扛的倍数，取第三强的（三套带一只辅助过得去；不带辅助的最多一套擦边）
// 第一层用低的，第十层用高的，中间按层数在两个数之间挪（各层的妖物不一样，所以每层都量，不是直接在倍数上插）
// 第十层另外把「不带辅助」「带一只」「两只都带」各能扛多少列出来，看是不是「成型流派加辅助神品才打得穿」
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,presetTeam,stdGear,makeGrid,rng,hellStage,BK,HELL_MUL};', ctx);
const A = ctx.API, mk = process.argv[2] || 'fire', N = +process.argv[3] || 10;
const dir = path.join(__dirname, '..', 'out'), SN = fs.readdirSync(dir).filter(f => /^snap_\d+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
function wr(team, st, mul) { let w = 0; const foe = st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })); for (let i = 0; i < N; i++) w += A.makeGrid(team, foe, { rnd: A.rng(i * 13 + 5), env: st.env }).run().win ? 1 : 0; return w / N; }
function needMul(team, st, goal) { let lo = .3, hi = 400; for (let q = 0; q < 13; q++) { const m = Math.sqrt(lo * hi); if (wr(team, st, m) >= goal) lo = m; else hi = m; } return lo; }
const lowTeams = SN.map(sn => sn[7].map(s => ({ ...s, sl: s.sl.map(x => Math.min(3, x)) })));
const inv = t => ({ ...t, lv: 70, adv: 5, sl: [5, 5, 5], gear: A.stdGear(t.k, 6, 15) });   // 12-08 升级放慢以后：走到秘境炼狱第十层的时候大约七十级
const variants = p => { const out = { none: p.team.map(inv) }; for (const [tag, own] of [['l', ['luwu']], ['f', ['fenghuang']], ['d', ['dijiang']], ['all', ['luwu', 'fenghuang', 'dijiang']]]) { const [t] = A.presetTeam(p, k => own.includes(k)); out[tag] = t.map(inv); } return out; };
const r2 = x => +x.toFixed(2), out = [], T0 = Date.now();
for (let n = 0; n < 10; n++) { const st = A.hellStage(mk, n);
  const lows = lowTeams.map(t => needMul(t, st, .8)).sort((a, b) => a - b), low = lows[Math.min(lows.length - 1, 2)] * .9;
  const one = A.PRESETS.map(p => { const V = variants(p); return Math.max(needMul(V.l, st, .6), needMul(V.f, st, .6), needMul(V.d, st, .6)); }), top = one.slice().sort((a, b) => b - a)[2];
  const w = n / 9, mul = Math.pow(low, 1 - w) * Math.pow(top, w); out.push(r2(mul));
  console.log(`${((Date.now() - T0) / 1000).toFixed(0)}s ${st.title} 低 ${low.toFixed(2)}（七个号 ${lows.map(x => x.toFixed(1)).join(' ')}） 高 ${top.toFixed(2)}（六套带一只辅助 ${one.map(x => x.toFixed(1)).join(' ')}） → ${mul.toFixed(2)}`);
  if (n === 9) { console.log('第十层细看（六成胜率能扛的倍数）： 不带通用的 | 带陆吾 | 带凤皇 | 带帝江 | 三只都带');
    for (const p of A.PRESETS) { const V = variants(p); console.log('  ' + A.BK[p.god].n + '·' + p.n, ['none', 'l', 'f', 'd', 'all'].map(t => V[t] ? needMul(V[t], st, .6).toFixed(1).padStart(5) : '    -').join(' | ')); }
    const day40 = SN.map(sn => needMul(sn[16], st, .6)); console.log('  第四十天的七个散队（不凑流派，技能照老规矩是五级）：', day40.map(x => x.toFixed(1)).join(' ')); } }
console.log(`HELL_MUL.${mk} = ${JSON.stringify(out)}`);
