/* ================= 伤害统计按来源记账（帮手「寅」，2026-12-15） =================
   副本、团本里每个人（玩家和电脑队友）打出的伤害、治疗按来源分开记：每个技能、普攻、契兽、天赋、药水、其他。只记账，不碰战斗：不调随机数、不改任何数，指纹不变。
   - 账本 G.led（只有 G.kind === 'dungeon' 才有：包 baseG）：m[单位 id] = { d: { 来源: 量 }, h: { 来源: 量 }, sd 伤害合计, sh 治疗合计（不含吸收）, ab 护盾吸收合计 }；
     cu / ck =「当前来源」（哪个人、哪个键）。内核里的钩子都写成 if (G.led) …，没装这个文件（node 里只装了一部分文件的测试）就什么都不做。
   - 怎么记：包 ev。dealDmg / healU 给 src.dmg / src.heal 加一笔的同时都会出一个 'dmg' / 'heal' 事件，事件里的量就是加的量（伤害是 v + abs，治疗是 v），
     按当前来源记一笔；当前来源不是这个人的，记「其他」。护盾吸收：'dmg' 事件的 abs 记到挂盾那个人的治疗里（挂盾的时候记下 u.shU 谁挂的 / u.shK 哪个技能）。
   - 当前来源怎么来：
     · 放技能：包 doSkill，期间来源 = 技能 id；放完给这次新出的飞行物、地面效果（G.fz）、陷阱、天赋放在地上的（u.t2z）标上 lsk = 技能；
       addBuff 挂上的（by 是当前这个人的：毒、流血、灼烧、回春……）也标上；毒、流血、灼魂、炎爆灼烧、汲取有「本家」技能（LED_HOME），会那一招的人挂的都算那一招。addProj 出的飞行物按当前来源标（普攻的箭、追击的火球跟着它的来源）。
     · 结算的时候按标签设来源：飞行物、地面、陷阱、身上的减益 / 增益每一跳、天赋的灼烧 / 春芽、天赋放在地上的——内核里每处加了一行 if (G.led) G.led.at(谁, 标签)。
     · 天赋改了用法、之后每一拍才打的（三叠浪、还光、飞蝗、朱雀、怒海）：放技能时给挂在身上的那一份标上技能，21_tal2.js 每一块前面加一行设来源；朱雀吐的火、三叠浪后两下按标签算。
     · 普攻（内核里加一行，怒溢跟着算普攻）、契兽（包 petTick、t2petBite）、天赋每一拍别的事（包 tal2Tick，记「天赋」；续上的毒不改原来算哪一招）、喝药（包 usePotion）、护盾到时的回血（包 wardEnd）、
       盾反弹回去的（包 dealDmg，只认盾反那一种调用）、盾破了的「反哺」（包 tal2Hit，算挂盾的那个技能）。
     · 每个单位的一拍（unitUpdate）、怪和电脑的 AI、首领机制每一拍、失误统计、副本每一拍：进去先清掉当前来源、出来再清，免得上一个来源串到别处。
   - 来源的键：技能 id；'auto' 普攻；'pet' 契兽；'tal' 天赋；'pot' 药水；'other' 其他（团本机制的反伤、对不上的）。
   - 换人（踢人招人把单位整个换成另一个人，dmg / heal 清零）：记账时发现合计比账上少，账也清掉。
   界面（点伤害统计表上的名字看详细）在 52_meter.js。 */
/* @include combat/fight-log.js */
let LED_G = null;      /* 现在在跑的那一局（addBuff 没有 G，从这里拿） */
/* 持续伤害的「本家」技能：会这一招的人挂上的这种减益，不管是哪一招、哪个天赋续上的，都算这一招（毒算淬毒……）；不会这一招的按挂它的那一招算 */
const LED_HOME = { poison: 'r_poison', bleed: 'h_bite', sear: 'p_smite', pyro: 'm_pyro', drain: 'p_drain', wl_rot: 'wl_rot', wl_pain: 'wl_pain', wl_soul: 'wl_soul', wl_husk: 'wl_husk' };
function ledNew() { return { m: {}, cu: 0, ck: '', at(u, k) { this.cu = u || 0; this.ck = k || 'tal' } } }
function ledOf(L, id) { return L.m[id] || (L.m[id] = { d: {}, h: {}, sd: 0, sh: 0, ab: 0 }) }
const ledHero = u => !!(u && u.cls && CLS[u.cls]);
function ledBook(G, o) {
  const L = G.led;
  if (o.k === 'dmg') {
    if(o.pathAbs>0){
      const A=ledOf(L,o.t); A.h.tal=(A.h.tal||0)+o.pathAbs; A.ab+=o.pathAbs;
    }
    const standard=(o.abs||0)-(o.pathAbs||0);
    if (standard > 0) { const tg = G.byId[o.t], S = tg && tg.shU ? G.byId[tg.shU] : null; if (ledHero(S)) { const A = ledOf(L, S.id); A.h[tg.shK] = (A.h[tg.shK] || 0) + standard; A.ab += standard } }      /* 护盾挡掉的算挂盾那个人的治疗 */
    const src = G.byId[o.s], v = o.v + (o.abs || 0); if (!ledHero(src) || !(v > 0)) return;
    const A = ledOf(L, src.id); if (src.dmg < A.sd + v - .5) { A.d = {}; A.sd = 0 }
    const k = L.cu === src.id && L.ck ? L.ck : 'other'; A.d[k] = (A.d[k] || 0) + v; A.sd += v;
  } else {
    const src = G.byId[o.s]; if (!ledHero(src) || !(o.v > 0)) return;
    const A = ledOf(L, src.id); if (src.heal < A.sh + o.v - .5) { A.h = {}; A.sh = 0; A.ab = 0 }
    const k = o.khWeapon || (L.cu === src.id && L.ck ? L.ck : 'other'); A.h[k] = (A.h[k] || 0) + o.v; A.sh += o.v;
  }
}
/* 这次新出的飞行物、地面效果、陷阱、天赋放在地上的，标上来源（id 是 G.nid 发的，比进来时大的就是新的） */
function ledTag(G, u, k, n0) {
  const S = u.t2s, sk = k !== 'tal' && k !== 'pet' && k !== 'pot' && k !== 'auto';
  for (const p of G.proj) if (!(p.id < n0) && p.s === u.id && !p.lsk) p.lsk = (p.t2bird && S && S.phx && S.phx.lsk) || k;      /* 朱雀吐的火：算朱雀那一招 */
  for (const f of G.fz) if (!(f.id < n0) && f.by === u.id && !f.lsk) f.lsk = k;
  for (const t of G.traps) if (!(t.id < n0) && t.by === u.id && !t.lsk) t.lsk = k;
  if (u.t2z) for (const z of u.t2z) if (!z.lsk) z.lsk = k;
  if (S && sk) { for (const nm of ['quake', 'rl', 'loc', 'phx']) if (S[nm] && typeof S[nm] === 'object' && !S[nm].lsk) S[nm].lsk = k; if (S.bz && !S.bzK) S.bzK = k }      /* 天赋改了用法的技能挂在身上、之后每一拍才打的：三叠浪、还光、飞蝗、朱雀、怒海 */
}
/* 在「u 的 k」这个来源下跑 fn；tag：跑完给新出的东西标来源、谁的护盾是这次挂上的 */
function ledRun(G, u, k, fn, self, args, tag) {
  const L = G.led; if (!L) return fn.apply(self, args);
  LED_G = G; const cu = L.cu, ck = L.ck, n0 = G.nid;
  if (tag && u) for (const p of G.party) { p.shP = p.shield; p.shTP = p.shieldT }
  L.cu = u ? u.id : 0; L.ck = k;
  try { return fn.apply(self, args) }
  finally { if (tag && u) { ledTag(G, u, k, n0); for (const p of G.party) if (p.shield > p.shP || p.shieldT > p.shTP) { p.shU = u.id; p.shK = k } } L.cu = cu; L.ck = ck }
}
/* 清掉当前来源再跑（出来也清） */
function ledClean(G, fn, self, args) { const L = G.led; if (!L) return fn.apply(self, args); L.cu = 0; try { return fn.apply(self, args) } finally { L.cu = 0 } }
/* —— 包内核的函数（没有的就不包：node 里有的测试只装了一部分文件） —— */
if (typeof baseG === 'function') { const f = baseG; baseG = function (kind, seed, opts) { const G = f(kind, seed, opts); if (kind === 'dungeon') G.led = ledNew(); return G } }
if (typeof ev === 'function') { const f = ev; ev = function (G, o) { if (G.led && (o.k === 'dmg' || o.k === 'heal')) ledBook(G, o); return f(G, o) } }
if (typeof tickG === 'function') { const f = tickG; tickG = function (G) { LED_G = G.led ? G : null; if (G.led) G.led.cu = 0;
  const r=f.apply(this,arguments);
  if (G.led) ledAfterTick(G);
  return r } }
if (typeof doSkill === 'function') { const f = doSkill; doSkill = function (G, u, id) { return ledRun(G, u, id, f, this, arguments, 1) } }
if (typeof petTick === 'function') { const f = petTick; petTick = function (G, u) { return ledRun(G, u, 'pet', f, this, arguments, 0) } }
if (typeof tal2Tick === 'function') { const f = tal2Tick; tal2Tick = function (G, u) { const r = ledRun(G, u, 'tal', f, this, arguments, 1); if (G.led && u.t2s && !u.t2s.bz) u.t2s.bzK = 0; return r } }
if (typeof tal2Quake === 'function') { const f = tal2Quake; tal2Quake = function (G, u) { const q = u.t2s && u.t2s.quake; return q && q.lsk ? ledRun(G, u, q.lsk, f, this, arguments, 0) : f.apply(this, arguments) } }      /* 三叠浪后两下：算放它的那一招 */
if (typeof t2petBite === 'function') { const f = t2petBite; t2petBite = function (G, u) { return ledRun(G, u, 'pet', f, this, arguments, 0) } }      /* 契兽咬完的溅射：算契兽 */
if (typeof usePotion === 'function') { const f = usePotion; usePotion = function (G, P) { return ledRun(G, P, 'pot', f, this, arguments, 0) } }
if (typeof wardEnd === 'function') { const f = wardEnd; wardEnd = function (G, u) { if (!G.led || !u.wardBy) return f.apply(this, arguments); return ledRun(G, G.byId[u.wardBy] || null, u.shU === u.wardBy && u.shK ? u.shK : 'tal', f, this, arguments, 0) } }
if (typeof dealDmg === 'function') { const f = dealDmg; dealDmg = function (G, src, tg, amt, o) {      /* 盾反：挨打的战士把一半弹回去，那时候的来源是打他的怪的 */
  // 远程开怪在 engage 之前就会累加伤害，需保留命中前的读数。未命中则丢弃。
  if (G.led && src?.team===0 && tg?.team===1 && tg.alive && !tg.combat && !ledRuns.get(G)?.live) {
    const log=ledRunLog(G);
    if (!log.opening) {
      log.opening=ledSnapshot(G);
      try { return f.apply(this,arguments) } finally { log.opening=null }
    }
  }
  if (G.led && o && o.thr === 2 && o.nocrit && src && G.led.cu !== src.id && ledHero(src)) { const b = hasBuff(src, 'reflect'); if (b) return ledRun(G, src, b.lsk || 'w_reflect', f, this, arguments, 0) }
  return f.apply(this, arguments) } }
if (typeof tal2Hit === 'function') { const f = tal2Hit; tal2Hit = function (G, src, tg, d, crit, o, abs) {      /* 反哺：盾被打破，挂盾的人给他回一点（那时候的来源是打人的怪的） */
  if (G.led && abs > 0 && tg && tg.t2ward && tg.shield <= 0 && G.led.cu !== tg.t2ward) { const w = G.byId[tg.t2ward]; if (ledHero(w)) return ledRun(G, w, tg.shU === w.id && tg.shK ? tg.shK : 'tal', f, this, arguments, 0) }
  return f.apply(this, arguments) } }
if (typeof addBuff === 'function') { const f = addBuff; addBuff = function (u, id, t, o) {
  const b = f(u, id, t, o), G = LED_G, L = G && G.led; if (!L || !b || !o || o.by === undefined) return b;
  const hm = LED_HOME[id], w = hm ? G.byId[o.by] : null; if (w && w.sk && w.sk.indexOf(hm) >= 0) b.lsk = hm;
  else if (L.cu && L.ck && o.by === L.cu && !(L.ck === 'tal' && b.lsk)) b.lsk = L.ck;      /* 天赋每一拍续上的不改原来算哪一招 */
  return b } }
if (typeof addProj === 'function') { const f = addProj; addProj = function (G, src) { const r = f.apply(this, arguments), L = G.led; if (L && L.cu && L.ck && src && L.cu === src.id) { const p = G.proj[G.proj.length - 1]; if (p && p.s === src.id && !p.lsk) p.lsk = L.ck } return r } }
if (typeof unitUpdate === 'function') { const f = unitUpdate; unitUpdate = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof mobAI === 'function') { const f = mobAI; mobAI = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof botAI === 'function') { const f = botAI; botAI = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof mechTick === 'function') { const f = mechTick; mechTick = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof skillTick === 'function') { const f = skillTick; skillTick = function (G) { return ledClean(G, f, this, arguments) } }
if (typeof dungeonTick === 'function') { const f = dungeonTick; dungeonTick = function (G) { return ledClean(G, f, this, arguments) } }

