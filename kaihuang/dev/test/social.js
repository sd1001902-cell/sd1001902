// 活人感（26_social.js）在 node 里跑：模拟玩家的规模、每天怎么变、频道里说了什么、公会、副本补位。
// 用法：node test/social.js [log|days|guild|party|all] [分钟数]
//   log   从今晚 20:30 起跑 N 分钟（默认 20），把世界频道打出来
//   days  名单规模、等级分布、各钟点在线人数，往后推 30 天看变化
//   guild 建公会、收人、往后拨几天看成员涨级和新申请
//   party 进副本时电脑队友换成在线的公会成员
const fs = require('fs'), path = require('path'), vm = require('vm');
const files = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '14_dg3', '14_zone3', '15_raid', '16_anim', '14_dg4', '14_dg5', '14_zone4', '15_tianqing', '20_sim', '21_tal2', '21_raidmap', '21_skill', '22_arena', '23_mech4', '23_mech5', '23_mech6', '23_raid2', '23_mech7', '25_char', '26_social'];      // 跟 test/load.js 一样把后来加的内核文件都装上（少了 23_mech6 时进副本会报 mech6Stage 没定义）
const src = files.map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n') + '\nmodule.exports = { get SAVE() { return SAVE }, set CH(v) { CH = v }, get CH() { return CH }, SOC, socWorld, socTick, socDays, socDayN, socT, socHour, socOnline, socOnlineList, socLv, socLast, guildNew, guildDays, guildAccept, guildLv, guildMem, socGuildOnline, socialParty, socHear, newChar, testChar, newDungeon, charStats, DUNGEON, CLS, LV_CAP, SOC_PERS, SOC_SCHED, mkRng, socWarm, socialRecruit, socialKicked, socRep, socSkill, SOC_T };';
const ctx = { module: { exports: {} }, console, process, localStorage: { getItem: () => null, setItem: () => { } } }; vm.createContext(ctx); vm.runInContext(src, ctx);
const K = ctx.module.exports, mode = process.argv[2] || 'all', mins = +process.argv[3] || 20;
K.SOC.rnd = K.mkRng(20261215);
const at = (dn, h) => K.socT(dn, h), setNow = t => { K.SOC.shift = t - Date.now() }, hhmm = t => { const d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) };
const today = K.socDayN(Date.now());
setNow(at(today, 20.5));
const W = K.socWorld(); const P = W.P;
const ch = K.testChar('star', 'zhong', 'priest'); ch.name = '扶摇'; K.SAVE.chars.push(ch); K.SAVE.cur = 0; K.CH = ch;
const nm = s => s === -1 ? '【你】' + ch.name : s === -2 ? '【系统】' : !P[s] ? '（第 ' + s + ' 号）' : P[s].n + '（' + K.socLv(W, P[s], K.SOC.shift + Date.now()) + '）';      // 名单里找不到的（比如被踢走的人）只写号，别让测试崩
function run(fromT, minutes, show) {
  const got = [], gg = [], seen = new Set(), harvest = () => { for (const m of W.log[ch.fac]) if (m.t >= fromT && !seen.has(m)) { seen.add(m); got.push(m) } if (ch.guild) for (const m of ch.guild.log) if (m.t >= fromT && !seen.has(m)) { seen.add(m); gg.push(m) } };      /* 频道只留 90 条，按时间收 */
  for (let s = 0; s < minutes * 60; s++) { setNow(fromT + s * 1000); K.socTick(fromT + s * 1000); if (s % 30 === 29) harvest() } harvest(); got.sort((a, b) => a.t - b.t); gg.sort((a, b) => a.t - b.t);
  if (show) { console.log('—— 世界频道（' + ch.fac + '），' + hhmm(fromT) + ' 起 ' + minutes + ' 分钟，' + got.length + ' 条 ——'); for (const m of got) console.log(hhmm(m.t), nm(m.s) + '：' + m.x) }
  if (show && ch.guild) { console.log('—— 公会频道，' + gg.length + ' 条 ——'); for (const m of gg) console.log(hhmm(m.t), nm(m.s) + '：' + m.x) }
  return got.length;
}
const hist = (f) => { const h = {}; for (const p of P) if (!f || p.f === f) { const b = Math.min(K.LV_CAP, Math.floor(K.socLv(W, p, K.SOC.shift + Date.now()) / 5) * 5); h[b] = (h[b] || 0) + 1 } return Object.keys(h).map(k => k + '+:' + h[k]).join(' ') };
if (mode === 'days' || mode === 'all') {
  console.log('名单', P.length, '人；西陆', P.filter(p => p.f === 'seal').length, '东土', P.filter(p => p.f === 'star').length);
  console.log('性格', K.SOC_PERS.map((x, i) => x.n + P.filter(p => p.p === i).length).join(' '), '｜作息', K.SOC_SCHED.map((x, i) => x.k + P.filter(p => p.s === i).length).join(' '));
  console.log('第 0 天等级分布', hist());
  const hrs = [3, 7, 10, 12.5, 15, 19, 21, 22.5, 0.5]; console.log('东土各钟点在线：', hrs.map(h => h + '点 ' + K.socOnlineList(W, 'star', at(today + (h < 3 ? 1 : 0), h)).length).join('，'));
  for (const dd of [1, 2, 3, 7, 14, 30]) {
    const lv0 = P.map(p => K.socLv(W, p, at(today + dd - 1, 23.99))), capN0 = P.filter(p => p.L >= K.LV_CAP).length, n0 = P.length;
    setNow(at(today + dd, 12)); K.socDays(W, today + dd); setNow(at(today + dd, 23.99));
    const up = P.slice(0, n0).filter((p, i) => K.socLv(W, p, at(today + dd, 23.99)) > lv0[i]).length, act = P.filter(p => p.a).length, away = P.filter(p => p.w > 0).length, cap = P.filter(p => K.socLv(W, p, at(today + dd, 23.99)) >= K.LV_CAP).length;
    console.log('第 ' + dd + ' 天：名单 ' + P.length + '（新来 ' + (P.length - n0) + '），今天上线 ' + act + '，连着几天不上 ' + away + '，当天升了级的 ' + up + '，满级 ' + cap + '｜' + hist() + '｜21点东土在线 ' + K.socOnlineList(W, 'star', at(today + dd, 21)).length);
  }
}
if (mode === 'log' || mode === 'all') { K.SAVE.soc = null; setNow(at(today, 20.5)); const W2 = K.socWorld(); Object.assign(W, W2); P.length = 0; P.push(...W2.P); K.SOC.q.length = 0; K.SOC.nextW = 0; run(at(today, 20.5), mins, true); console.log('（夜里 3 点再跑 ' + mins + ' 分钟：' + run(at(today + 1, 3), mins, false) + ' 条）') }
if (mode === 'guild' || mode === 'party' || mode === 'all') {
  setNow(at(today, 20.5)); K.SOC.q.length = 0; const g = K.guildNew(ch, '扶摇会', 3, 1);
  console.log('建公会：今天的申请', g.app.list.map(a => P[a.i].n + '（' + K.CLS[P[a.i].c].n + K.socLv(W, P[a.i], at(today, 20.5)) + '）「' + a.m + '」').join('；'));
  for (const a of g.app.list.slice()) K.guildAccept(ch, a.i);
  for (let d = 1; d <= 6; d++) { setNow(at(today + d, 21)); K.socDays(W, today + d); K.guildDays(W, ch, today + d); for (const e of g.ev.slice()) { } run(at(today + d, 21), 1, false); if (g.app) for (const a of g.app.list.slice(0, 2)) K.guildAccept(ch, a.i); const ms = K.guildMem(W, g); console.log('第 ' + d + ' 天 21 点：成员 ' + ms.length + '（在线 ' + K.socGuildOnline(W).length + '），公会 ' + K.guildLv(g) + ' 级 活跃度 ' + g.pts + '，今天申请 ' + (g.app ? g.app.list.length + 2 : 0) + ' 人；成员等级 ' + ms.map(p => K.socLv(W, p, at(today + d, 21))).join(',')) }
  console.log('公会频道最后 25 条：'); for (const m of g.log.slice(-25)) console.log(new Date(m.t).toLocaleString('zh-CN', { hour12: false }).slice(5), nm(m.s) + '：' + m.x);
}
if (mode === 'party' || mode === 'all') {
  const t = at(K.socDayN(K.SOC.shift + Date.now()), 21.2); setNow(t); const G = K.newDungeon(K.charStats(ch), 'ruins', 1, {}); const n = K.socialParty(G);
  console.log('进星陨遗迹：换了 ' + n + ' 个队友 →', G.party.map(u => u.name + '/' + K.CLS[u.cls].n + '/' + u.race).join('，'));
  K.socHear('w', '星陨遗迹来人 缺个T'); run(t, 1, false); console.log('世界频道喊组队后答应的：', K.SOC.lfg ? K.SOC.lfg.ids.map(i => P[i].n + '（' + K.CLS[P[i].c].n + '）').join('、') : '没人理');
}
if (mode === 'hear') {
  const t = at(today, 21.2); setNow(t); K.SOC.q.length = 0;
  for (const x of ['大家好', '星陨遗迹来人 缺个T', '凶水泽几级能进', '灰鬃在哪刷', '九婴的火婴怎么弄', '谢谢', '今天好困', '扶摇会招人 来的打1']) { const log = W.log[ch.fac], n0 = log.length; K.SOC.q.length = 0; K.SOC.nextW = 9e15; K.SOC.nextG = 9e15; if (x.indexOf('招人') >= 0 && !ch.guild) K.guildNew(ch, '扶摇会', 3, 1); K.socHear('w', x); run(K.SOC.shift + Date.now(), 1.5, false); console.log('【你】' + x); for (const m of log.slice(n0)) if (m.s !== -1) console.log('    ' + nm(m.s) + '：' + m.x); if (x.indexOf('来人') >= 0) console.log('    → 约好进本的：', K.SOC.lfg ? K.SOC.lfg.ids.map(i => P[i].n + '（' + K.CLS[P[i].c].n + '）').join('、') : '没有') }
}
if (mode === 'skill' || mode === 'all') {
  const reps = {}, by = {}; for (const p of P) { const r = K.socRep(p); reps[r] = (reps[r] || 0) + 1; const k = K.SOC_PERS[p.p].n; (by[k] = by[k] || []).push(K.socSkill(p)) }
  console.log('水平分布（口碑）：', Object.keys(reps).map(k => k + ' ' + reps[k] + '（' + Math.round(reps[k] / P.length * 100) + '%）').join('，'));
  console.log('按性格的平均水平：', Object.keys(by).map(k => k + ' ' + (by[k].reduce((a, b) => a + b, 0) / by[k].length).toFixed(2)).join('，'));
  const t = at(today, 21); setNow(t); if (!ch.guild) K.guildNew(ch, '扶摇会', 3, 1); for (const a of ch.guild.app.list.slice()) K.guildAccept(ch, a.i);
  for (const role of ['tank', 'heal', 'dps']) { const r = K.socialRecruit(role, 20, 4); console.log('socialRecruit(' + role + ', 20, 4) →', r.map(x => x.name + '/' + K.CLS[x.cls].n + '/' + x.lv + '级/装等' + x.il + '/skill ' + x.skill + '/' + x.rep + (x.mine ? '/公会' : '')).join('；')) }
  const r = K.socialRecruit('dps', 20, 1)[0]; if (r) { const g0 = ch.guild.log.length; console.log('踢掉', r.name, '→', JSON.stringify(K.socialKicked(r.id)), JSON.stringify(K.socialKicked(r.id)), JSON.stringify(K.socialKicked(r.id))); run(t, 1.5, false); for (const m of ch.guild.log.slice(g0)) console.log('   ', nm(m.s) + '：' + m.x); console.log('   今天还能再招他吗：', K.socialRecruit('dps', 20, 50).some(x => x.id === r.id)) }
  K.SOC.nextW = 0; let n = 0; const got = []; for (let h = 0; h < 4; h++) { run(at(today + 1, 19 + h), 60, false); for (const m of W.log[ch.fac]) if (m.t >= at(today + 1, 19 + h) && got.indexOf(m) < 0) got.push(m) } console.log('四个小时 ' + got.length + ' 条，里面跟水平有关的话：'); for (const m of got) if (/踢|练练|就差你|稳|坑|红圈|算了吧/.test(m.x)) { console.log('   ', nm(m.s) + '：' + m.x); if (++n > 14) break }
}
if (mode === 'size') { setNow(at(today, 21)); K.guildNew(ch, '扶摇会', 3, 1); for (let d = 1; d <= 30; d++) { setNow(at(today + d, 21)); K.socDays(W, today + d); K.guildDays(W, ch, today + d); run(at(today + d, 21), 3, false); if (K.guildLv(ch.guild) !== (ch._lv || 1)) { ch._lv = K.guildLv(ch.guild); console.log('  第 ' + d + ' 天公会升到 ' + ch._lv + ' 级（' + ch.guild.mem.length + ' 人）') } if (ch.guild.app) for (const a of ch.guild.app.list.slice()) K.guildAccept(ch, a.i) } console.log('30 天后：名单', P.length, '人，公会', ch.guild.mem.length, '人', K.guildLv(ch.guild), '级；存档里活人感这块', Math.round(JSON.stringify(K.SAVE.soc).length / 1024), 'KB，公会', Math.round(JSON.stringify(ch.guild).length / 1024), 'KB') }
