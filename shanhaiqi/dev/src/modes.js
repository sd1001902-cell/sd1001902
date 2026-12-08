/* ================= 三个能一直玩的玩法：讨伐凶神、演武场、山海游 ================= */
/* ---------- 讨伐凶神：每天一只，打不死，看打掉几条命 ---------- */
const RAID_BOSS = ['xiangliu', 'xingtian', 'chiyou', 'gonggong', 'tianwu', 'bashe', 'leishen'], RAID_TRY = 2, RAID_OPEN = 30;
const RAID_T = [1, 3, 6, 9, 12, 15, 18, 21, 25, 29];   // 打掉几条命算到第几档
const RAID_R = [[0, 10, 0], [1, 15, 0], [0, 20, 2], [1, 30, 0], [0, 40, 3], [1, 50, 0], [0, 65, 4], [1, 80, 5], [0, 100, 5], [2, 120, 6]];   // 每一档：灵符、玉屑、御魂几星（0 是不给）
function raidStage() { const k = RAID_BOSS[S.day % RAID_BOSS.length];
  return { raid: 1, boss: 1, lv: 20, title: `讨伐 · ${BK[k].n}`, n: BK[k].n, team: [{ k, row: 0, col: 1, hpx: 4, boss: 1, raid: 1, adv: 1, sl: [1, 1, 1] }], mul: 1, hpx: 1, maxTurn: 120 }; }
const raidScore = B => { const u = B.units.find(x => x.raid); return (u.f.lives || 0) + Math.max(0, Math.min(.99, 1 - u.hp / u.maxhp)); };
function winRaid(score) { const R = S.raid; R.left--; R.best = Math.max(R.best, score); const t1 = RAID_T.filter(x => x <= Math.floor(score)).length, out = { exp: 0, fu: 0, yu: 0, hun: 0, mats: {}, souls: [], score, t0: R.got, t1 };
  for (let t = R.got; t < t1; t++) { const [fu, yu, st] = RAID_R[t]; out.fu += fu; out.yu += yu; if (st) out.souls.push(...dropSouls(1, st, st)); } R.got = Math.max(R.got, t1); S.fu += out.fu; S.yu += out.yu; out.exp = Math.round(expOld(lvOldMain(Math.min(149, S.main))) * .1); out.ups = addExp(out.exp); save3(); return out; }
function chalRaid() { const st = raidStage(), R = S.raid, k = st.team[0].k;
  return `${chBan('raid', '讨伐凶神', `今天是${BK[k].n} · 还能打 ${R.left} 次`, `${R.best ? Math.floor(R.best * 10) / 10 : 0}<s>条命</s>`)}
    <div class="tip l">它打不死：打空一条命再来一条，下手更重。一共 ${st.maxTurn} 手，看你打掉几条。</div>
    <div class="acts"><button class="btn" data-card="${k}">看它的本事</button><button class="btn red" data-a="raid" ${R.left > 0 ? '' : 'disabled'}>${R.left > 0 ? '去讨伐' : '明天再来'}</button></div>
    <div class="rpb"><div><i style="width:${Math.min(100, R.best / RAID_T[9] * 100)}%"></i>${RAID_T.map(n => `<s class="${R.best >= n ? 'on' : ''}" style="left:${n / RAID_T[9] * 100}%"></s>`).join('')}</div><small>${RAID_T.find(n => n > R.best) ? `今天最好 ${Math.floor(R.best * 10) / 10} 条，再打掉 ${Math.ceil((RAID_T.find(n => n > R.best) - R.best) * 10) / 10} 条到下一档` : '十档都拿到了'}</small></div>
    <div class="rdt">${RAID_T.map((n, t) => `<span class="${t < R.got ? 'on' : ''}"><b>${n} 条</b><small>${RAID_R[t][0] ? `<img src="${iconURL('fu')}" alt="灵符">${RAID_R[t][0]}` : ''}<img src="${iconURL('yu')}" alt="玉屑">${RAID_R[t][1]}${RAID_R[t][2] ? `<br><img src="${iconURL('sou')}" alt="御魂">${RAID_R[t][2]}★` : ''}</small></span>`).join('')}</div>
    <div class="tip" style="margin-top:8px">每天换一只凶神。奖励按当天打得最好的那一次算，每一档当天只给一次。</div>`; }

/* ---------- 演武场：跟别的契主的阵容打，按积分排段位 ---------- */
const ARENA_OPEN = 40, ARENA_TRY = 5, ARENA_T = [0, 1150, 1400, 1650, 1900, 2150, 2450], ARENA_N = ['初契', '行山', '涉海', '登云', '御风', '凌霄', '山海主'];
const arenaTier = r => ARENA_T.filter(x => x <= r).length - 1;
const AR_N1 = ['青丘', '招摇', '昆仑', '汤谷', '不周', '轩辕', '流沙', '赤水', '大荒', '钟山', '丹穴', '弱水', '雷泽', '洞庭', '姑射', '蓬莱'], AR_N2 = ['客', '樵夫', '渔人', '巫祝', '行者', '猎户', '牧人', '剑士', '药师', '书生', '守山人', '采玉人'];
function arenaFoe(i) { const A = S.arena, r = rng(A.seed * 97 + i * 13 + 5), R0 = Math.max(750, A.r + [-70, 20, 110][i] + Math.round((r() - .5) * 30)), t = Math.max(0, Math.min(1, (R0 - 850) / 1450));
  const lv = Math.round(5 + 95 * Math.pow(t, 1.3)), adv = Math.min(5, Math.floor(5 * t + .3)), star = Math.max(1, Math.ceil(6 * t)), slv = Math.round(15 * t), rmax = t < .2 ? 1 : t < .45 ? 2 : 3, who = AR_N1[Math.floor(r() * AR_N1.length)] + AR_N2[Math.floor(r() * AR_N2.length)];
  let ks = []; if (t > .4 && r() < .5) ks = PRESETS[Math.floor(r() * PRESETS.length)].team.map(x => x.k);   // 高分段有一半是成套的流派
  else { const pool = POOL3.filter(k => BK[k].r <= rmax && BK[k].r >= rmax - 2); for (const tys of [['dun'], ['zhan', 'dun'], ['zhan', 'xi'], ['she', 'xi'], ['kong', 'she'], ['fu']]) { const L = pool.filter(k => tys.includes(KITS[k].ty) && !ks.includes(k)); if (L.length) ks.push(L[Math.floor(r() * L.length)]); } }
  return { ar: i, lv, R: R0, who, title: `演武 · ${who}`, n: who, team: autoPlace(ks).map(x => ({ ...x, adv, sl: [adv, adv, adv], gear: stdGear(x.k, star, slv) })), mul: R0 > 2300 ? 1 + (R0 - 2300) / 1200 : 1, hpx: 1, gain: 15 + Math.max(-8, Math.min(20, Math.round((R0 - A.r) / 6))) }; }
function endArena(i, win) { const A = S.arena, st = arenaFoe(i), t0 = arenaTier(A.r), out = { exp: 0, fu: 0, yu: 0, hun: 0, mats: {}, souls: [], d: win ? st.gain : -8 };
  A.left--; A.r = Math.max(800, A.r + out.d); A.seed++; const t1 = arenaTier(A.r);
  if (win) { out.fu = 1; out.yu = 20 + t1 * 5; out.exp = Math.round(expOld(lvOldMain(Math.min(149, S.main))) * .08); if (t1 > A.top) { for (let t = A.top + 1; t <= t1; t++) { out.fu += 5 * t; out.souls.push(...dropSouls(2, Math.min(6, t + 1), Math.min(6, t + 2))); } A.top = t1; out.up = t1; } }
  S.fu += out.fu; S.yu += out.yu; out.ups = addExp(out.exp); save3(); return out; }
function chalArena() { const A = S.arena, t = arenaTier(A.r), nx = ARENA_T[t + 1];
  return `${chBan('arena', '演武场', `${ARENA_N[t]}${nx ? ' · 到 ' + nx + ' 分升「' + ARENA_N[t + 1] + '」' : ''} · 今天还能打 ${A.left} 场`, `${A.r}<s>分</s>`)}
    <div class="ald">${ARENA_N.map((n, i) => `<span class="${i < t ? 'on' : i === t ? 'cur' : ''}"><b>${n}</b></span>`).join('')}</div>
    <div class="rpb"><div><i style="width:${nx ? Math.max(0, Math.min(100, (A.r - (t ? ARENA_T[t] : 1000)) / (nx - (t ? ARENA_T[t] : 1000)) * 100)) : 100}%"></i></div><small>${nx ? `${A.r} / ${nx} 分` : '到顶了'}</small></div>
    ${[0, 1, 2].map(i => { const f = arenaFoe(i); return `<button class="stg cur" data-a="arena" data-i="${i}" ${A.left > 0 ? '' : 'disabled'}><i class="no">${['弱', '平', '强'][i]}</i><span><b>${f.who}</b><small>${f.R} 分 · ${f.lv} 级 · 赢了 +${f.gain} 分</small></span><span class="tk">${f.team.map(x => `<img src="${tokenURL3(x.k)}" alt="">`).join('')}</span></button>`; }).join('')}
    <div class="acts" style="margin-top:10px"><button class="btn" data-a="arenanew">换一批对手</button></div>
    <div class="tip" style="margin-top:10px">赢了加分，给灵符和玉屑；输了只扣 8 分。升到新段位送灵符和御魂；每天按段位另发一份（${ARENA_N[t]}：灵符 ${1 + Math.floor(t / 2)}、玉屑 ${30 + 20 * t}）。</div>`; }

/* ---------- 山海游：一趟十二场，气血带着走，每赢一场三选一拿个加持；谁倒下了这一趟就不能再上 ---------- */
const ROGUE_OPEN = 50, ROGUE_N = 12, ROGUE_K = [.7, .75, .8, .95, .85, .9, .95, 1.1, 1, 1.05, 1.1, 1.25];
const ROGUE_M = [.9, 1.65, 1.85, 2.09, 3.74, 4.72, 4.58, 5.44, 5.91, 8.22, 10.58, 9.74, 8.18, 9.29, 10.69];   // 出发时打完了第几章，妖物就按哪一格的倍数。tools/sim9.js rcal 量的：只靠上阵的六只，平均能走到第八九场
const BLESS = { atk: ['锐', '攻击 +15%'], hp: ['厚', '气血上限 +20%'], spd: ['疾', '速度 +8%'], crit: ['狠', '暴击 +12%'], cdmg: ['裂', '暴击伤害 +30%'], def: ['坚', '防御 +30%'], rage: ['怒', '每次放完大招多留 20 怒气'], sh: ['护', '开场身上一层盾，顶气血的一成半'], regen: ['养', '每打赢一场，活着的回一成半气血'], heal: ['愈', '马上：活着的回四成气血'], rev: ['苏', '马上：倒下的都站起来，带四成气血'] };
function rogueNew() { S.rogue = { day: S.day, node: 0, seed: Math.floor(Math.random() * 1e9), hp: {}, bl: [], pick: null, over: 0, team: S.team.map(t => ({ ...t })), p: S.main / 10, lv: S.lv }; save3(); }
const rogueBl = () => { const b = { atk: 0, hp: 0, spd: 0, crit: 0, cdmg: 0, def: 0, rage: 0, sh: 0, regen: 0 }, V = { atk: .15, hp: .2, spd: .08, crit: .12, cdmg: .3, def: .3, rage: 20, sh: .15, regen: .15 }; for (const k of S.rogue.bl) if (k in b) b[k] += V[k]; return b; };
const rogueAlive = k => S.rogue.hp[k] !== 0;
function rogueSpec(t) { const b = rogueBl(), s = spec3(t), g = Object.assign({}, s.gear); g.crit += b.crit; g.cdmg += b.cdmg; g.def += b.def; return Object.assign(s, { gear: g, atkx: 1 + b.atk, hpx: 1 + b.hp, spdx: 1 + b.spd, rage: b.rage, sh0: b.sh, hp0: S.rogue.hp[t.k] ?? 1 }); }
function rogueStage(node) { const G = S.rogue, r = rng(G.seed + node * 131), nc = Math.max(1, Math.min(15, Math.floor(G.p))), C = CH3[Math.floor(r() * nc)], boss = node === ROGUE_N - 1, elite = node === 3 || node === 7, adv = nc - 1 < 9 ? Math.floor((nc - 1) / 3) : nc - 1 < 11 ? 2 : 3;
  const team = (boss ? [{ k: C.boss, row: 0, col: 1, hpx: 2.6, boss: 1 }].concat(back2Of(r, C.mons), flankOf(r, nc > 6 ? 2 : 1, C.mons)) : elite && C.elite ? [{ k: C.elite, row: 0, col: 1, hpx: 2 }].concat(back2Of(r, C.mons), flankOf(r, nc > 6 ? 2 : 1, C.mons)) : foeTeam(pickN(C.mons, node < 4 ? 4 : node < 8 ? 5 : 6, r))).map(t => adv ? Object.assign(t, { adv, sl: [adv, adv, adv] }) : t);
  return { rg: node, boss, elite, lv: G.lv, title: `山海游 · 第${cnNum(node + 1)}场`, n: `第${cnNum(node + 1)}场`, team, mul: ROGUE_M[nc - 1] * ROGUE_K[node], hpx: 1.6, star: starAt(G.p), rew: { yu: 10 + nc * 2 + (elite ? 20 : boss ? 50 : 0), fu: boss ? 2 : elite ? 1 : 0, hun: boss ? 20 : 0, souls: boss ? 2 : elite ? 1 : 0 } }; }
// 一场打完：把每只剩多少血记下来；赢了发奖、出三个加持让挑；输了看还有没有能上的
function endRogue(win, B) { const G = S.rogue, st = rogueStage(G.node), out = { exp: 0, fu: 0, yu: 0, hun: 0, mats: {}, souls: [] };
  for (const u of B.units) if (u.side === 0) G.hp[u.k] = u.alive ? Math.max(.01, Math.min(1, u.hp / u.maxhp)) : 0;
  if (win) { const b = rogueBl(); if (b.regen) for (const k in G.hp) if (G.hp[k] > 0) G.hp[k] = Math.min(1, G.hp[k] + b.regen);
    out.yu = st.rew.yu; out.fu = st.rew.fu; out.hun = st.rew.hun; if (st.rew.souls) out.souls = dropSouls(st.rew.souls, st.star, Math.min(6, st.star + 1)); out.exp = Math.round(expOld(lvOldMain(Math.min(149, S.main))) * .05); S.yu += out.yu; S.fu += out.fu; S.hun += out.hun;
    G.node++; if (G.node >= ROGUE_N) G.over = 2; else { const hurt = Object.values(G.hp).some(v => v > 0 && v < .95), dead = Object.values(G.hp).some(v => v === 0), pool = Object.keys(BLESS).filter(k => (k !== 'heal' || hurt) && (k !== 'rev' || dead)); G.pick = []; while (G.pick.length < 3) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; G.pick.push(k); } } }
  else if (!Object.keys(S.own).some(rogueAlive)) G.over = 1;
  G.team = G.team.filter(t => rogueAlive(t.k)); out.ups = addExp(out.exp); save3(); return out; }
function roguePick(k) { const G = S.rogue; if (!G.pick || !G.pick.includes(k)) return; G.pick = null; if (k === 'heal') { for (const q in G.hp) if (G.hp[q] > 0) G.hp[q] = Math.min(1, G.hp[q] + .4); } else if (k === 'rev') { for (const q in G.hp) if (G.hp[q] === 0) G.hp[q] = .4; } else G.bl.push(k); save3(); }
function openBless() { const G = S.rogue; if (!G || !G.pick) return;
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">挑一个加持 <small>这一趟里一直管用</small></div>${G.pick.map(k => `<button class="stg cur" data-a="bless" data-k="${k}" style="margin-bottom:8px"><i class="no" style="font-size:24px">${BLESS[k][0]}</i><span><b>${BLESS[k][1]}</b><small>${k === 'heal' || k === 'rev' ? '只管这一下' : '已经有 ' + G.bl.filter(q => q === k).length + ' 个，可以叠'}</small></span></button>`).join('')}</div></div>`;
  $('#sheet').classList.add('on'); }
function chalRogue() { const G = S.rogue;
  if (!G || G.day !== S.day) return `${chBan('rogue', '山海游', '每天一趟 · 十二场', '')}<div class="tip l">带着手里所有的异兽走一趟：气血带着走，赢一场挑一个加持，谁倒下了这一趟就不能再上。图上菱形的是精英，最后长角的是首领。</div><div class="acts"><button class="btn red" data-a="roguenew">出发</button></div>`;
  const cnt = {}; for (const k of G.bl) cnt[k] = (cnt[k] || 0) + 1; const st = G.over ? null : rogueStage(G.node), own = Object.keys(S.own), live = own.filter(rogueAlive).length;
  return `${chBan('rogue', '山海游', `${G.over === 2 ? '十二场都走完了' : G.over ? '这一趟到此为止' : '还能上 ' + live + ' / ' + own.length + ' 只'}`, G.over ? '' : `${G.node + 1}<s>/ ${ROGUE_N} 场</s>`)}
    <div class="sob"><p><b>加持</b>　${Object.keys(cnt).length ? Object.keys(cnt).map(k => BLESS[k][1] + (cnt[k] > 1 ? ' ×' + cnt[k] : '')).join('；') : '还没有。赢一场挑一个。'}</p></div>
    ${st ? stgHTML(st, 'rogue', '', 2, `${st.boss ? '首领 · ' + BK[st.team[0].k].n : st.elite ? '精英 · ' + BK[st.team[0].k].n : '妖物'} · 玉屑 +${st.rew.yu}${st.rew.fu ? ' · 灵符 +' + st.rew.fu : ''}${st.rew.souls ? ' · 御魂' : ''}`) : `<div class="tip">${G.over === 2 ? '走完了。明天再来一趟。' : '能上的都倒下了。明天再来一趟。'}</div>`}
    <div class="tip" style="margin-top:10px">气血带着走；倒下的这一趟不能再上，可以换别的异兽顶。明天零点换新的一趟。</div>`; }
