/* ================= 队友：固定队、踢人、招人、失误统计页、头顶冒的话（帮手「子」，2026-12-15） =================
   内核那一半在 21_skill.js（水平、犯错、失误统计、换人）。这里是角色那一层和界面：
   - 固定队 CH.crew：电脑队友是一个个有名字、有水平的人，存在角色存档里（存档键 kh_save_v2 不换）。进副本时 crewApply 按位置（坦克 / 治疗 / 输出，职业对得上的优先）把他们放到电脑的位置上；
     不够的人自动补（第一次用原来那几个名字：铁砧、白芷……水平按招人的比例随机）。踢掉的人从固定队里拿掉，招来的人进固定队，下次还是他。
   - 记性 CH.crewMem[名字] = { k 被你踢过几次, n 一起打完几趟, b 其中表现差的, g 表现好的 }：下次在招人的牌子上，口碑会跟着变差 / 变好，写「被你踢过」。
   - 招人的接口 recruitPool(位置, 等级, 几个, { cls, ex })：主线里有癸的模拟玩家（socialRecruit 这个函数在）就先从公会和世界里挑，不够或者没有就自己按职业生成带名字和水平的人。
   - 界面：不打的时候点左边队友的格子 → 他的小卡（这一趟吃了几次机制、漏了几次打断、倒了几次、发呆几次，评价，口碑）→「踢出」→ 招人的牌（三四个人）→ 点一个，他从入口跑进来。
     伤害统计表多一页「失误」（点表换页：这一关的伤害 → 全程的伤害 → 全程的治疗 → 失误）。队友倒了、吃了大机制、漏了打断，头顶有时冒一句话。
   挂进旧流程（每处单独一行）：70_main.js enterDungeon → crewApply；onDown → missMeterTap、crewTap；40_render.js drainEvents → crewEvents、render → drawSays；
   50_hud.js drawMeter 开头 → drawMissMeter；60_ui.js showResult 开头 → crewAfterRun。 */
const CREW_ROLE = { warrior: 'tank', paladin: 'tank', priest: 'heal', mage: 'dps', hunter: 'dps', rogue: 'dps' }, CREW_CLS = { tank: ['warrior', 'paladin'], heal: ['priest'], dps: ['mage', 'hunter', 'rogue'] };
const CREW_REP_COL = { '很稳': '#7fe08a', '靠谱': '#b8d890', '偶尔失误': '#c8bfa8', '经常犯错': '#e0806a' };
/* 这一趟的评价：每 5 分钟的失误分（吃机制 1、漏打断 1.5、倒下 2.5、发呆 0.5、抢开怪 1） */
const CREW_V = [{ k: 'good', n: '很稳', col: '#7fe08a', max: 1.5 }, { k: 'ok', n: '偶尔失误', col: '#d8cfbd', max: 5 }, { k: 'bad', n: '老犯错', col: '#ff8a70', max: 1e9 }];      /* 门槛跟 test/skill.js 的 V 对上 */
/* —— 自己生成的人（没有癸的模拟玩家时）：名字像玩家自己起的，全部原创 —— */
const CREW_N1 = ['风', '云', '霜', '雪', '月', '星', '夜', '晨', '烟', '雨', '青', '白', '墨', '寒', '孤', '长', '南', '北', '野', '空'], CREW_N2 = ['行', '歌', '眠', '影', '痕', '落', '归', '语', '川', '舟', '客', '鹤', '刃', '火', '弦', '灯', '岚', '砚'];
const CREW_ADJ = ['会飞的', '不吃鱼的', '爱睡觉的', '慢吞吞的', '路过的', '认真的', '迷糊的', '饿了的', '不加班的', '早起的'], CREW_NOUN = ['包子', '汤圆', '小猫', '土豆', '狐狸', '奶茶', '兔子', '芋圆', '橙子', '饭团', '松鼠', '刺猬'];
const CREW_PRE = ['一刀', '奶妈', '法爷', '弓手', '小刺', '坦坦', '肉盾', '读条', '断读条', '打工人'], CREW_SUF = ['在线', '来了', '不慌', '求带', '666', '冲冲', '本人', '小号', '丶', '_'];
const CREW_LAT = ['Kiro', 'Neo', 'Pika', 'Oreo', 'Momo', 'Lin', 'Ash', 'Jojo', 'Rin', 'Bean', 'Tofu', 'Echo'];
function crewName(R, used) {
  const pk = a => a[Math.floor(R() * a.length)];
  for (let k = 0; k < 30; k++) {
    const r = R(); let n;
    if (r < .26) n = pk(CREW_N1) + pk(CREW_N2) + (R() < .3 ? pk(['丶', '灬', '']) : '');
    else if (r < .44) n = pk(CREW_ADJ) + pk(CREW_NOUN);
    else if (r < .56) n = '小' + pk(CREW_N1.concat(['七', '满', '鹿', '胖', '米'])) + (R() < .35 ? pk(['呀', '子', '酱', '丶']) : '');
    else if (r < .68) n = '老' + pk(['王', '李', '张', '陈', '刘', '周', '赵', '吴']) + pk(['', '头', '哥', '叔', '88', '233']);
    else if (r < .84) n = pk(CREW_PRE) + pk(CREW_SUF);
    else n = pk(CREW_LAT) + pk(['丶', '_', '7', '99', '', '酱']);
    if (Array.from(n).length <= 6 && !used.has(n)) { used.add(n); return n }
  }
  const n = '路人' + (used.size + 1); used.add(n); return n;
}
/* 一个人（名字 + 职业）就是一个固定的人：水平、种族、装等都按名字算，下次再碰上还是他 */
function crewPerson(name, cls) {
  const R = mkRng(skHash('crew|' + name + '|' + cls)); let r = R(), t = 'ok'; for (const [k, w] of SK_MIX) { r -= w; if (r < 0) { t = k; break } }
  const T = SK_TIER[t], races = FAC[CH ? CH.fac : 'seal'].races;
  return { n: name, c: cls, r: races[Math.floor(R() * races.length)], x: +(T.lo + (T.hi - T.lo) * R()).toFixed(2), o: Math.floor(R() * 9) - 4, src: 'gen' };
}
const crewList = () => CH.crew || (CH.crew = []);
const crewMem = n => { const M = CH.crewMem || (CH.crewMem = {}); return M[n] || (M[n] = { k: 0, n: 0, b: 0, g: 0 }) };
const crewIl = (lv, o) => lv + 1 + (o || 0);
/* 口碑（大家看得到的名声）：水平加一点看不准的偏差，被你踢过、跟你打得差的往下掉 */
function crewRep(m) {
  if (m.rep && m.id !== undefined) return m.rep;      // 癸的模拟玩家：用他那边算好的口碑
  const M = (CH.crewMem || {})[m.n] || {}, R = mkRng(skHash('rep|' + m.n)), v = m.x + (R() - .5) * .16 - .09 * Math.min(4, M.k || 0) - .045 * Math.min(4, M.b || 0) + .02 * Math.min(3, M.g || 0);
  return v >= .86 ? '很稳' : v >= .6 ? '靠谱' : v >= .4 ? '偶尔失误' : '经常犯错';
}
/* 招人的接口（给癸对接）：role 是 tank / heal / dps；lv 要几级；n 要几个；o.cls 只要这个职业；o.ex 不要这些名字。
   返回 [{ m: 固定队里存的那张表 {n 名字, c 职业, r 种族, x 水平 0–1, o 装等偏差, id 癸的序号, eq 一身装备, rep 口碑, src 'guild'|'world'|'gen'}, lv, il, rep, tag }] */
function recruitPool(role, lv, n, o) {
  o = o || {}; const out = [], ex = new Set(o.ex || []), used = new Set(ex);
  if (typeof socialRecruit === 'function') {      // 癸的模拟玩家：公会成员优先，其次世界频道里答应了的
    try { for (const r of socialRecruit(o.cls || role, lv, n) || []) { if (ex.has(r.name) || used.has(r.name)) continue; used.add(r.name); out.push({ m: { n: r.name, c: r.cls, r: r.race, x: r.skill, o: 0, id: r.id, eq: r.eq, rep: r.rep, src: r.mine ? 'guild' : 'world', guild: r.guild || '' }, lv: r.lv, il: r.il }) } } catch (e) { }
  }
  const R = o.rnd || Math.random;
  for (let k = 0; out.length < n && k < 60; k++) { const cls = o.cls || CREW_CLS[role][Math.floor(R() * CREW_CLS[role].length)], m = crewPerson(crewName(R, used), cls); out.push({ m, lv, il: crewIl(lv, m.o) }) }
  for (const c of out) { const M = (CH.crewMem || {})[c.m.n]; c.rep = crewRep(c.m); c.tag = M && M.k ? ['被你踢过' + (M.k > 1 ? ' ×' + M.k : ''), 'k'] : c.m.src === 'guild' ? ['公会' + (c.m.guild ? ' · ' + c.m.guild : ''), 'g'] : c.m.src === 'world' ? ['世界频道', ''] : M && M.n ? ['一起打过 ' + M.n + ' 次', ''] : ['路人', ''] }
  return out;
}
/* 场上用的那张表：照电脑原来的等级和数值，装等每高一点强度和血量多一成的十分之一（±4 点以内） */
function crewSheet(m, lv) {
  const s = botSheet(m.c, lv, CH.fac, m.n), k = 1 + (m.o || 0) * .01;      /* 乙：按名字点天赋（24_bottal.js） */ s.name = m.n; if (m.r) s.race = m.r; s.pow *= k; s.hpMax = Math.round(s.hpMax * k); s.skill = m.x; s.il = crewIl(lv, m.o);
  if (m.id !== undefined) { s.soc = m.id; if (m.eq) s.gear = { look: 0, eq: m.eq } } return s;
}
/* 癸以后可以给一个 socialAvail(序号)：固定队里的模拟玩家这会儿不在线就不来，换别人顶上 */
const crewAvail = m => m.id === undefined || typeof socialAvail !== 'function' || socialAvail(m.id);
/* 进副本：电脑的位置按固定队来（癸的 socialParty 先放了公会成员的位置不动） */
function crewApply(G) {
  if (!CH || !G || G.kind !== 'dungeon' || !G.party) return; const crew = crewList(), L = G.dg.lv, used = new Set(), first = !crew.length, cnt = {}; let add = 0;
  for (const u of G.party) if (u.soc !== undefined) { used.add('#' + u.soc); used.add(u.name) }
  for (const u of G.party) {
    if (u.kind !== 'bot' || u.soc !== undefined) continue;
    const role = roleOf(u), ok = q => !used.has(q.n) && !(q.id !== undefined && used.has('#' + q.id)) && crewAvail(q);
    let m = crew.find(q => ok(q) && q.c === u.cls) || crew.find(q => ok(q) && CREW_ROLE[q.c] === role);
    if (!m) {      // 补一个：第一次用原来那几个名字（大家认得），以后从招人的池子里挑
      const i = cnt[u.cls] = (cnt[u.cls] || 0) + 1, old = i === 1 ? BOT_NAME[u.cls] || RAID_NAME[u.cls][0] : RAID_NAME[u.cls] && RAID_NAME[u.cls][1];
      if (first && old && !used.has(old)) { m = crewPerson(old, u.cls); m.src = 'old'; { let r = Math.random(), t = 'ok'; for (const [k, w] of SK_MIX) { r -= w; if (r < 0) { t = k; break } } const T = SK_TIER[t]; m.x = +(T.lo + (T.hi - T.lo) * Math.random()).toFixed(2); m.o = Math.floor(Math.random() * 5) - 2 } if (RAID_RACE[CH.fac] && RAID_RACE[CH.fac][u.cls]) m.r = RAID_RACE[CH.fac][u.cls][i > 1 ? 1 : 0] }
      else m = recruitPool(role, L, 1, { cls: u.cls, ex: [...used] })[0].m;
      crew.push(m); add++;
    }
    used.add(m.n); if (m.id !== undefined) used.add('#' + m.id);
    crewSet(G, u, crewSheet(m, L));
  }
  if (add && typeof saveGame === 'function') saveGame();
}
/* 这一趟的失误分和评价 */
function crewScore(u, G) { const m = u.mis || {}; return ((m.hit || 0) + 1.5 * (m.intr || 0) + 2.5 * (m.die || 0) + .5 * (m.gap || 0) + (m.pull || 0)) / Math.max(1, (G.t - (u.joinT || 0)) / 300) }
function crewVerdict(u, G) { const s = crewScore(u, G); return CREW_V.find(v => s <= v.max) }
/* 打完一趟：记住每个人这趟打得怎么样（下次招人时口碑跟着变） */
function crewAfterRun(G) {
  if (!CH || !G || !G.party) return;
  for (const u of G.party) { if (u.kind !== 'bot') continue; const M = crewMem(u.name), v = crewVerdict(u, G); M.n++; if (v.k === 'bad') M.b++; else if (v.k === 'good') M.g++ }
  const M = CH.crewMem, ks = Object.keys(M); if (ks.length > 160) for (const k of ks.slice(0, ks.length - 160)) delete M[k];
}
/* 踢人：固定队里拿掉，记一笔；是癸的模拟玩家就告诉他那边（口碑往下掉、频道里有反应） */
function crewKick(G, u) {
  const crew = crewList(), i = crew.findIndex(q => q.n === u.name); if (i >= 0) crew.splice(i, 1);
  crewMem(u.name).k++; if (u.soc !== undefined && typeof socialKicked === 'function') { try { socialKicked(u.soc) } catch (e) { } }
}
/* 招来的人：进固定队，顶替场上那个位置，从入口跑进来 */
function crewJoin(G, u, c) {
  const m = c.m, crew = crewList(); for (let i = crew.length - 1; i >= 0; i--) if (crew[i].n === m.n) crew.splice(i, 1); crew.push(m); if (crew.length > 12) crew.splice(0, crew.length - 12);
  crewSet(G, u, crewSheet(m, G.dg.lv)); u.joinT = G.t; crewEnter(G, u); crewSay(u, 'join', 1);
  if (typeof saveGame === 'function') saveGame();
}
/* ================= 界面 ================= */
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', '<style>' +
  '.zc1{display:flex;gap:14px;align-items:center;padding:0 4px 2px}.zc1>canvas{flex:0 0 auto;border:1px solid #5a4f3c;border-radius:4px;background:radial-gradient(ellipse at 50% 62%,#3a2f26,#141210)}' +
  '.zci{display:flex;flex-direction:column;gap:6px;min-width:280px}.zci>b{font:700 20px var(--serif);letter-spacing:2px;color:#f0e4c4}.zrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;color:#a89f8c}' +
  '.zst{display:inline-flex;align-items:center;gap:3px;padding:2px 9px 2px 4px;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.5);font:700 16px var(--num);color:#f0e4c4}.zst.hot{color:#ffa088;border-color:#6a3a30}' +
  '.zv{font:700 13px var(--serif);font-style:normal;letter-spacing:2px;padding:2px 10px 3px;border-radius:3px;border:1px solid;background:rgba(10,9,8,.55)}' +
  '.zrs{display:flex;gap:8px;justify-content:center;padding:2px 0 4px}.zr{width:152px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 5px 7px;background:rgba(18,16,14,.86);border:1px solid #c8a86a;border-radius:4px;color:#f0e4c4;box-shadow:0 0 14px rgba(200,168,106,.16)}' +
  '.zr:active{filter:brightness(1.25)}.zr>canvas{border-radius:3px;background:radial-gradient(ellipse at 50% 62%,#3a2f26,#141210)}.zr>b{font:700 14.5px var(--serif);letter-spacing:1px;margin-top:2px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '.zr>span{font-size:11px;color:#a89f8c;display:flex;align-items:center;gap:4px}.zr .role{font-style:normal;font-size:10px;padding:2px 5px}.ztag{font-style:normal;font-size:10.5px;padding:1px 7px;border-radius:8px;background:#2a2520;color:#c8bfa8;margin-top:1px}.ztag.k{background:#4a2018;color:#ffb0a0}.ztag.g{background:#1e3424;color:#a8e0b0}' +
  '</style>');
const crewLook = u => 'data-look="' + u.cls + '|' + u.race + '|' + u.fac + '|b' + u.lv + ':' + esc(u.name) + '"';
/* 不在打的时候点左边队友的格子：出这个人的小卡。打着的时候照旧是指定治疗目标 */
function crewTap(p) {
  if (G.state !== 'play' || skFight(G)) return false;
  for (let i = 0; i < G.party.length; i++) { const f = HUD.frames[i], u = G.party[i]; if (!f || p.x < f.x - 4 || p.x > f.x + f.w + 4 || p.y < f.y - 2 || p.y > f.y + f.h + 2) continue; if (u.kind !== 'bot') return false; sfx('open'); openCrewCard(u); return true }
  return false;
}
function crewPause() { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) }
function crewResume() { uiShow(''); PAUSED = false; ACC = 0 }
const crewStat = (ic, n, hot) => '<span class="zst' + (hot ? ' hot' : '') + '">' + ic + n + '</span>';
function crewStats(u) { const m = u.mis || {}; return crewStat(cvs('data-ui="zone" data-col="#ff7050"', 22), m.hit || 0, m.hit >= 3) + crewStat(cvs('data-ic="counter" data-col="#ffd766"', 22), m.intr || 0, m.intr >= 1) + crewStat(cvs('data-ui="skull" data-col="#d86a58"', 22), m.die || 0, m.die >= 1) + crewStat(cvs('data-ui="time" data-col="#c8bfa8"', 22), m.gap || 0, m.gap >= 3) }
function openCrewCard(u) {
  crewPause(); const v = crewVerdict(u, G), rep = crewRep({ n: u.name, x: typeof u.skill === 'number' ? u.skill : skillOf(u).k, id: u.soc, rep: u.rep }), r = roleOf(u), M = (CH.crewMem || {})[u.name];
  const h = '<div class="zc1">' + cvs(crewLook(u) + ' data-bust="1" data-glow="1"', 96, 108) + '<div class="zci"><b>' + esc(u.name) + '</b>' +
    '<div class="zrow"><i class="role r-' + r + '">' + ROLE_N[r] + '</i><span>' + clsN(u.cls, u.fac) + (typeof botSpecN === 'function' ? '（' + botSpecN(u.cls, u.name) + '系）' : '') + ' · ' + u.lv + ' 级</span>' + cvs('data-ui="il"', 16) + '<span>装等 ' + (u.il || crewIl(u.lv)) + '</span><em class="zv" style="color:' + CREW_REP_COL[rep] + ';border-color:' + CREW_REP_COL[rep] + '66">口碑 ' + rep + '</em></div>' +
    '<div class="zrow">' + crewStats(u) + '</div>' +
    '<div class="zrow"><span>这一趟</span><em class="zv" style="color:' + v.col + ';border-color:' + v.col + '88">' + v.n + '</em>' + (M && M.n ? '<span>一起打完过 ' + M.n + ' 趟</span>' : '') + '</div></div></div>';
  popup('', h, [{ t: '踢出', big: 1, fn: () => { crewKick(G, u); toast(u.name + ' 被请出了队伍'); openRecruit(u, r) } }, { t: '留着', fn: crewResume }]);
}
/* 招人：三四张牌，点一个他就来；「换一批」再抽 */
function openRecruit(u, role) {
  const ex = G.party.map(q => q.name).concat(u.name), list = recruitPool(role, G.dg.lv, 4, { ex });
  const h = '<div class="zrs">' + list.map((c, i) => { const m = c.m, q = { cls: m.c, race: m.r, fac: CH.fac, lv: c.lv, name: m.n }, col = CREW_REP_COL[c.rep] || '#c8bfa8';
    return '<button class="zr" data-i="' + i + '">' + cvs(crewLook(q) + ' data-bust="1"', 84, 84) + '<b>' + esc(m.n) + '</b><span><i class="role r-' + CREW_ROLE[m.c] + '">' + (typeof botSpecN === 'function' ? botSpecN(m.c, m.n) + '·' : '') + clsN(m.c, CH.fac) + '</i>' + c.lv + ' 级</span><span>' + cvs('data-ui="il"', 14) + '装等 ' + c.il + '</span><em class="zv" style="color:' + col + ';border-color:' + col + '66">' + c.rep + '</em><i class="ztag ' + c.tag[1] + '">' + esc(c.tag[0]) + '</i></button>' }).join('') + '</div>';
  popup('招人 · ' + ROLE_N[role], h, [{ t: '换一批', fn: () => openRecruit(u, role) }]);
  for (const b of $$('#pbody .zr')) b.onclick = () => { const c = list[+b.dataset.i]; sfx('quest'); crewJoin(G, u, c); crewResume(); toast(c.m.n + ' 来了，正从入口跑过来') };
}
/* —— 伤害统计表的第四页「失误」：每个人吃了几次机制、漏了几次打断、倒了几次、发呆几次；犯错多的排前面 —— */
function missMeterTap(p) { const m = HUD.meterBox; if (!m || p.x < m.x || p.x > m.x + m.w || p.y < m.y || p.y > m.y + m.h) return false; HUD.meter = ((HUD.meter || 0) + 1) % 4; sfx('click', .6); return true }
function drawMissMeter(c, G) {
  const R = LW - SAFE.r, w = 176, x = R - w - 8, y0 = 46, P = G.player;
  const rows = G.party.map(u => ({ u, m: u.mis || {}, s: crewScore(u, G) })).sort((a, b) => b.s - a.s).filter((r, i) => i < 6 || r.u === P), h = 15 + rows.length * 14 + 3;
  HUD.meterBox = { x: x - 4, y: y0 - 4, w: w + 8, h: h + 4 };
  rr(c, x - 4, y0 - 4, w + 8, h + 4, 4); c.fillStyle = 'rgba(14,13,12,.76)'; c.fill(); c.strokeStyle = '#4a4236'; c.lineWidth = 1; c.stroke();
  txt(c, '失误 · 全程', x, y0 + 8, '600 10px ' + FONT, '#ff9a80', 'left', 2); txt(c, '点一下换', x + w, y0 + 8, '9px ' + FONT, 'rgba(200,190,168,.6)', 'right', 2);
  rows.forEach((r, i) => {
    const yy = y0 + 14 + i * 14, me = r.u === P, v = crewVerdict(r.u, G);
    c.fillStyle = me ? 'rgba(80,64,30,.5)' : 'rgba(0,0,0,.42)'; c.fillRect(x, yy, w, 12); c.fillStyle = ROLE_COL[roleOf(r.u)] || '#888'; c.fillRect(x, yy, 2.5, 12);
    if (v.k === 'bad') { c.fillStyle = v.col; c.beginPath(); c.arc(x + 8, yy + 6, 2.8, 0, TAU); c.fill() }      // 这一趟老犯错的：名字前一个红点
    let nm = me ? '你' : r.u.name; if (Array.from(nm).length > 5) nm = Array.from(nm).slice(0, 5).join('') + '…';
    txt(c, nm, x + 13, yy + 9.5, (me ? '700 ' : '') + '9.5px ' + FONT, r.u.alive ? (me ? '#fff0c0' : '#e8dfcc') : '#8a7a6a', 'left', 2);
    [['zone', r.m.hit, '#ff7050'], ['counter', r.m.intr, '#ffd766'], ['skull', r.m.die, '#d86a58'], ['time', r.m.gap, '#c8bfa8']].forEach(([ic, n, col], j) => {
      const ix = x + 76 + j * 25; c.globalAlpha = n ? 1 : .35; if (ic === 'counter') drawIcon(c, ic, ix, yy + 6, .4, col); else drawUiIcon(c, ic, ix, yy + 6, .4, col); c.globalAlpha = 1;
      txt(c, String(n || 0), ix + 7, yy + 10, '700 9.5px ' + FONTN, n ? '#fff' : 'rgba(200,190,168,.5)', 'left', 2);
    });
  });
}
/* —— 头顶冒的话：队友倒了、吃了大机制、漏了打断、抢开了怪、刚来报到。不刷屏：同一个人 12 秒一句，全队 2.5 秒一句，也不是每次都说 —— */
const SAYS = new Map(), SAY_T = new Map(); let SAY_G = -99;
const CREW_SAYP = { hit: .4, die: .85, intr: .6, pull: .7, join: 1 };
const CREW_SAY = {
  hit: [['我的我的', '手滑了', '躲晚了', '哎呀', '下次一定', '失误失误'], ['没看到', '卡了一下', '这圈也太大了', '屏幕太小了', '我以为能躲开', '啊这']],
  die: [['我的锅', '倒了倒了', '手滑了', '大意了'], ['奶呢……', '网卡了一下', '起不来了', '躺一会儿', '这下真没躲开', '谁推我']],
  intr: [['没断到', '断晚了', '我的', '技能没好'], ['刚才走神了', '我以为你断', '啥？要断吗', '手慢了']],
  pull: [['我先上了！', '手快了'], ['冲！', '哎？怎么打起来了', '我来拉！', '怪自己过来的']],
  join: [['来了来了', '打扰了', '在呢'], ['老板好', '我来了 带带', '集合集合', '刚下班']],
};
function crewSay(u, why, force) {
  const L = CREW_SAY[why]; if (!L || !u) return; const last = SAY_T.has(u.id) ? SAY_T.get(u.id) : -99;
  if (!force && (NOW - last < 12 || NOW - SAY_G < 2.5 || Math.random() > (CREW_SAYP[why] || .4))) return;
  const tier = u.skill !== undefined ? skillOf(u).tier : 'ok', pool = tier === 'steady' ? L[0] : tier === 'sloppy' ? L[1].concat(L[1], L[0]) : L[0].concat(L[1]);
  SAY_T.set(u.id, NOW); SAY_G = NOW; SAYS.set(u.id, { s: pool[Math.floor(Math.random() * pool.length)], t: 0, life: 2.6 });
}
/* drainEvents 开头：内核报的 oops（谁犯了什么错）变成头顶的一句话；一关打完，有人老犯错就提醒一下能踢 */
function crewEvents(G) {
  for (const e of G.ev) {
    if (e.k === 'oops') { const u = G.byId[e.u]; if (u && u.alive || e.why === 'die') crewSay(u, e.why) }
    else if (e.k === 'clear' && G.kind === 'dungeon' && !e.last) {
      const bad = G.party.filter(u => u.kind === 'bot' && crewVerdict(u, G).k === 'bad');
      let tip = false; try { tip = !localStorage.getItem('kh_tip_crew') } catch (er) { }
      if (bad.length && !G.zTip) { G.zTip = 1; feed(bad[0].name + ' 这趟老犯错——点左边他的格子能踢掉换人', '#ff9a80') }
      else if (tip) { try { localStorage.setItem('kh_tip_crew', '1') } catch (er) { } feed('打完一关：点左边队友的格子，看他这趟表现、踢人换人', '#d8cfbd') }
    }
  }
}
function drawSays(c, G, al) {
  if (!SAYS.size) return; const Z = VIEW.z;
  for (const [id, b] of SAYS) {
    b.t += FDT; const u = G.byId[id]; if (!u || b.t >= b.life) { SAYS.delete(id); continue }
    const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)), y = Y - (u.alive ? 96 : 46) * Z - Math.min(1, b.t / .15) * 4, a = Math.min(1, b.t / .12, (b.life - b.t) / .35);
    c.globalAlpha = a; c.font = '600 11px ' + FONT; const tw = c.measureText(b.s).width + 14, bx = X - tw / 2, by = y - 18;
    rr(c, bx, by, tw, 18, 6); c.fillStyle = 'rgba(240,228,196,.95)'; c.fill(); c.strokeStyle = '#17110d'; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.moveTo(X - 4, by + 17.4); c.lineTo(X, by + 23); c.lineTo(X + 4, by + 17.4); c.closePath(); c.fillStyle = 'rgba(240,228,196,.95)'; c.fill(); c.beginPath(); c.moveTo(X - 4, by + 18); c.lineTo(X, by + 23); c.lineTo(X + 4, by + 18); c.stroke();
    txt(c, b.s, X, by + 13, '600 11px ' + FONT, '#2a2018', 'center'); c.globalAlpha = 1;
  }
}
