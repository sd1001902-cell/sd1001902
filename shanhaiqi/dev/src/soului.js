/* ================= 御魂的界面：异兽详情里的四个位置、挑一件、看一件、御魂包、相柳之渊 ================= */
let BTAB = 'beast', SFLT = -1, SSET = '', SCTX = null, SBACK = null, SGOT = null;   // 异兽页看哪一半；御魂包按位置筛；SCTX：正在给谁挑哪个位置；SBACK：御魂详情点「返回」回哪儿
// 筛选（用户：御魂太多了，要有筛选）。御魂包里：位置 SFLT、种类 SSET，再加 SQ 的品级、带哪条属性、只看没穿的；给某一只挑的时候另用一套 PQ，换一只、换一格就清掉
let SPICK = null;   // 御魂包「挑着化」：null 是没在挑；挑着的时候是挑上的 id 集合
let SQ = { tier: -1, st: '', free: 0 }, PQ = { set: '', tier: -1, st: '', free: 0 };
const soulPass = (p, Q) => (Q.tier < 0 || soulTier(p.star) === Q.tier) && (!Q.st || p.m === Q.st || p.subs.some(([k]) => k === Q.st)) && (!Q.free || !p.on) && (!Q.set || p.set === Q.set);
const sqTier = (Q, pk) => `<div class="sqr">${[-1, 0, 1, 2, 3].map(t => `<button class="hb${Q.tier === t ? ' on' : ''}" data-a="sq" data-p="${pk}" data-t="${t}"${t >= 0 && Q.tier !== t ? ` style="color:${TIER_C[t]}"` : ''}>${t < 0 ? '全' : RAR_N[t] + '品'}</button>`).join('')}<button class="hb fr${Q.free ? ' on' : ''}" data-a="sq" data-p="${pk}" data-f="1">没穿的</button></div>`;
const sqStat = (Q, pk) => `<div class="sqr">${['', 'atk', 'hp', 'def', 'spd', 'crit', 'cdmg'].map(st => `<button class="hb${Q.st === st ? ' on' : ''}" data-a="sq" data-p="${pk}" data-st="${st}">${st ? STAT_N[st] : '全'}</button>`).join('')}</div>`;
const sqSets = (cur, act, rec) => `<div class="want"><div class="wg w7"><button class="so no${cur ? '' : ' sel'}" data-a="${act}" data-k="" aria-label="不分种类"><b>全</b></button>${SOUL_K.map(k => `<button class="so${cur === k ? ' sel' : ''}${rec && rec.includes(k) ? ' rec' : ''}" data-a="${act}" data-k="${k}" style="--sc:${SOULS[k][2]}" aria-label="只看${SOULS[k][0]}"><b>${SOULS[k][1]}</b></button>`).join('')}</div></div>`;
const pct = v => (v * 100).toFixed(v < .0995 ? 1 : 0).replace(/\.0$/, '') + '%';
const soulName = p => `${SOULS[p.set][0]} · ${SLOT_N[p.slot]}`, tierName = star => `${RAR_N[soulTier(star)]}品${star}星`;
// 一层掉什么品级，写成带颜色的一句：「灵品～仙品（4～5★）」
const dropTxt = ([a, b, ph]) => { const t0 = soulTier(a), t1 = soulTier(b), tag = t => `<em style="color:${TIER_C[t]}">${RAR_N[t]}品</em>`; return a === b ? `${tag(t0)}（${a}★）` : b === 6 ? `${tag(t0)} ${a}★，${Math.round((ph || .32) * 100)}% 出${tag(t1)} 6★` : `${tag(t0)}～${tag(t1)}（${a}～${b}★）`; };
const soulChip = (p, o = {}) => `<button class="so q${soulTier(p.star)}${o.sel ? ' sel' : ''}" data-a="soul" data-id="${p.id}" style="--sc:${SOULS[p.set][2]};--qc:${TIER_C[soulTier(p.star)]}" aria-label="${soulName(p)} ${tierName(p.star)}"><b>${SOULS[p.set][1]}</b><i>${RAR_N[soulTier(p.star)]}${p.star}★</i><u>${SLOT_N[p.slot]}</u>${p.lv ? `<em>+${p.lv}</em>` : ''}${o.who && p.on ? `<img src="${tokenURL3(p.on)}" alt="">` : ''}</button>`;
// 圆牌本身，不带点击（放进别的按钮里用）
const soulFace = (p, o = {}) => `<span class="so q${soulTier(p.star)}" style="--sc:${SOULS[p.set][2]};--qc:${TIER_C[soulTier(p.star)]}"><b>${SOULS[p.set][1]}</b><i>${RAR_N[soulTier(p.star)]}${p.star}★</i><u>${SLOT_N[p.slot]}</u>${p.lv ? `<em>+${p.lv}</em>` : ''}${o.who && p.on ? `<img src="${tokenURL3(p.on)}" alt="">` : ''}</span>`;
// 一件御魂连属性一起摆出来：左边圆牌，右边名字、主属性、两条副属性，不用点进去就看得见。attr 是按钮上带的 data-…；不给就只是摆着看
const soulCard = (p, attr, o = {}) => `<${attr ? 'button' : 'div'} class="sc${o.cur ? ' cur' : ''}${o.pk ? ' pk' + o.pk : ''}" ${attr || ''} style="--qc:${TIER_C[soulTier(p.star)]}" aria-label="${soulName(p)} ${tierName(p.star)}">${soulFace(p, o)}<span><b>${SOULS[p.set][0]}<s>${RAR_N[soulTier(p.star)]}品</s></b><u>${STAT_N[p.m]} +${pct(soulMain(p))}</u>${p.subs.map(([k, v]) => `<small>${STAT_N[k]} +${pct(v)}</small>`).join('')}</span></${attr ? 'button' : 'div'}>`;
const soulLine = p => `${STAT_N[p.m]} +${pct(soulMain(p))}　` + p.subs.map(([k, v]) => `${STAT_N[k]} +${pct(v)}`).join('　');
const set2 = s => `${STAT_N[SOULS[s][3][0]]} +${pct(SOULS[s][3][1])}`;
// 异兽详情里那一块：四个位置连属性、一键配、四件合起来加了多少、现在吃到的套装
function soulBlock(k) {
  if (S.main < SOUL_OPEN) return '';
  const mine = [0, 1, 2, 3].map(sl => S.souls.find(p => p.on === k && p.slot === sl)), cnt = {}; for (const p of mine) if (p) cnt[p.set] = (cnt[p.set] || 0) + 1;
  const eff = Object.keys(cnt).filter(s => cnt[s] >= 2).map(s => cnt[s] >= 4 ? `<b>${SOULS[s][0]}四件</b>　${set2(s)}；${SOULS[s][4]}` : `<b>${SOULS[s][0]}两件</b>　${set2(s)}`).join('<br>') || '同一种穿两件加属性，穿满四件出套装效果。',
    tot = gearOf(k), sum = ['atk', 'hp', 'def', 'spd', 'crit', 'cdmg'].filter(st => tot[st] > 0).map(st => `${STAT_N[st]} +${pct(tot[st])}`).join('　');
  return `<div class="sob"><div class="sos"><b>御魂</b><small>点一格：换、强化</small><button class="hb" data-a="soulauto" data-k="${k}">一键配</button></div>
    <div class="scg">${mine.map((p, sl) => p ? soulCard(p, `data-a="soulslot" data-k="${k}" data-s="${sl}"`) : `<button class="sc no" data-a="soulslot" data-k="${k}" data-s="${sl}" aria-label="第${SLOT_N[sl]}位空着"><span class="so no"><b>+</b><u>${SLOT_N[sl]}</u></span><span><b>空着</b><small>主属性：${SLOT_MAIN[sl].map(st => STAT_N[st]).join('、')}</small></span></button>`).join('')}</div>
    ${sum ? `<p class="sum">合计（连套装）　${sum}</p>` : ''}<p>${eff}</p></div>`;
}
// 给某一只挑某个位置的御魂
function openSoulPick(k, slot) {
  SCTX = { k, slot }; const all = S.souls.filter(p => p.slot === slot), L = all.filter(p => soulPass(p, PQ)).sort((a, b) => (b.on === k) - (a.on === k) || soulScore(b, k) - soulScore(a, k)), flt = PQ.set || PQ.tier >= 0 || PQ.st || PQ.free;
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">${BK[k].n} · 第${SLOT_N[slot]}位${SLOT_MAIN[slot].length === 1 ? ` <small>主属性：${STAT_N[SLOT_MAIN[slot][0]]}</small>` : ''}</div>
    ${all.length ? sqSets(PQ.set, 'pset', roleSet(k)) + sqTier(PQ, 1) + (slot === 3 || PQ.st ? sqStat(PQ, 1) : '') + `<div class="sqn">${flt ? '筛出' : '共'} ${L.length} 件${L.length > 60 ? '，先列前 60 件' : ''}<span>带金点的种类最合适${BK[k].n}</span></div>` : ''}
    ${L.length ? `<div class="lands">${L.slice(0, 60).map(p => `<div class="land sor${p.on === k ? ' cur' : ''}">${soulChip(p)}<span><b>${SOULS[p.set][0]}<s style="color:${TIER_C[soulTier(p.star)]}">${RAR_N[soulTier(p.star)]}品</s>${p.on && p.on !== k ? `<small>${BK[p.on].n}穿着</small>` : ''}</b><u>${STAT_N[p.m]} +${pct(soulMain(p))}</u><small>${p.subs.map(([s2, v]) => `<i>${STAT_N[s2]} +${pct(v)}</i>`).join('')}</small></span>${p.on === k ? `<button class="hb" data-a="souloff" data-id="${p.id}">卸下</button>` : `<button class="hb on" data-a="soulwear" data-id="${p.id}" data-k="${k}">穿上</button>`}</div>`).join('')}</div><div class="tip" style="margin-top:8px">排在前面的更合适${BK[k].n}。点左边的圆牌看细的、去强化。</div>` : `<div class="tip">${all.length ? '照这样筛，一件也没有。把上面的筛选放宽一点。' : '这个位置还没有御魂。去「挑战」里的相柳之渊打。'}</div>`}
    </div><button class="x" data-a="soulback">返回</button></div>`;
  $('#sheet').classList.add('on'); SBACK = () => openCard(k);
}
// 看一件：属性、套装、强化、穿脱、化掉
function openSoul(id, back) {
  const p = S.souls.find(q => q.id === id); if (!p) return; if (back) SBACK = back; const n3 = Math.min(SOUL_LV, (Math.floor(p.lv / SUB_STEP) + 1) * SUB_STEP), costTo = to => { let s = 0; for (let l = p.lv; l < to; l++) s += soulCost({ ...p, lv: l }); return s; }, so = SOULS[p.set], k = SCTX && SCTX.slot === p.slot ? SCTX.k : null, cost = soulCost(p), full = p.lv >= SOUL_LV;
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="sod">${soulChip(p).replace('data-a="soul"', '')}<div><h2>${soulName(p)}</h2><div class="py"><em style="color:${TIER_C[soulTier(p.star)]}">${RAR_N[soulTier(p.star)]}品</em>　${'★'.repeat(p.star)}${'☆'.repeat(6 - p.star)}　强化 ${p.lv} / ${SOUL_LV}</div><p>${so[5]}</p></div></div>
    <div class="st3 s3"><span>主 · ${STAT_N[p.m]}<b>+${pct(soulMain(p))}</b></span>${p.subs.map(([s, v]) => `<span>${STAT_N[s]}<b>+${pct(v)}</b></span>`).join('')}${Array.from({ length: SUB_MAX - p.subs.length }, () => '<span class="no">还没出<b>—</b></span>').join('')}</div>
    <div class="tip l">品级照星数分：一二星凡品、三四星灵品、五星仙品、六星神品。品级越高，主属性和每条副属性都越高。</div><div class="mv"><i class="tl">两件</i><div><p>${set2(p.set)}</p></div></div><div class="mv"><i class="tl">四件</i><div><p>${so[4]}</p></div></div>
    <div class="mv"><div><b>强化</b><p>${full ? '已经强化到顶了。' : `主属性每级都涨。每满三级：副属性不满四条就多出一条新的，满了就随机一条再涨一截。${p.lv % SUB_STEP === SUB_STEP - 1 ? '下一级就到' : '再 ' + (SUB_STEP - p.lv % SUB_STEP) + ' 级到'}：${p.subs.length < SUB_MAX ? '多一条新的副属性' : '随机一条副属性再涨'}。玉屑不够强到头的，够强几级强几级。手里有玉屑 ${S.yu}。`}</p></div></div>${full ? '' : `<div class="ups"><button class="hb up" data-a="soulup" data-id="${p.id}" data-n="1" ${S.yu >= cost ? '' : 'disabled'}>强化一级<small>玉屑 ${cost}</small></button>${n3 - p.lv > 1 ? `<button class="hb up" data-a="soulup" data-id="${p.id}" data-n="${n3 - p.lv}" ${S.yu >= cost ? '' : 'disabled'}>强到 +${n3}<small>玉屑 ${costTo(n3)}</small></button>` : ''}${SOUL_LV > n3 || n3 - p.lv === 1 && SOUL_LV > p.lv + 1 ? `<button class="hb up" data-a="soulup" data-id="${p.id}" data-n="${SOUL_LV - p.lv}" ${S.yu >= cost ? '' : 'disabled'}>一键强满<small>玉屑 ${costTo(SOUL_LV)}</small></button>` : ''}</div>`}
    <div class="mv"><div><b>${p.on ? BK[p.on].n + '穿着' : '没人穿'}</b><p>${p.on ? '卸下来才能化掉。' : `化掉还 ${soulWorth(p)} 玉屑。`}</p></div>${k && p.on !== k ? `<button class="hb on" data-a="soulwear" data-id="${p.id}" data-k="${k}">给${BK[k].n}穿</button>` : ''}${p.on ? `<button class="hb" data-a="souloff" data-id="${p.id}">卸下</button>` : `<button class="hb" data-a="soulbreak" data-id="${p.id}">化掉</button>`}</div>
    </div><button class="x" data-a="soulback">返回</button></div>`;
  $('#sheet').classList.add('on');
}
// 一批御魂摆出来看：扫荡得的、开御魂送的
function showSouls(L, title, extra) { SGOT = { L, title, extra }; L = L.filter(p => S.souls.includes(p)); SCTX = null;
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">${title} <small>${extra || ''}</small></div><div class="scg">${L.map(p => soulCard(p, `data-a="soul" data-id="${p.id}"`)).join('')}</div><div class="tip">点一件能强化。穿戴在「异兽」里点开一只来配。</div></div><button class="x" data-a="close">收下</button></div>`;
  $('#sheet').classList.add('on'); SBACK = null; }
function openBulk() {
  const rows = [[1, '一星'], [2, '凡品（一、二星）'], [4, '灵品及以下（到四星）'], [5, '仙品及以下（到五星）']].map(([s, n]) => { const L = S.souls.filter(p => !p.on && !p.lv && p.star <= s), y = L.reduce((a, p) => a + soulWorth(p), 0); return `<div class="mv"><div><b>${n}</b><p>没穿、没强化过的 ${L.length} 件，化掉还 ${y} 玉屑</p></div><button class="hb" data-a="soulbulkdo" data-s="${s}" ${L.length ? '' : 'disabled'}>化掉</button></div>`; }).join('');
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">化掉品级低的 <small>穿着的、强化过的不会动</small></div>${rows}</div><button class="x" data-a="close">合上</button></div>`; $('#sheet').classList.add('on');
}
const beastSeg = () => S.main >= SOUL_OPEN ? `<div class="seg">${[['beast', '异兽'], ['soul', '御魂']].map(([k, n]) => `<button class="hb${BTAB === k ? ' on' : ''}" data-a="btab" data-k="${k}">${n}</button>`).join('')}</div>` : '';
function pageSouls(m) {
  const L = S.souls.filter(p => (SFLT < 0 || p.slot === SFLT) && (!SSET || p.set === SSET) && soulPass(p, SQ)).sort((a, b) => b.star - a.star || b.lv - a.lv || (a.set < b.set ? -1 : a.set > b.set ? 1 : 0) || a.slot - b.slot);
  m.innerHTML = `<div class="page">${beastSeg()}<div class="h1">御魂 <small>${S.souls.length} / ${SOUL_CAP} 件 · 玉屑 ${S.yu}</small></div>
    <div class="seg">${[-1, 0, 1, 2, 3].map(i => `<button class="hb${SFLT === i ? ' on' : ''}" data-a="sflt" data-i="${i}">${i < 0 ? '全部' : SLOT_N[i]}</button>`).join('')}</div>
    ${sqTier(SQ, 0)}${sqSets(SSET, 'sset')}${sqStat(SQ, 0)}
    ${SSET ? `<div class="sob"><p><b>${SOULS[SSET][0]}</b>　两件：${set2(SSET)}<br>四件：${SOULS[SSET][4]}</p></div>` : ''}
    ${S.souls.length ? `<div class="sqn">${SFLT >= 0 || SSET || SQ.tier >= 0 || SQ.st || SQ.free ? '筛出' : '共'} ${L.length} 件<span class="g"></span>${SFLT >= 0 || SSET || SQ.tier >= 0 || SQ.st || SQ.free ? '<button class="hb" data-a="sqclear">清掉筛选</button>' : ''}${SPICK ? '<button class="hb" data-a="soulbulk">化掉低品</button>' : '<button class="hb" data-a="soulteam">上阵的一键配</button><button class="hb" data-a="spkon">挑着化</button>'}</div>` : ''}
    ${SPICK && L.length ? '<div class="tip spkt">点一件挑上，再点一下放下；上面的筛选照样能用，「全挑」挑的是筛出来的这些里没穿、没强化过的。</div>' : ''}
    ${L.length ? `<div class="scg">${L.map(p => SPICK ? soulCard(p, `data-a="spk" data-id="${p.id}"`, { who: 1, pk: p.on ? 'no' : SPICK.has(p.id) ? 1 : '' }) : soulCard(p, `data-a="soul" data-id="${p.id}"`, { who: 1 })).join('')}</div>` : `<div class="tip">${S.souls.length ? '照这样筛，一件也没有。' : '还没有御魂。去「挑战」里的相柳之渊打。'}</div>`}
    <div class="tip" style="margin-top:10px">每一件右边第一行是主属性，下面几行是副属性（强化每满三级多一条，最多四条）；圆牌外圈的颜色和底下的字是品级和星，左上是位置，右上是强化到几。点一件进去强化、化掉。</div></div>${SPICK ? `<div class="spkb">${spkBar()}</div>` : ''}`;
}
// 挑着化：底下那一条
const spkList = () => S.souls.filter(p => SPICK.has(p.id) && !p.on);
function spkBar() { const L = spkList(), y = L.reduce((a, p) => a + soulWorth(p), 0), n6 = L.filter(p => p.star >= 6).length, nl = L.filter(p => p.lv).length;
  return `<button class="hb" data-a="spkoff">不挑了</button><span>挑了 <b>${L.length}</b> 件${n6 ? `，六星 ${n6}` : ''}${nl ? `，强化过的 ${nl}` : ''}<br>化掉还 <b>${y}</b> 玉屑</span><button class="hb" data-a="spkall">全挑</button><button class="hb on" data-a="spkgo"${L.length ? '' : ' disabled'}>化掉</button>`; }
// 筛出来的这些（和页面上摆的一样）
const spkShown = () => S.souls.filter(p => (SFLT < 0 || p.slot === SFLT) && (!SSET || p.set === SSET) && soulPass(p, SQ));
// 有上阵的异兽空着位置、包里又正好有能穿的
const soulHint = () => S.main >= SOUL_OPEN && S.team.some(t => [0, 1, 2, 3].some(sl => !S.souls.some(p => p.on === t.k && p.slot === sl) && S.souls.some(p => !p.on && p.slot === sl)));
// 挑战里的相柳之渊
function chalSoul() {
  const top = S.soulF, w = S.soulWant, fs = []; for (let f = Math.max(0, Math.min(top, SOUL_FN - 1) - 2); f <= Math.min(SOUL_FN - 1, top); f++) fs.push(f);
  return `${chBan('soul', '相柳之渊', `层越高，掉的品级越高`, `${S.stry}<s>次</s>`)}
    <div class="want"><span>求</span><div class="wg">${SOUL_K.map(k => `<button class="so${w === k ? ' sel' : ''}" data-a="soulwant" data-k="${k}" style="--sc:${SOULS[k][2]}" aria-label="求${SOULS[k][0]}"><b>${SOULS[k][1]}</b></button>`).join('')}</div></div>
    <div class="sob"><p><b>${SOULS[w][0]}</b>　两件：${set2(w)}<br>四件：${SOULS[w][4]}</p></div>
    <div class="lands">${fs.map(f => { const st = soulStage(f), done = f < top, can = S.main >= soulOpenAt(f); return `<div class="land"><i style="background:var(--zhuD)">${cnNum(f + 1)}</i><span><b>第${cnNum(f + 1)}层</b><small>${can ? `掉 ${dropTxt(st.star)} · 玉屑 ${st.yu}` : `主线打过「${mainStage(soulOpenAt(f) - 1).code}」以后开`}</small></span>${done ? `<button class="hb" data-a="soulsweep" data-fl="${f}" data-n="1" ${S.stry > 0 ? '' : 'disabled'}>扫荡</button><button class="hb" data-a="soulsweep" data-fl="${f}" data-n="10" ${S.stry > 0 ? '' : 'disabled'}>十次</button>` : `<button class="hb on" data-a="soulgo" data-fl="${f}" ${can && S.stry > 0 ? '' : 'disabled'}>${can ? '打' : '未开'}</button>`}</div>`; }).join('')}</div>
    <div class="tip" style="margin-top:8px">层数越高，掉的品级越高：<em style="color:${TIER_C[0]}">一到三层凡品</em>，<em style="color:${TIER_C[1]}">三到七层灵品</em>，<em style="color:${TIER_C[2]}">七到十层仙品</em>；<em style="color:${TIER_C[3]}">神品（六星）</em>只有九层、十层有机会出：九层两成，十层四成。每次掉两件：一件必是你求的那一种，另一件随缘。打过的层可以直接扫荡。</div>`;
}
function sweepSoul(f, n) { const got = []; let yu = 0, c = 0; while (c < n && S.stry > 0) { const o = winSoul(f); if (!o) break; got.push(...o.souls); yu += o.yu; c++; } return c ? { got, yu, c } : null; }
// 第一次开御魂：送八件，说两句。老存档是按进度补发的，也说一声
function soulIntro() {
  if (S.main < SOUL_OPEN || BZ || $('#bt').classList.contains('on') || $('#sheet').classList.contains('on') || !S.seen.intro) return;
  if (S.soulNew) { delete S.soulNew; S.soulGift = 1; save3(); return say(['这一版起，等级只涨一点点气力了，往后靠的是「御魂」。', '《山海经》里的丹粟、文玉、瑾瑜、祝余……每只异兽能佩四件：同一种佩两件加属性，佩满四件出套装的本事。', '按你现在的进度，已经给上阵的几只各补了一套。去「异兽」里点开一只看看；想要更好的，去「挑战」打相柳之渊。']); }
  if (!S.soulGift) { const got = soulGift(); say(['西山经走完了。往后的妖物，光靠等级压不住。', '山里的丹粟、玉石、草木，都能佩在异兽身上，这叫「御魂」，一共十二种。每只四个位置：同一种佩两件加属性，佩满四件出套装的本事。', '先送你八件：一套丹粟给打手，一套瑾瑜给顶在前面的。去「异兽」里点开一只，点「一键配」。'], () => showSouls(got, '御魂开了', '送八件一星 · 玉屑 +200')); }
}
