/* ================= 电脑队友的水平：会犯错的电脑（帮手「子」，2026-12-15） =================
   玩家原话：「电脑 ai 玩家不可能完全不犯错嘛，也有偶尔犯错，经常犯错的我就给他踢出去，组新的人。」
   - 每个电脑队友可以带一个水平 u.skill：一个 0–1 的数（1 最稳；癸的模拟玩家给的就是这个数），或者一个档名（'steady' / 'ok' / 'sloppy'），
     或者一张表（字段见 SK_ASPECT，0 = 一点不犯错，1 = 老犯错；可以只写一部分，再写一个 k 当综合）。
     **不设 u.skill 的人跟原来一模一样**：下面的钩子都先看 u.skill，不设就不多调一次 G.rnd，原有副本、天赋、练级的指纹一位不差。
   - 犯错全用 G.rnd（内核的种子）：同一个种子、同一队人，错得一模一样。
   - 失误统计 u.mis = { hit 吃机制, intr 漏打断, die 倒下, gap 发呆 } 在所有副本里都记（只数数，不改战斗，不调随机数）。
   挂进旧流程的地方（20_sim.js，每处单独一行，注释里带「子」）：
     botAI 开头        skillAI     发呆（输出断档、治疗慢半拍、坦克走神）、开怪前乱跑去拉怪、新招来的人从入口跑进来
     botAI 躲红圈      skillReact  反应慢的多站一会儿才走
     botAI 站位以后    skillPos    站错地方：输出站到首领正面、坦克把首领的脸转向大家
     botAct 开头       skillHold   发呆的时候不出手（也不打断、不嘲讽）
     wantIntr          skillIntr   打断归一个人：他可能晚了、漏了；别人偶尔在最后关头补
     mechDuty 开头     skillDuty   机制反应慢、整个漏掉、点名了还往人堆里跑
     tickG             skillTick   失误统计；电脑犯了错报一个 oops 事件（头顶冒一句话用，67_party.js）
   换人：crewSet 把场上一个电脑队友整个换成另一个人（同一个单位对象，id 和在队里的位置不变），crewEnter 让他从入口跑进来。 */
const SK_ASPECT = { re: '躲红圈的反应', me: '机制（分摊、点名、躲柱子……）', it: '打断', dp: '输出手法（断档）', hl: '治疗手快手慢', tk: '坦克（走神丢仇恨、脸没转开）', wd: '乱跑（开怪前去拉怪、站错位置）' };
/* 三种人：综合水平 k（1 最稳）落在哪一段。招人时按「大多数偶尔犯错、少数经常犯错、极少数很稳」来抽（SK_MIX） */
const SK_TIER = { steady: { n: '很稳', lo: .86, hi: .98 }, ok: { n: '偶尔犯错', lo: .45, hi: .8 }, sloppy: { n: '经常犯错', lo: .12, hi: .38 } };
const SK_MIX = [['steady', .08], ['ok', .72], ['sloppy', .2]];
/* 犯错的总力度：1 = 现在这样；调大整体更容易出事（发呆、站错、机制漏掉的几率和反应慢的秒数都乘它），调小更稳。改了要跑 test/skill.js */
const SK_HARD = 1;
const skTier = x => x >= .84 ? 'steady' : x >= .42 ? 'ok' : 'sloppy';
function skHash(s) { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 }
/* 把 u.skill 摊成各项的「犯错倾向」（0–1）。一个数的时候：每项 = 1 − 水平，再按名字加一点固定的偏差（有人打断好、躲圈差），每次算出来一样 */
function skillOf(u) {
  const src = u.skill; let P = u.skp; if (P && P.src === src && P.nm === u.name) return P;
  P = { src, nm: u.name };
  if (src && typeof src === 'object') { P.k = src.k !== undefined ? clamp(src.k, 0, 1) : .6; for (const a in SK_ASPECT) P[a] = src[a] !== undefined ? clamp(src[a], 0, 1) : 1 - P.k }
  else { const T = SK_TIER[src], x = T ? (T.lo + T.hi) / 2 : clamp(+src || 0, 0, 1), R = mkRng(skHash(u.name || u.id)); P.k = x; for (const a in SK_ASPECT) P[a] = clamp(1 - x + (R() - .5) * .2, 0, 1) }
  P.tier = skTier(P.k); u.skp = P; return P;
}
const skState = u => u.ai.sk || (u.ai.sk = { idle: 0, pos: 0, acc: 0, stg: -1, wan: -1, d: null });
const skIsTank = (G, u) => u === G.tank || (!!G.tanks && G.tanks.indexOf(u) >= 0);
const skFight = G => { for (const e of G.units) if (e.team === 1 && e.alive && e.combat) return true; return false };
/* 十人团本的队友。专长和短板由名字、职业、职责确定。上场时更新一次，轮换队友后重新取。
   经验由角色层在首领战结算后带回。战斗里不读存档，不按帧分配概率表。 */
const RAID_CREW_STYLES = {
  dps: [
    ['打断快，偶尔贪刀', 'it', 're'],
    ['勤跑位，容易断招', 'me', 'dp'],
    ['出手稳，分摊慢', 'dp', 'me'],
    ['躲避快，打断慢', 're', 'it']
  ],
  tank: [
    ['拉怪稳，转位慢', 'tk', 're'],
    ['接招快，偶尔走神', 'me', 'tk'],
    ['打断快，分摊慢', 'it', 'me']
  ],
  heal: [
    ['抬血快，走位慢', 'hl', 're'],
    ['分摊稳，偶尔迟疗', 'me', 'hl'],
    ['躲避快，分摊慢', 're', 'me']
  ]
};
function raidCrewStyle(name, cls, role) {
  const styles = RAID_CREW_STYLES[role] || RAID_CREW_STYLES.dps;
  const i = skHash(name + '|' + cls) % styles.length;
  if (role === 'dps' && !INTR_SK[cls]) return styles[1 + (i % 2)];
  return styles[i];
}
const raidCrewId = id => id === 'tq_xing' || id === 'tq_chao' ? 'tq_chen' : id;
function raidCrewEase(G, u, key) {
  const st = u.khCrewStyle, xp = khCrewMastery(G,u);
  // 普通出手和治疗沿用原有上限，机制反应随新等级继续改善。
  const reduction = key==='me'||key==='re'||key==='it'||key==='wd' ? khCrewReduction(xp)/100 : Math.min(8,xp)*.04;
  return (st && st[1]===key ? .78 : st && st[2]===key ? 1.18 : 1) * (1-reduction);
}
/* 新团员单次分工失误概率（很稳 3–5%、普通 12–20%、生疏 25–40%）。
   只在收到一次新任务时判定。熟练、延迟后补救及保护措施可能让实际漏机制次数更低。
   12 级约为生疏 6–10%、普通 3–5%、很稳 1%；复练过的招再减半，任何情况都不低于 0.5%。 */
function raidCrewRate(G, u, key = 'me', focused = false) {
  return khCrewRateBase(skillOf(u), key, u.khCrewStyle, khCrewMastery(G,u), focused);
}
// 同一条规则给山海秘境的词缀用（raid/keystone.js 的 ksRate）：s 是 skillOf 的结果，style 是长处短处，xp 是熟练等级
function khCrewRateBase(s, key, style, xp, focused) {
  const k = s.tier;
  const a = k === 'steady' ? .03 : k === 'ok' ? .12 : .25;
  const b = k === 'steady' ? .05 : k === 'ok' ? .20 : .40;
  const f = k === 'steady' ? s[key] / .18 : k === 'ok' ? (s[key] - .2) / .4 : (s[key] - .57) / .35;
  const w = clamp(f + (style && style[1] === key ? -.3 : style && style[2] === key ? .3 : 0), 0, 1);
  const rate = (a + (b - a) * w) * (1 - khCrewReduction(xp)/100) * (focused ? KH_CREW_FOCUS_K : 1);
  return Math.max(KH_CREW_MISS_FLOOR, rate);
}
/* 同一人连续两次失误后下一次必定集中注意。多人事件最多两人严重迟到，其余人仍有机会赶上。
   复练过的招（focused）反应更快，失误率减半，但仍可能失误。 */
function raidCrewDecision(G, u, d) {
  const k = skState(u), xp=khCrewMastery(G,u);
  d.key=khCrewTaskKey(G,d.task);
  const focused=khCrewFocused(G,u,d.key);
  // 普通王庭的原有分工常与压场衔接。给普通水平的队员约 87% 的及时响应率，满熟练约 97%。
  // 英雄卡点首领的招更难记，失误多一半。生疏时常漏，练到十级以后就少见了。
  const rate=raidCrewRate(G,u,'me',focused)*(G.night&&!G.heroic?.84:bpStrikes(G)?1.6:1);
  const miss = G.rnd() < Math.max(KH_CREW_MISS_FLOOR,rate) && (k.misses || 0) < 2;
  k.misses = miss ? (k.misses || 0) + 1 : 0;
  const e = skillOf(u).me * raidCrewEase(G, u, 'me');
  d.wrong = d.forgot = 0;
  if (focused && !miss) { d.late=.06; return }
  if (!miss) { d.late = .08 + e * (.15 + .58 * G.rnd()); return }
  if (!(G.khCrewUntil > G.t)) { G.khCrewUntil = G.t + 1.8; G.khCrewMisses = 0 }
  // 老队员偶尔反应偏慢，但不再因为一次随机失误整段站住 6–8 秒。
  const veteran=xp>=6;
  const turn=G.khCrewMisses<(veteran?1:2)?G.rnd():null;
  const severe=turn!==null && turn<(veteran?.45:.58);
  const delay=G.rnd();
  if(severe)G.khCrewMisses++;
  // 英雄卡点首领：失误就是整招漏掉，老队员也一样，只是次数少得多。一拨里最多三个人漏，练熟了才稳。
  if(bpStrikes(G)&&G.khCrewMisses<3){
    if(!severe)G.khCrewMisses++;
    d.forgot=1;d.late=9;return
  }
  if(veteran)d.late=severe ? 1.7+delay*.5 : .45+delay*.55;
  else if(severe){
    d.forgot=1;d.late=6+delay*2;
    if(skMarked(G,u)&&G.rnd()<.4)d.wrong=1;
  }else d.late=1.05+delay*1.3+e*.65;
  // 普通长桥的引撞、带狼误判为避让，先拉远再回正。沿用本次失误的方向和延迟判定。
  const j=G.night?.cast;
  if(!G.heroic && u.kind==='bot' && j && d.task===j &&
      (j.kind==='stone'||j.kind==='wolf') && j.marks[0]?.by===u.id){
    const b=G.byId[G.night.b],a=datan2(u.y-b.y,u.x-b.x)+((turn??.5)-.5)*1.5;
    d.wrong=1;d.forgot=0;
    d.wrongWay=ntNear(b,u.x+dcos(a)*250,u.y+dsin(a)*250,40);
    d.late=(veteran?1.8:2.3)+delay*.55;
  }
}
/* botAI 开头：返回 true = 这一拍就到这儿（在赶路），false = 照常往下走 */
function skillAI(G, u, dt) {
  const S = skillOf(u), k = skState(u), ai = u.ai;
  if (k.idle > 0) k.idle -= dt; if (k.pos > 0) k.pos -= dt;
  const fight = G.raid && G.boss && G.boss.alive && G.boss.combat || skFight(G);
  if (ai.walkIn) {
    if (fight) ai.walkIn = null;
    else {
      // 换人后队长可能已经穿过下一道门，跟着玩家当前位置寻路。
      const arrived = G.five ? khFiveNav(G, u, G.player.x, G.player.y, 72) : G.raid && G.big ? navTo(G, u, G.player.x, G.player.y, 72) : moveTo(u, ai.walkIn.x, ai.walkIn.y, 12);
      if (arrived) ai.walkIn = null;
      return true;
    }
  }
  if (fight) { k.acc += dt; if (k.acc >= 1) { k.acc -= 1; skRoll(G, u, S, k) } return false }
  k.idle = 0; k.pos = 0;
  if (G.raid || G.five || G.cleared || G.pull) return false;
  if (u === G.tank && G.party.some(p => p.alive && p.ai && p.ai.walkIn)) return true;      // 坦克等新来的人跑到了再开怪
  if (k.stg !== G.stageT) { k.stg = G.stageT; k.wanN = 0; k.wan = u !== G.tank && G.rnd() < S.wd * S.wd * .25 ? .3 + G.rnd() * 1.2 : -1 }
  if (k.wan >= 0 && G.t - G.stageT >= k.wan) {      // 乱跑：坦克还没开怪，自己先冲上去打（拉到怪）
    const e = nearestEnemy(G, u); if (!e || dist(u, e) > 900) { k.wan = -1; return false }
    if (!k.wanN) { k.wanN = 1; skMis(G, u, 'pull') }
    u.target = e.id; const A = CLS[u.cls].auto, rg = A && A.melee ? u.r + 30 : (CLS[u.cls].rng || 400) - 40;
    if (dist(u, e) - e.r > rg) moveTo(u, e.x, e.y, 4); else botAct(G, u, e, [e], true);
    return true;
  }
  return false;
}
/* 打着的时候每秒掷一次：要不要发呆（输出断档、治疗慢半拍、坦克走神），要不要站错地方 */
function skRoll(G, u, S, k) {
  const role = roleOf(u);
  if (k.idle <= 0) {
    const key = role === 'heal' ? 'hl' : role === 'tank' ? 'tk' : 'dp';
    const e = S[key] * (G.raid ? raidCrewEase(G, u, key) : 1), rate = role === 'heal' ? .08 : role === 'tank' ? .04 : .06;
    if (G.rnd() < e * e * rate * SK_HARD) { k.idle = (role === 'heal' ? (1.2 + G.rnd() * 2.5) * (.5 + e) : (1 + G.rnd() * 2.2) * (.6 + e)); skMis(G, u, 'gap') }
  }
  if (k.pos <= 0 && role !== 'heal') {
    const key = role === 'tank' ? 'tk' : 'wd';
    const e = S[key] * (G.raid ? raidCrewEase(G, u, key) : 1), rate = role === 'tank' ? .03 : .025;
    if (G.rnd() < e * e * rate * SK_HARD && G.boss && G.boss.alive && G.boss.combat) k.pos = 2.5 + G.rnd() * 2;
  }
}
/* botAct 开头：发呆的时候这一拍不出手。治疗还有「慢半拍」：有人血掉下来（不到六成）以后，要过一会儿才反应过来去加（水平越差越慢）；血回到七成以上算这一下过去了 */
function skillHold(G, u) {
  const k = u.ai.sk; if (!k) return false; if (k.idle > 0) return true;
  if (roleOf(u) !== 'heal') return false;
  let low = 1; for (const p of G.party) if (p.alive && !(p.swal > 0)) low = Math.min(low, p.hp / p.hpMax);
  if (low >= .7) { k.hd = 0; return false } if (low >= .6 && !k.hd) return false;
  if (!k.hd) {
    const e = skillOf(u).hl * (G.raid ? raidCrewEase(G, u, 'hl') : 1);
    const wait = e * e * (1.5 + G.rnd() * 4.5) * SK_HARD;
    k.hd = G.t + (G.raid ? Math.min(2.2, wait) : wait);
  }
  return G.t < k.hd;
}
/* 第一次发现脚下有圈时的总反应时间。熟手只判一次迟到。 */
function skillReact(G, u, z) {
  const e = skillOf(u).re;
  if (G.raid) {
    const focused = khCrewFocused(G,u,khCrewZoneKey(G,z));
    const miss = G.rnd() < raidCrewRate(G, u, 're', focused);
    if (focused && !miss) return .12;
    const base=.07 + e * .38 * raidCrewEase(G, u, 're');
    if (khCrewMastery(G,u)>=6) return .12 + base + (miss ? .4+G.rnd()*.6 : 0);
    return u.ai.react + base + (miss ? .85 + G.rnd() * .9 : 0);
  }
  return u.ai.react + SK_HARD * (e * e * (.5 + G.rnd() * 1.2) + (G.rnd() < e * e * .5 ? .6 + G.rnd() * .8 : 0));
}
/* 站位以后：站错地方的那几秒——坦克站到大家那一边（首领的脸就冲着大家），输出站到首领正面 */
function skillPos(G, u, tg, A, still) {
  const k = u.ai.sk; if (!k || !(k.pos > 0)) return still;
  const B = A && A.kind === 'boss' && A.alive ? A : null; if (!B) return still;
  const g = { x: 0, y: 0, r: u.r };
  if (u === G.tank) { let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ } if (!n) return still; const dx = cx / n - B.x, dy = cy / n - B.y, l = len2(dx, dy) || 1; g.x = B.x + dx / l * (B.r + u.r + 8); g.y = B.y + dy / l * (B.r + u.r + 8) }
  else { const d = CLS[u.cls].auto && CLS[u.cls].auto.melee ? B.r + u.r + 10 : 190; g.x = B.x + dcos(B.face) * d; g.y = B.y + dsin(B.face) * d }
  clampB(G, g); u.mx = u.my = 0; u.ai.goal = null; return moveTo(u, g.x, g.y, 10);
}
/* 打断：这一下归谁断（在会打断、技能好了的电脑里挑一个），他会晚多少、漏不漏；别人只在最后关头偶尔补一下。玩家的那一下照旧 */
function skillIntr(G, u, I, e, fr) {
  if (I.who !== 'bots') return !G.raid && I.backup > 0 && fr >= I.backup ? e : null;
  if (I.skW === undefined) {
    const ok = p => p.alive && p.kind === 'bot' && p.skill !== undefined && INTR_SK[p.cls] && p.sk.indexOf(INTR_SK[p.cls]) >= 0 && !(p.cds[INTR_SK[p.cls]] > 0);
    const c = G.party.filter(ok), w = c.length ? c[Math.floor(G.rnd() * c.length)] : null; I.skW = w ? w.id : 0; I.skB = {};
    if (w) {
      const s = skillOf(w); I.skAt = I.at + s.it * (.1 + G.rnd() * .5);
      if (G.raid) {
        I.skAt = Math.min(.83, I.at + (I.skAt - I.at) * raidCrewEase(G, w, 'it'));
        const focused = khCrewFocused(G,w,'interrupt');
        I.skMiss = G.rnd() < raidCrewRate(G, w, 'it', focused);
        if (focused) I.skAt = Math.min(.4,I.skAt);
        else if (khCrewMastery(G,w)>=8) I.skAt=Math.min(.55,I.skAt);
        // 只容一名队友补断，留出玩家自己救场的窗口。
        if (c.length > 1) {
          const second = c[(c.indexOf(w) + 1) % c.length];
          const ready=khCrewFocused(G,second,'interrupt') || khCrewMastery(G,second)>=8;
          if (G.rnd() < .58 * (1 - raidCrewRate(G, second, 'it')) || ready) I.skB[second.id] = ready ? .76 : .87 + G.rnd() * .07;
        }
      } else I.skMiss = G.rnd() < (.02 + Math.pow(s.it, 1.5) * .5) * SK_HARD * ksCalm(G, w);
    }
  }
  if (u.id === I.skW) return !I.skMiss && fr >= I.skAt ? e : null;
  if (G.raid) return I.skB[u.id] && fr >= I.skB[u.id] ? e : null;
  let b = I.skB[u.id]; if (b === undefined) b = I.skB[u.id] = G.rnd() < .55 * (1 - skillOf(u).it) ? .86 + G.rnd() * .08 : 2;
  return fr >= b ? e : null;
}
/* 副坦侧站、三祝拉位可能持续一整场。用机制实例辨认接踵而来的新分工，跑到一半不重掷。 */
function raidCrewTask(G, u) {
  const s=G.bp;
  if(s?.plan.task){
    const task=s.plan.task(G,s.boss,s,u);
    if(task){(s.jobs??=new Set()).add(task);return task}
  }
  if(G.night&&!G.heroic&&u.kind==='bot')return u.ai.sk?.ntTask||G.night.cast;
  const M = G.m7;
  if (M) {
    if (M.sink || M.fog) return M.sink || M.fog;
    if (M.ram && M.ram.c === u.id) return M.ram;
    for (const q of M.balls) if (q.by === u.id) return q;
    if (u === G.tank && M.cores.length) return M.cores[0];
    for (const t of M.teth) if (t.a === u.id || t.b === u.id) return t;
    if (M.gore && !M.gore.go) return M.gore;
    for (const q of M.stumps) if (q.by === u.id) return q;
  }
  const Y = G.yd;
  if (Y) {
    if (Y.flap) return Y.flap;
    if (Y.gaze && Y.gaze.end - G.t < ydTurnWindow(G,u)) return Y.gaze;
    if (Y.scream && Y.scream.end - G.t < ydStopWindow(G,u)) return Y.scream;
    if (Y.shel || Y.twin || Y.sludge) return Y.shel || Y.twin || Y.sludge;
  }
  const R = G.r3;
  return R && (R.inhale || R.dance || R.spread || R.splits[0] || R.gather || (roleOf(u) === 'heal' && R.eat));
}
/* 机制：mechDuty 照常算出该干什么，再看这个人反应过来没有。一个「活」只掷一次。 */
function skillDuty(G, u) {
  G.skD = 1; const md = mechDuty(G, u); G.skD = 0;
  const S = skillOf(u), k = skState(u);
  if (!md) { if (k.d?.on && G.t - k.d.last > .6) k.d.on = 0; return 0 }
  const task = G.raid && raidCrewTask(G, u);
  // 临时躲压场招式或血池，再接同一任务时沿用原来的反应时刻。
  if(task&&G.night&&!G.heroic&&u.kind==='bot'){
    const jobs=k.ntJobs??=new WeakMap();
    k.d=jobs.get(task);
    if(k.d)k.d.on=1;
    else jobs.set(task,k.d={on:0});
  }
  const d=k.d??={on:0};
  d.last=G.t;
  if (!d.on || (task && task !== d.task)) {
    d.on = 1; d.t0 = G.t; d.task = task;
    if(G.bp)d.bpJob=true;
    if (G.raid) {
      raidCrewDecision(G, u, d);
    }
    else { const e = S.me * Math.sqrt(ksCalm(G, u)); if (G.rnd() < (.01 + e * e * .75) * SK_HARD) { d.late = 12; d.wrong = G.rnd() < .5 ? 1 : 0; d.forgot = 1 } else { d.late = e * e * (.6 + G.rnd() * 3) * SK_HARD; d.wrong = 0; d.forgot = 0 } }
  }
  if (G.t - d.t0 >= d.late) return md;
  u.mx = u.my = 0;      // 还没反应过来：照平常打
  if (d.wrong && d.wrongWay) return moveTo(u,d.wrongWay.x,d.wrongWay.y,8)?2:1;
  if (d.wrong && skMarked(G, u)) { let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ } if (n && !moveTo(u, cx / n, cy / n, 24)) return 1 }
  return 0;
}
const skLate = (G, u) => { const k = u.ai && u.ai.sk, d = k && k.d; return !!d && d.on && G.t - d.t0 < d.late };
/* 身上有点名：火引、火婴追着、噬义、坍缩、桎梏、潜渊、喷泥 */
function skMarked(G, u) {
  if (G.marks && G.marks.some(m => m.id === u.id)) return true;
  const R = G.r3; if (R && ((R.splits || []).some(m => m.id === u.id) || (R.gather && R.gather.id === u.id))) return true;
  const M4 = G.m4; if (M4 && ((M4.chain && (M4.chain.a === u.id || M4.chain.b === u.id)) || (M4.dive && M4.dive.v === u.id))) return true;      /* 黑水玄宫：桎梏、潜渊 */
  const M7 = G.m7; if (M7 && (M7.teth.some(T => T.a === u.id || T.b === u.id) || (M7.gore && M7.gore.c === u.id))) return true;      /* 天倾墟：连着羽线、被派去接抵角 */
  const Y = G.yd; if (Y && Y.sludge && Y.sludge.id === u.id) return true;      /* 幽都狱（乙）：喷泥点了名 */
  for (const w of G.units) if (w.alive && w.def && w.def.orb && w.orbT === u.id) return true;
  return false;
}
/* 记一次失误；有水平的电脑犯了错报一个 oops 事件（画面上头顶冒一句） */
function skMis(G, u, why) { const m = u.mis || (u.mis = { hit: 0, intr: 0, die: 0, gap: 0, pull: 0 }); m[why] = (m[why] || 0) + 1; if (u.skill !== undefined && u.kind === 'bot' && why !== 'gap') ev(G, { k: 'oops', u: u.id, why }) }
function skLateMis(G,key) {
  for (const u of G.party) if (u.alive && u.skill !== undefined && skLate(G,u)) {
    if (key && u.ai.sk.d.key===key) khCrewLearn(G,u,key);
    skMis(G,u,'hit');
  }
}
/* 每拍最后：漏了的打断记在该断的人头上；吃了机制、倒下的记一笔。只数数 */
function skillTick(G, dt) {
  const I = G.intr;
  if (I && !I.done && !I.skR) { const e = G.byId[I.eid];
    if (!e || !e.alive) I.skR = 1;
    else if (e.bc && e.bc.intr) { I.skP = e.bc.t / e.bc.dur; I.skDur = e.bc.dur }
    else { I.skR = 1; if ((I.skP || 0) + TICK / (I.skDur || 1) >= .995) { const w = I.who === 'player' ? G.player : I.skW ? G.byId[I.skW] : null; if (w) skMis(G, w, 'intr') } } }      // 读到头了还没人断（被晕掉、它死了都不算）
  if (G.opts.noev) return;
  let kind = '';
  for (let i = 0, n = G.ev.length; i < n; i++) {
    const e = G.ev[i]; if (e.sk) continue; e.sk = 1;
    switch (e.k) {
      case 'boom': kind = e.kind || ''; break;
      case 'dmg': if (e.av) { const t = G.byId[e.t]; if (t && t.team === 0 && !(kind === 'cone' && skIsTank(G, t))) skMis(G, t, 'hit') } break;      // 坦克吃首领正面的扇形是本分，不算
      case 'losHit': case 'halfHit': case 'beamHit': case 'galeHit': case 'danceHit': case 'inhaleHit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;
      case 'brandBoom': if (e.n) { const t = G.byId[e.u]; if (t) skMis(G, t, 'hit') } break;      // 带着火没跑开，炸到了旁人
      case 'orbBoom': if (e.hit) { let b = null, bd = 1e9; for (const p of G.party) if (p.alive) { const d = len2(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; b = p } } if (b) skMis(G, b, 'hit') } break;      // 火婴撞到人
      case 'spreadBoom': if (e.bad) skLateMis(G,'spread'); break;
      case 'splitBoom': if (e.n < e.need) skLateMis(G,'split'); break;
      case 'gatherBoom': if (e.n < 7) skLateMis(G,'gather'); break;
      case 'soaked': if (e.n < 3) skLateMis(G); break;
      case 'padBoom': skLateMis(G); break;
      case 'die': { const t = G.byId[e.u]; if (t && t.team === 0) skMis(G, t, 'die') } break;
      /* 黑水玄宫（23_mech4.js）：羽刺、潜渊是地上的圈，上面已经数了；这里是它自己的几样 */
      case 'm4spike': kind = ''; break;
      case 'm4shackleHit': for (const id of e.ids || []) { const t = G.byId[id]; if (t) skMis(G, t, 'hit') } break;      // 锁在一起没拉开
      case 'm4leak': { const b = G.m4 && G.m4.beam; if (b && !b.skB) { b.skB = 1; const t = G.byId[b.by]; if (t) skMis(G, t, 'hit') } } break;      // 药光没人挡：记在派去挡的人头上（一次药光只记一次）
      case 'm4drain': case 'm4pounce': skLateMis(G); break;      // 被迷住的人没人拉、幻身没找到真身：记在正「没反应过来」的人头上
      case 'm7hit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;      /* 天倾墟（23_mech7.js）：抵角冲到了不是坦克的人、站在冲的路上、坠海时没出来、线没做对 */
      /* 幽都狱第二步（乙，23_raid2.js）：撞墙、没躲到羽毛后、脸朝着四目、自号时在读条记在本人头上；喷泥线上人不够、双首齐啄副坦没过来、小鼍爬到了记在正「没反应过来」的人头上 */
      case 'ydWall': case 'ydBurn': case 'ydGazeHit': case 'ydScreamHit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;
      case 'ydSludgeBoom': if (e.n < e.need) skLateMis(G,'sludge'); break;
      case 'ydTwinHit': if (e.tk < 2) skLateMis(G,'twin'); break;
      case 'ydEat': skLateMis(G); break;
    }
  }
}
/* ---------- 换人 ---------- */
/* 把场上一个电脑队友整个换成另一个人。s 是 botSheet 那样的一张表，可以多带：skill（水平）、gear（{look, eq} 一身装备）、soc（癸的模拟玩家序号）、il（装等，只给界面看）。
   同一个单位对象：id、在 G.party 里的位置、HUD 的格子、G.tank / G.tanks / G.heals 里的引用都不变 */
function crewSet(G, u, s) {
  khResetPaths(G,u);
  khOrReset(G,u);
  khSuReset(G,u);
  u.khSuVeils=null;
  u.khBurst=null;
  // 新人复用旧 id 时同步移除上一人的技能来源与护盾吸收，不能等新人第一次施法再清。
  if(G.led)delete G.led.m[u.id];
  const C = CLS[s.cls];
  if (u.meetSpec || G.raid) { u.meetSpec = null; u.tree = s.tree }
  if (G.raid) { u.khCrewStyle = null; u.khCrewXP = null; u.rep = s.rep }
  Object.assign(u, { cls: s.cls, name: s.name, lv: s.lv, race: s.race || 'human', fac: s.fac || u.fac, gear: s.gear || null, r: C.r, spd: C.spd * (1 + (s.spdK || 0)), hp: s.hpMax, hpMax: s.hpMax, armor: s.armor, crit: s.crit, pow: s.pow, thr: C.thr,
    res: C.res ? (C.res.start === 0 ? 0 : C.res.max) : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen * (1 + (s.regenK || 0)) : 0, rageK: 1 + (s.rageK || 0), sk: s.sk.slice(), mods: s.mods || {}, flags: s.flags || {}, pot: 0,
    cds: {}, gcd: 0, cast: null, queue: null, buffs: [], shield: 0, stk: null, cp: 0, hot: 0, steady: 0, dash: null, swing: null, stun: 0, act: '', actT: 9, target: 0, ftarget: 0, chase: null, pick: 0,
    dmg: 0, heal: 0, taken: 0, mis: null, skill: s.skill, skp: null, soc: s.soc, il: s.il, alive: true, deadT: 0 });
  heroExtra(G, u, s);
  u.ai.goal = null; u.ai.dz = 0; u.ai.sk = null; u.ai.walkIn = null; u.ai.flee = null;
  return u;
}
/* 入口：团本大地图以后可以在 G.door 写复活点 / 入口；没写就是场地南边正中 */
function crewDoor(G) { if (G.door) return G.door; const B = G.bounds; return B.t === 'c' ? { x: 0, y: B.r - 36 } : { x: 0, y: B.h / 2 - 36 } }
/* 新来的人从入口跑进来，跑到队伍边上（不在打的时候；打起来就直接上） */
function crewEnter(G, u) {
  const D = crewDoor(G); let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p !== u && p.alive) { cx += p.x; cy += p.y; n++ }
  u.x = u.px = D.x; u.y = u.py = D.y; u.face = -PI / 2; clampB(G, u); u.px = u.x; u.py = u.y;
  if (n) { const g = { x: cx / n + (u.id % 3 - 1) * 40, y: cy / n + 46, r: u.r }; clampB(G, g); u.ai.walkIn = { x: g.x, y: g.y } }
  return u;
}

