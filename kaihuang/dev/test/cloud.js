// 云存档（68_cloud.js）在 node 里测：存档最大能有多大、压完多大；真连 jiuyou 的 cs_put / cs_list / cs_get 来回一趟
// 用法：node test/cloud.js size              量存档：4 个 40 级角色（背包满、任务全做、固定队 12 人、记性 160 人、各带一个 30 天的公会）+ 30 天的世界频道
//       node test/cloud.js net [取回码]       真连库：把上面那个最大的存档压好传上去 → 列出来 → 取回来解开，跟原来的一字不差（默认测试码 KH-TEST-YAN4-LRGS-AVE3）
//       node test/cloud.js codec             只测打包解包（不连网）：随机内容、中文、空存档、坏的码
//       node test/cloud.js dump 文件          把最大的存档写成 JSON 文件（无头浏览器测「大存档能存能取」用）
const fs = require('fs'), path = require('path'), vm = require('vm');
const files = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '14_dg3', '14_zone3', '15_raid', '16_anim', '14_dg4', '14_dg5', '14_zone4', '15_tianqing', '20_sim', '21_tal2', '21_raidmap', '21_skill', '22_arena', '23_mech4', '23_mech5', '23_mech6', '23_raid2', '23_mech7', '24_cost', '23_bg', '25_char', '26_social', '68_cloud'];
const src = files.map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n') + '\nmodule.exports = { get SAVE() { return SAVE }, set SAVE(v) { SAVE = v }, set CH(v) { CH = v }, SOC, socWorld, socDays, socDayN, socT, socTick, guildNew, guildDays, guildAccept, testChar, CLS, CLS_LIST, ITEM, QUEST, DUNGEON, TAL, talAdd, talCan, LV_CAP, csPack, csUnpack, csBrief, csSig, csProg, csNorm, csFmt, csCall, CS_MAX, CS_KEEP };';
const ctx = { module: { exports: {} }, console, process, setTimeout, clearTimeout, TextEncoder, TextDecoder, CompressionStream, DecompressionStream, Response, fetch, AbortController, crypto: globalThis.crypto, localStorage: { getItem: () => null, setItem: () => { }, removeItem: () => { } } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const K = ctx.module.exports, mode = process.argv[2] || 'size', DAYS = +process.env.DAYS || 30;      // DAYS=120 看玩久了存档涨到多大

/* 最大的存档：每样都塞满 */
function bigSave() {
  const today = K.socDayN(Date.now()), at = (d, h) => K.socT(d, h), setNow = t => { K.SOC.shift = t - Date.now() };
  setNow(at(today, 21)); const W = K.socWorld();
  const picks = [['seal', 'human', 'warrior'], ['seal', 'human', 'priest'], ['star', 'zhong', 'mage'], ['star', 'zhong', 'rogue']], ids = Object.keys(K.ITEM).sort((a, b) => b.length - a.length);
  K.SAVE.chars = []; let ci = 0;
  for (const [fac, race, cls] of picks) {
    const ch = K.testChar(fac, race, cls); ch.name = ['铁砧子', '白芷花', '北辰星', '霜刃客'][ci]; ch.lv = K.LV_CAP; ch.xp = 123456; ch.gold = 9876543; ch.pot = 20; ch.kills = 98765; ch.test = 0;
    ch.bag = ids.slice(ci * 24, ci * 24 + 24); for (const Q of K.QUEST) ch.qd[Q.id] = 1; ch.q = {};
    for (let k = 0; k < 400; k++) { const t = Object.values(K.TAL).filter(x => x.cls === cls && K.talCan(ch, x.id)); if (!t.length) break; K.talAdd(ch, t[0].id) }
    for (const id in K.DUNGEON) ch.dg[id] = { n: 99, best: 1234.5, t: Date.now() };
    ch.raid = { wk: 20261214, done: ['yd_1', 'yd_2', 'yd_3', 'yd_4', 'yd_5', 'yd_6', 'yd_7', 'yd_8', 'tq_1', 'tq_2', 'tq_3', 'tq_4', 'tq_5', 'tq_6', 'tq_7', 'tq_8'] };
    ch.arena = { w: 999, l: 888, s: 12, b: 30 }; ch.bg = { n: 500, w: 260, l: 230, d: 10, h: 99999, k: 4321, c: 765 };
    ch.crew = []; for (let i = 0; i < 12; i++) ch.crew.push({ n: '会飞的包子' + ci + i, c: K.CLS_LIST[i % 6], r: race, x: .73, o: 2, src: 'guild', id: 100 + i, guild: '扶摇会', rep: '很稳', mis: { hit: 3, intr: 1, dead: 2, idle: 4 } });
    ch.crewMem = {}; for (let i = 0; i < 160; i++) ch.crewMem['不加班的土豆' + ci + '_' + i] = { k: i % 3, n: 40 + i, b: i % 7, g: i % 5 };
    K.SAVE.chars.push(ch); K.SAVE.cur = ci; K.CH = ch;
    K.guildNew(ch, ['扶摇会', '断河', '星野', '云起'][ci], 3, 1); ci++;
  }
  for (let d = 1; d <= DAYS; d++) {
    setNow(at(today + d, 21)); K.socDays(W, today + d);
    for (const ch of K.SAVE.chars) { K.CH = ch; K.guildDays(W, ch, today + d); if (ch.guild.app) for (const a of ch.guild.app.list.slice()) K.guildAccept(ch, a.i) }
    for (let s = 0; s < 180; s++) K.socTick(at(today + d, 21) + s * 1000);
  }
  K.SAVE.cur = 0; K.SAVE.t = Date.now(); K.SOC.shift = 0; return JSON.parse(JSON.stringify(K.SAVE));
}
const kb = n => (n / 1024).toFixed(1) + ' KB';
async function size() {
  const S = bigSave(), js = JSON.stringify(S), z = await K.csPack(S), back = await K.csUnpack(z);
  console.log('最大的存档（4 个 40 级角色，背包满、任务全做、天赋点满、固定队 12 人、记性 160 人、各带一个 ' + DAYS + ' 天的公会；' + DAYS + ' 天的世界频道）');
  console.log('  JSON 原样', js.length, '字（' + kb(Buffer.byteLength(js)) + '）；其中活人感世界', kb(JSON.stringify(S.soc || {}).length), '；每个角色', S.chars.map(c => kb(JSON.stringify(c).length)).join(' / '), '；公会', S.chars.map(c => (c.guild ? c.guild.mem.length : 0) + ' 人').join(' / '));
  console.log('  压缩后（JY2.KH1：deflate + base64url）', z.length, '字（原样的', (z.length / js.length * 100).toFixed(1) + '%）；上限', K.CS_MAX, '；keepalive 门槛', K.CS_KEEP, z.length < K.CS_KEEP ? '→ 关页面时能用 keepalive 补传' : '→ 太大，关页面时用普通请求');
  console.log('  解回来一字不差：', JSON.stringify(back) === js);
  return { S, z };
}
async function codec() {
  let ok = 0, n = 0; const R = (a => () => (a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)(7);
  for (let k = 0; k < 40; k++) { const o = { v: 1, chars: [], cur: -1, set: { snd: 1, low: 0 }, t: k, junk: [] }; for (let i = 0; i < R() * 400; i++) o.junk.push(R() < .5 ? '中文' + i + '：「' + String.fromCharCode(0x4e00 + (R() * 2000 | 0)) + '」' : R() * 1e6); const z = await K.csPack(o), b = await K.csUnpack(z); n++; if (JSON.stringify(b) === JSON.stringify(o)) ok++ }
  console.log('随机存档打包解包', ok + '/' + n);
  const z = await K.csPack({ v: 1, chars: [] }); console.log('空存档', z.slice(0, 40), '→', JSON.stringify(await K.csUnpack(z)));
  console.log('没压的（KH0）也认：', JSON.stringify(await K.csUnpack('JY2.KH0.{"v":1,"chars":[]}')));
  for (const [nm, s] of [['截断', z.slice(0, z.length - 3)], ['改了一个字', z.slice(0, -2) + (z.slice(-2, -1) === 'A' ? 'B' : 'A') + z.slice(-1)], ['九幽的码', 'JY2.abc.def.ghi'], ['不是开荒存档的 JSON', 'JY2.KH0.{"hero":1}']]) { let e = '没报错（不对）'; try { await K.csUnpack(s) } catch (x) { e = '报错 ' + x.message } console.log('  ' + nm + '：' + e) }
  console.log('取回码：', ['KH-ABCD-EFGH-JKLM-NPQR', 'abcd efgh jklm npqr', 'KHABCDEFGHJKLMNPQR', 'ABCD-EFGH-JKLM-NPQO', 'ABCD-EFGH-JKLM-NPQ1', 'ABC'].map(s => s + ' → ' + K.csNorm(s)).join('；'));
}
async function net() {
  const code = K.csNorm(process.argv[3] || 'KH-TEST-YAN4-LRGS-AVE3'); if (!code) throw new Error('取回码格式不对');
  const { S, z } = await size(); const meta = Object.assign(K.csBrief(S), { t: S.t, sig: K.csSig(S), sz: z.length });
  console.log('—— 真连 jiuyou，测试码', K.csFmt(code), '——');
  let t0 = Date.now(); const r = await K.csCall('cs_put', { p_code: code, p_dev: 'dnodecli01', p_data: z, p_meta: meta }, false, 30000); console.log('cs_put 回来', JSON.stringify(r), Date.now() - t0, 'ms');
  t0 = Date.now(); const L = await K.csCall('cs_list', { p_code: code }); console.log('cs_list', L.length, '份', Date.now() - t0, 'ms；第一份的字段：', Object.keys(L[0] || {}).join(','));
  for (const x of L) console.log('  id', x.id, x.dev, x.meta && x.meta.name, x.meta && x.meta.lv, x.meta && x.meta.cn, '存于', new Date(x.meta && x.meta.t || 0).toLocaleString('zh-CN'), Object.keys(x).filter(k => !['id', 'dev', 'meta'].includes(k)).map(k => k + '=' + JSON.stringify(x[k])).join(' '));
  const mine = L.filter(x => x.dev === 'dnodecli01').sort((a, b) => (b.meta.t || 0) - (a.meta.t || 0))[0];
  t0 = Date.now(); const d = await K.csCall('cs_get', { p_code: code, p_id: mine.id }, false, 30000); console.log('cs_get 回来', typeof d, (typeof d === 'string' ? d.length : JSON.stringify(d).length) + ' 字', Date.now() - t0, 'ms');
  const back = await K.csUnpack(typeof d === 'string' ? d : d.data); console.log('取回来解开，跟传上去的一字不差：', JSON.stringify(back) === JSON.stringify(S));
  let e = ''; try { await K.csCall('cs_list', { p_code: 'KHI0' }) } catch (x) { e = x.message } console.log('格式不对的码：', e);
  e = ''; try { const big = 'JY2.KH1.x.y.' + 'A'.repeat(K.CS_MAX + 10); await K.csCall('cs_put', { p_code: code, p_dev: 'dnodecli01', p_data: big, p_meta: { game: 'khtest', t: 0 } }, false, 30000); e = '传上去了（不对）' } catch (x) { e = x.message } console.log('超过 60 万字：', e);
}
(mode === 'net' ? net() : mode === 'codec' ? codec() : mode === 'dump' ? (async () => { const S = bigSave(); fs.writeFileSync(process.argv[3] || 'out/big_save.json', JSON.stringify(S)); console.log('写好了', JSON.stringify(S).length, '字') })() : size()).catch(e => { console.error('出错', e); process.exit(1) });
