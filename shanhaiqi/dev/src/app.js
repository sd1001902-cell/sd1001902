/* ================= 页面：山海图、异兽、召唤、主线、挑战、布阵、卡详情、设置 ================= */
let TAB = 'home', SEL = null, BZ = null, CHV = 0, AUTO = null, AUTOT = 0;   // AUTO：自动爬塔（不周山）、自动下潜（归墟）这一趟的账：{ mode, n 爬了几层, fu, yu, souls, exp, skip 一路跳过, stop 这层打完就停 }
const inRogue = () => !!BZ && BZ.mode === 'rogue', TM = () => inRogue() ? S.rogue.team : S.team, setTM = t => { if (inRogue()) S.rogue.team = t; else S.team = t; };   // 山海游用自己的一套阵，不动平时的      // BZ：正在排阵准备打的那一关 {mode, st}
const $ = s => document.querySelector(s);
const saveYB = () => save3();                           // fight3.js 里改了设置会叫它
function toast(t, ms) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms || Math.min(7000, Math.max(2200, t.length * 75))); }   // 字多的多停一会儿
const dots = n => '●'.repeat(n) + '○'.repeat(G3.advMax - n);
const matsTxt = m => Object.keys(m || {}).map(k => `${MAT_N[k]} +${m[k]}`).join('　'), rareTxt = m => Object.keys(m || {}).map(k => `${RARE_N[k]} +${m[k]}`).join('　');

function renderTop() { $('#top').innerHTML = `<div class="lv"><span class="seal">契</span><div><b>契主</b> <small>${S.lv} 级</small><div class="bar"><i style="width:${Math.min(100, S.exp / G3.expNeed(S.lv) * 100)}%"></i></div></div></div><span class="res"><i class="f">符</i>${S.fu}</span><span class="res"><i class="s">魂</i>${S.hun}</span><button class="gear md" data-a="mode" aria-label="换模式">换</button><button class="gear" data-a="set" aria-label="设置">设</button>`; }
function renderTabs() { const red = { home: idlePending().exp > 30, beast: Object.keys(S.own).some(canAdv) || soulHint(), gacha: S.free > 0 || S.fu >= 10, chal: CH_MODES.some(x => S.main >= x[4] && x[5]()) };
  $('#tabs').innerHTML = [['home', '居', '山海图'], ['beast', '兽', '异兽'], ['gacha', '召', '召唤'], ['main', '征', '主线'], ['chal', '塔', '挑战']].map(([k, ch, n]) => `<button data-tab="${k}" class="${TAB === k && !BZ ? 'on' : ''}"><b>${ch}</b>${n}${red[k] ? '<i class="dot"></i>' : ''}</button>`).join(''); }
let MUS = null;   // 战斗里放哪一段
function tune() { const fight = $('#bt').classList.contains('on') && MUS; SND.music(fight ? MUS : TAB === 'gacha' && !BZ ? 'gacha' : 'home'); if (!fight) SND.pre(BZ && BZ.st && (BZ.st.hell || BZ.st.env) ? 'hell' : BZ && BZ.st && BZ.st.team && BZ.st.team.some(s => s.boss) ? 'boss' : 'battle'); }   // 不在战斗里：把下一场要放的曲子先备好
function render() { daily3(); if (S.signT) { S.signT = 0; save3(); const at = S.arenaT; S.arenaT = 0; setTimeout(() => toast(`新的一天：签到灵符 +${G3.signFu}${at ? '，演武场段位奖励也发了' : ''}，悬赏换了三张新榜`), 400); } tune(); renderTop(); renderTabs(); const m = $('#main'); if (BZ) pageBZ(m); else ({ home: pageHome, beast: pageBeast, gacha: pageGacha, main: pageMain, chal: pageChal })[TAB](m); setTimeout(soulIntro, 80); }

/* ---------- 山海图 ---------- */
// 今日：每天能做的事一屏看完——剩多少、点了直接去、能扫的直接扫
function todayList() {
  const p = idlePending(), L = [{ k: 'idle', n: '挂机', img: iconURL('ding'), t: p.h < .02 ? '刚收过' : '攒了' + fmtDur(p.h * 3600), todo: p.h >= 1, act: ['tdidle', '收'] }, { k: 'free', n: '免费抽', img: iconURL('fu'), t: S.free ? `还有 ${S.free} 次` : '今天的抽过了', todo: S.free > 0, go: 'gacha' }];
  const add = (k, t, todo, sw) => { const M = CH_MODES.find(x => x[0] === k); if (S.main >= M[4]) L.push({ k, n: M[2], img: SCN3.url(k, 96, 72, chArt[k]()), t, todo, go: k, sw }); };
  add('bounty', S.bounty.some(x => !x) ? `还有 ${S.bounty.filter(x => !x).length} 张榜` : '三张都揭了', S.bounty.some(x => !x));
  add('raid', S.raid.left > 0 ? `还能打 ${S.raid.left} 次` : '今天打完了', S.raid.left > 0);
  add('arena', S.arena.left > 0 ? `还能打 ${S.arena.left} 场` : '今天打完了', S.arena.left > 0);
  { const G = S.rogue, on = G && G.day === S.day; add('rogue', !on ? '还没出发' : G.over ? '这一趟走完了' : `走到第 ${G.node + 1} / ${ROGUE_N} 场`, !on || !G.over); }
  add('soul', S.stry > 0 ? `还剩 ${S.stry} 次${S.soulF ? '，扫第' + cnNum(Math.min(SOUL_FN, S.soulF)) + '层' : ''}` : '今天的次数用完了', S.stry > 0, S.stry > 0 && S.soulF > 0);
  add('land', S.tries > 0 ? `还剩 ${S.tries} 次` : '今天的次数用完了', S.tries > 0, S.tries > 0 && MAT_K.some(mk => S.land[mk] > 0));
  return L;
}
// 扫秘境：剩下的次数一次一次扫，每次扫手里最缺的那种材料
function sweepLands() { const mats = {}, rare = {}; let n = 0, exp = 0; while (S.tries > 0) { const L = MAT_K.filter(mk => S.land[mk] > 0), HL = L.filter(mk => S.hell[mk] > 0); if (!L.length) break; const mk = HL.length ? HL.reduce((a, b) => S.rare[a] <= S.rare[b] ? a : b) : L.reduce((a, b) => S.mats[a] <= S.mats[b] ? a : b), o = sweepLand(mk); if (!o) break; n++; exp += o.exp; for (const q in o.mats) mats[q] = (mats[q] || 0) + o.mats[q]; for (const q in o.rare || {}) rare[q] = (rare[q] || 0) + o.rare[q]; } return n ? { n, mats, rare, exp } : null; }   // 打过炼狱的：紧着手里「精」最少的那一处扫
function openToday() {
  const L = todayList(), sw = L.some(x => x.sw) || L[0].todo;
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">今日 <small>零点换新的</small></div>
    <div class="acts ac1" style="margin:0 0 10px"><button class="btn red" data-a="tdall" ${sw ? '' : 'disabled'}>一键收、扫<small>收挂机，秘境和相柳之渊剩下的次数全扫掉</small></button></div>
    ${L.map(x => `<div class="td${x.todo ? '' : ' done'}"><img src="${x.img}" alt=""><span><b>${x.n}</b><small>${x.t}</small></span>${x.sw ? `<button class="hb" data-a="tdsweep" data-k="${x.k}">扫</button>` : ''}${x.act ? `<button class="hb${x.todo ? ' on' : ''}" data-a="${x.act[0]}" ${x.todo || x.k === 'idle' ? '' : 'disabled'}>${x.act[1]}</button>` : `<button class="hb${x.todo ? ' on' : ''}" data-a="tdgo" data-k="${x.go}">去</button>`}</div>`).join('')}
    </div><button class="x" data-a="close">合上</button></div>`;
  $('#sheet').classList.add('on');
}
function pageHome(m) {
  const p = idlePending(), nx = S.main < MAIN_N ? mainStage(S.main) : S.mainH < MAIN_N ? mainHellStage(S.mainH) : null, todo = todayList().filter(x => x.todo).length;
  m.innerHTML = `<div class="home"><div class="scene"><canvas id="homeCv"></canvas><div class="tpw">小队战力<b>${fmt(teamPower())}</b></div><div class="hint">点一只异兽看看</div></div>
    <div class="dock"><button class="tile" data-a="idle"><img src="${iconURL('ding')}" alt=""><span><b>挂机</b><small>${p.h < .02 ? '刚收过' : '攒了' + fmtDur(p.h * 3600)}</small></span>${p.exp > 30 ? '<i class="dot"></i>' : ''}</button>
    <button class="tile" data-a="gofree"><img src="${iconURL('fu')}" alt=""><span><b>免费抽</b><small>${S.free ? '还有 ' + S.free + ' 次' : '明天再来'}</small></span>${S.free ? '<i class="dot"></i>' : ''}</button>
    <button class="tile" data-a="today"><img src="${iconURL('ri')}" alt=""><span><b>今日</b><small>${todo ? '还剩 ' + todo + ' 样' : '都做完了'}</small></span>${todo ? '<i class="dot"></i>' : ''}</button></div>
    <button class="go" data-a="gomain"><b>主线</b><span>${nx ? (nx.hell ? '炼狱 ' : '') + nx.code + ' · ' + nx.n : '炼狱也打完了'}</span></button></div>`;
  HOME3.mount($('#homeCv'), S.team.map(t => t.k), openCard);
}
/* ---------- 异兽 ---------- */
function pageBeast(m) {
  if (BTAB === 'soul' && S.main >= SOUL_OPEN) return pageSouls(m);
  const ks = POOL3.slice().sort((a, b) => (S.own[b] ? 1e9 + power3(b) : BK[b].r) - (S.own[a] ? 1e9 + power3(a) : BK[a].r));
  m.innerHTML = `<div class="page">${beastSeg()}<div class="h1">异兽 <small>收了 ${Object.keys(S.own).length} / ${POOL3.length} · <b class="fanb">凡品图鉴 全队 +${(fanBonus() * 100).toFixed(1).replace(/\.0$/, '')}%</b></small></div><div class="matrow">${MAT_K.map(k => `<span><i style="background:${MAT_C[k]}"></i>${MAT_N[k]} ${S.mats[k]}</span>`).join('')}</div>${HELL_ON && MAT_K.some(k => S.land[k] >= 10 || S.rare[k] > 0) ? `<div class="matrow rr">${MAT_K.map(k => `<span><i style="background:${MAT_C[k]}"></i>${RARE_N[k]} ${S.rare[k]}</span>`).join('')}</div>` : ''}
    <div class="cards">${ks.map(k => { const o = S.own[k]; return `<button class="card r${BK[k].r}${o ? '' : ' no'}" data-card="${k}" style="background-image:url(${cardURL3(k, { aw: o && o.adv >= 5 })})" aria-label="${BK[k].n}">${o ? `<i class="adv">${dots(o.adv)}</i>${canAdv(k) ? '<i class="dot"></i>' : ''}` : '<i class="lk">未得</i>'}</button>`; }).join('')}</div></div>`;
}
// 卡详情里的羁绊：神品——它那一套的五只队友（有的亮着、没有的灰着，点了看那一只）和加多少；队友——它在哪几套里帮哪只神品
function bondHTML(k) {
  if (BONDS[k]) { const B0 = BONDS[k], on = S.team.some(t => t.k === k) ? bondN(k, S.team.map(t => t.k)) : 0; return `<div class="bdb"><div class="sos"><b>羁绊 · ${B0.n}</b><small>${on ? '现在阵上 ' + on + '/5：' + bondTxt(k, on) : '每有一只队友在阵上：' + bondTxt(k, 1)}</small></div><div class="bdm">${B0.mates.map(q => `<button class="bm${S.own[q] ? '' : ' no'}${S.team.some(t => t.k === q) ? ' in' : ''}" data-card="${q}"><img src="${tokenURL3(q)}" alt=""><small>${BK[q].n}</small></button>`).join('')}</div><div class="bdw"><span>通用：陆吾、凤皇、帝江在哪一套里都算队友</span>${BOND_WILD.map(q => `<button class="bm${S.own[q] ? '' : ' no'}${S.team.some(t => t.k === q) ? ' in' : ''}" data-card="${q}"><img src="${tokenURL3(q)}" alt=""><small>${BK[q].n}</small></button>`).join('')}</div></div>`; }
  if (BOND_WILD.includes(k)) { const au = WILD_AURA[k], on = S.team.some(t => t.k === k); return `<div class="bdb"><div class="sos"><b>通用</b><small>放进哪一套流派都算一只队友，核心的羁绊不掉${au[0] || au[1] ? `；它在阵上，全队${au[0] ? '攻击 +' + Math.round(au[0] * 100) + '%' : ''}${au[0] && au[1] ? '、' : ''}${au[1] ? '气血 +' + Math.round(au[1] * 100) + '%' : ''}` : ''}</small></div><div class="bdm">${PRESETS.map(p => `<button class="bm${S.own[p.god] ? '' : ' no'}${on && S.team.some(t => t.k === p.god) ? ' in' : ''}" data-card="${p.god}"><img src="${tokenURL3(p.god)}" alt=""><small>${BK[p.god].n}·${p.n}</small></button>`).join('')}</div></div>`; }
  const L = PRESETS.filter(p => BONDS[p.god].mates.includes(k)); return L.length ? `<div class="bdb"><div class="sos"><b>羁绊</b><small>它在阵上，这几套的核心会变强</small></div><div class="bdm">${L.map(p => `<button class="bm${S.own[p.god] ? '' : ' no'}" data-card="${p.god}"><img src="${tokenURL3(p.god)}" alt=""><small>${BK[p.god].n}·${p.n}</small></button>`).join('')}</div></div>` : '';
}
let CARDY = null;   // 从一只的详情点进御魂再回来，停回原来翻到的地方
function openCard(k) {
  const b = BK[k], kit = KITS[k], ty = TYPES[kit.ty], o = !b.foe && S.own[k], st = gridStats({ k, lv: S.lv, adv: o ? o.adv : 0, gear: o ? gearOf(k) : null }), nd = o && advNeed(k);
  const adv = o ? `<div class="advb"><div class="advi"><b>${ADV_N[o.adv]}</b> <span>${dots(o.adv)}</span><p>${nd ? '下一阶：' + ADV_D[o.adv] : '已经到顶了'}</p>${b.r === 0 ? `<p class="fanp">凡品图鉴：凡品每进一阶，我方全队攻击、气血永久 +0.1%（现在 +${(fanBonus() * 100).toFixed(1).replace(/\.0$/, '')}%）</p>` : ''}${nd ? `<p class="cost">契印 ${o.yin}/${nd.yin}　${MAT_N[nd.mk]} ${S.mats[nd.mk]}/${nd.mat}</p>` : ''}</div>${nd ? `<div class="advbt"><button class="btn red" data-a="adv" data-k="${k}" ${canAdv(k) ? '' : 'disabled'}>进阶</button><button class="hb" data-a="yin" data-k="${k}" ${S.hun >= nd.hun ? '' : 'disabled'}>${nd.hun} 魂换一枚契印</button></div>` : ''}</div>` : b.foe ? '' : '<div class="advb"><div class="advi"><p>还没收到。去召唤，或者打过首领关。</p></div></div>';
  $('#sheet').innerHTML = `<div class="sh"><div class="hd"><div class="card r${b.r}" style="background-image:url(${cardURL3(k, { aw: o && o.adv >= 5 })})"></div><div class="inf"><h2>${b.n}</h2><div class="py">${b.py || (b.foe ? '妖物' : '')}</div>${o ? `<div class="pw">战斗力<b>${fmt(power3(k))}</b></div>` : ''}
    <div class="tags"><span style="background:${ty[2]}">${ty[1]}</span>${b.foe ? '' : `<span class="rr${b.r}">${RAR_N[b.r]}品</span>`}<span>${JING[b.jing] || b.jing}</span></div><div class="jw">${b.yuan}</div></div></div>
    <div class="bd"><div class="st3 s6"><span>气血<b>${fmt(st.hp)}</b></span><span>攻击<b>${fmt(st.atk)}</b></span><span>防御<b>${fmt(st.def)}</b></span><span>速度<b>${st.spd}</b></span><span>暴击<b>${pct(Math.min(1, st.crit))}</b></span><span>暴伤<b>${pct(st.cdmg)}</b></span></div>${adv}${o ? soulBlock(k) : ''}
    ${bondHTML(k)}<div class="mv"><i class="tl">天赋</i><div><b>${kit.tal.n}</b><p>${kit.tal.d}</p></div></div>
    ${kit.mv.map((m, i) => `<div class="mv">${shapeHTML(m.sh)}<div><b>${m.n}</b> <small>${['普攻', '技能 · 冷却 ' + m.cd + ' 回合', '大招 · 开场就能放一次，之后怒气攒满再放'][i]} · ${SHAPES[m.sh]}${o ? ' · ' + o.sl[i] + ' 级' : ''}</small><p>${m.d}</p>${o ? `<p class="lvl">${o.sl[i] ? `现在 ${o.sl[i]} 级：${skillTxt(m, o.sl[i])}` : '还没升过'}${o.sl[i] < G3.slMax ? `　<b>升一级：${skillTxt(m, o.sl[i] + 1)}</b>` : '　已经满级'}${i === 1 && o.adv >= 2 && mvKind(m).length ? '　二阶另加 25%' : ''}${i === 2 && o.adv >= 5 && mvKind(m).length ? '　觉醒另加 30%' : ''}${o.sl[i] < G3.slMax && G3.slRare(o.sl[i]) ? `<br><i class="need${S.rare[b.mat] >= G3.slRare(o.sl[i]) ? '' : ' lo'}">三级往上要${RARE_N[b.mat]}：手里 ${S.rare[b.mat]}，秘境的炼狱掉</i>` : ''}</p>` : ''}</div>${o && o.sl[i] < G3.slMax ? `<button class="hb up" data-a="sk" data-k="${k}" data-i="${i}" ${canSkill(k, i) ? '' : 'disabled'}>升级<small>${MAT_N[b.mat]} ${G3.slCost(o.sl[i])}${G3.slRare(o.sl[i]) ? `<br>${RARE_N[b.mat]} ${G3.slRare(o.sl[i])}` : ''}</small></button>` : ''}</div>`).join('')}</div>
    <button class="x" data-a="close">合上</button></div>`;
  $('#sheet').classList.add('on'); SCTX = null; SBACK = null;
  if (CARDY && CARDY.k === k) { const bd = $('#sheet .bd'); if (bd) bd.scrollTop = CARDY.y; } CARDY = null;
}
function closeSheet() { $('#sheet').classList.remove('on'); $('#sheet').innerHTML = ''; }
// 一段话：点一下往下走
function say(lines, done) { let i = 0; const show = () => { $('#sheet').innerHTML = `<div class="dlg" data-a="saynext"><p>${lines[i]}</p><em>${i < lines.length - 1 ? '点一下继续' : '点一下开始'}</em></div>`; $('#sheet').classList.add('on'); }; say.next = () => { if (++i >= lines.length) { say.next = null; closeSheet(); if (done) done(); } else show(); }; show(); }

/* ---------- 召唤 ---------- */
let GTAB = 'up';
function pageGacha(m) {
  const up = GTAB === 'up' ? upNow() : null, pv = up && (PRESETS.find(p => p.god === up.god) || PRESETS.find(p => p.god === up.xian));
  m.innerHTML = `<div class="gch"><div class="seg"><button class="hb${up ? ' on' : ''}" data-a="gtab" data-k="up">自选</button><button class="hb${up ? '' : ' on'}" data-a="gtab" data-k="std">常驻</button></div>
    <div class="altar"${up ? ' data-a="uppick"' : ''}><canvas id="altCv"></canvas>${up ? `<div class="upt"><b>${BK[up.god].n}</b><i>自选</i></div><button class="hb upc" data-a="uppick">换一只</button><div class="pool"><small>抽到神品，一半是<em>${BK[up.god].n}</em>${S.upMiss ? '（上一只歪了，下一只神品必是它）' : '；歪了的话下一只神品必是它'}<br>抽到仙品，一半是<em>${BK[up.xian].n}</em>${pv ? `；「${pv.n}」这一套的队友也更容易出` : ''}</small></div>` : `<div class="pool"><small>神品只有${cnNum(CORES.length)}只 · 每抽百分之一</small><b>${CORES.map(k => BK[k].n).join('　')}</b></div>`}</div>
    <div class="rates">凡 69%　灵 25%　仙 5%　神 1%${up ? '（和常驻一样，保底通用）' : ''}<br>再 ${G3.pity10 - S.pity[0]} 抽必出灵以上　再 ${G3.pity60 - S.pity[1]} 抽必出仙以上　再 ${G3.pityGod - (S.pity[2] || 0)} 抽必出神<br>抽到重复的变成契印，用来进阶　<button class="hb" data-a="hun2fu" ${S.hun >= G3.hunFu ? '' : 'disabled'}>${G3.hunFu} 兽魂换 1 张符</button></div>
    <div class="acts">${S.free ? `<button class="btn" data-a="pull" data-n="1" data-free="1"${up ? ' data-up="1"' : ''}>免费一抽<small>还有 ${S.free} 次</small></button>` : ''}<button class="btn" data-a="pull" data-n="1"${up ? ' data-up="1"' : ''} ${S.fu >= 1 ? '' : 'disabled'}>抽一次<small>1 张灵符</small></button><button class="btn red" data-a="pull" data-n="10"${up ? ' data-up="1"' : ''} ${S.fu >= 10 ? '' : 'disabled'}>十连<small>10 张灵符</small></button></div></div>`;
  const cv = $('#altCv'), w = cv.clientWidth || 340, h = cv.clientHeight || 300, cw = Math.min(w * .29, h * .42), ch = cw * 1.4, K = Math.min(3, window.devicePixelRatio || 1); cv.width = w * K; cv.height = h * K; const g = cv.getContext('2d'); g.scale(K, K);
  onC(g, () => { c.fillStyle = lgrad(0, 0, 0, h, [[0, '#0d2230'], [.6, '#3a1612'], [1, '#17120f']]); c.fillRect(0, 0, w, h); glow(w / 2, h * .5, h * .6, 'rgba(240,150,60,.4)');
    for (let i = 0; i < 9; i++) yunqi(20 + i * (w - 40) / 8, h * .9, 9, i % 2 ? 2 : -1.2, i % 2 ? -1 : 1, 'rgba(239,213,140,.5)', 2, 2.2);
    if (up) {   // 自选：主打的神品一张大的在正中，身后一圈金芒；仙品斜在左下，这一套的队友排在右边
      const gx = w * .5, gy = h * .43, gw = Math.min(w * .44, h * .48), gh = gw * 1.4; glow(gx, gy, h * .62, 'rgba(255,196,90,.5)'); c.save(); c.translate(gx, gy); c.strokeStyle = 'rgba(255,214,130,.28)'; c.lineWidth = 2; for (let i = 0; i < 36; i++) { c.rotate(TAU / 36); c.beginPath(); c.moveTo(gw * .5, 0); c.lineTo(i % 2 ? h * .62 : h * .82, 0); c.stroke(); } c.restore();
      const xw = gw * .62, xh = xw * 1.4; c.save(); c.translate(gx - gw * .74, gy + gh * .16); c.rotate(-.12); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; c.drawImage(cardCanvas3(up.xian), -xw / 2, -xh / 2, xw, xh); c.restore();
      up.mates.slice(0, 5).forEach((k, i) => { const im = new Image(); im.onload = () => { if (!cv.isConnected) return; const s2 = Math.min(40, h * .12), x = gx + gw * .78 - s2 / 2, y = gy - gh * .42 + i * (s2 + 5); g.drawImage(im, x, y, s2, s2); }; im.src = tokenURL3(k); });
      c.save(); c.translate(gx, gy); c.shadowColor = 'rgba(255,190,80,.9)'; c.shadowBlur = 26; c.drawImage(cardCanvas3(up.god), -gw / 2, -gh / 2, gw, gh); c.restore(); }
    else for (const [k, dx, rot] of CORES.map((k, i) => [k, (i - (CORES.length - 1) / 2) * Math.min(cw * (CORES.length > 4 ? .52 : .8), (w - 12 - cw) / (CORES.length - 1)), (i - (CORES.length - 1) / 2) * .07])) { c.save(); c.translate(w / 2 + dx, h * .44); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; c.drawImage(cardCanvas3(k), -cw / 2, -ch / 2, cw, ch); c.restore(); } });
}
const CORES = Object.keys(G3.godW);
// 自选池挑哪一只：神品九张、仙品十张都摆出来，点哪张就是哪张（不用再点确定），底下写它是哪一套的核心、还是通用
function openPick() {
  const up = upNow(), tag = k => { const p = PRESETS.find(x => x.god === k) || (BK[k].r === 3 && !BOND_WILD.includes(k) && PRESETS.find(x => x.team.some(t => t.k === k))); return p ? p.n : BOND_WILD.includes(k) ? '通用' : ''; };   // 鸩不是核心，写它在哪一套
  const cd = k => { const on = k === up.god || k === up.xian; return `<button class="pk${on ? ' on' : ''}" data-a="pick" data-k="${k}"><img src="${cardURL3(k)}" alt="${BK[k].n}">${S.own[k] ? '' : '<i>未得</i>'}<small>${tag(k) || (on ? '选中' : '&nbsp;')}</small></button>`; };
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">自选</div>
    <p class="pkh"><b>神品</b>抽到神品，一半是选的这只</p><div class="pkg g5">${PICK_G().map(cd).join('')}</div>
    <p class="pkh"><b>仙品</b>抽到仙品，一半是选的这只</p><div class="pkg g5">${PICK_X().map(cd).join('')}</div></div><button class="x" data-a="close">就这样</button></div>`;
  $('#sheet').classList.add('on');
}
// 抽到神品：先单独亮一下——大卡片、转着的金芒，点一下再看这一抽的全部
let GODQ = null;
function showPull(res) {
  const gods = res.filter(x => x.r === 3); if (gods.length && !showPull.skip) { let i = 0; const one = () => { const x = gods[i], b = BK[x.k]; $('#sheet').innerHTML = `<div class="godv" data-a="godnext"><div class="rays"></div><small class="top">神品降世</small><div class="card r3" style="background-image:url(${cardURL3(x.k)})"></div><b>${b.n}</b><small>${JING[b.jing] || b.jing} · ${x.tag === 'new' ? '新得' : x.tag === 'yin' ? '契印 +1' : '兽魂 +' + x.hun}</small><i>点一下继续</i></div>`; $('#sheet').classList.add('on'); SND.play('r2'); };
    GODQ = () => { i++; if (i < gods.length) one(); else { GODQ = null; showPull.skip = 1; showPull(res); showPull.skip = 0; } }; return one(); }
  $('#sheet').innerHTML = `<div class="pullv"><div class="pgrid n${res.length}">${res.map((x, i) => `<div class="pc r${x.r}" style="animation-delay:${i * .09}s"><div class="card r${x.r}" style="background-image:url(${cardURL3(x.k)})"></div><em>${x.tag === 'new' ? '新得' : x.tag === 'yin' ? '契印 +1' : '兽魂 +' + x.hun}</em></div>`).join('')}</div><button class="btn red" data-a="close">收下</button></div>`;
  $('#sheet').classList.add('on'); SND.play(res.some(x => x.r >= 2) ? 'r2' : res.some(x => x.r === 1) ? 'r1' : 'flip');
}
/* ---------- 主线 ---------- */
const stgHTML = (st, act, arg, state, note) => `<button class="stg${state === 1 ? ' done' : state === 2 ? ' cur' : ''}${st.boss ? ' boss' : ''}" data-a="${act}" ${arg} ${state === 0 ? 'disabled' : ''}><i class="no">${st.code || st.n}</i><span><b>${st.code ? st.n : st.title.split(' · ')[0]}</b><small>${note || (st.boss ? '首领 · ' + BK[st.team[0].k].n : st.elite ? '精英' : '妖物') + ' · ' + st.lv + ' 级'}</small></span><span class="tk">${st.team.slice(0, 5).map(t => `<img src="${tokenURL3(t.k, 1)}" alt="">`).join('')}</span>${state === 1 ? '<em>已过</em>' : state === 0 ? '<em>未开</em>' : ''}</button>`;
// 主线：一章一张图，十关是图上一条路上的十个点。点哪一关，下面就是它的妖物、等级、奖励和「打」
let MSEL = -1, MH = 0;   // MH：主线页看的是普通还是炼狱（十五章打完才有炼狱）
const chapPts = ci => { const r = rng(ci * 7 + 3); return Array.from({ length: 10 }, (_, j) => [.5 + (.27 + r() * .05) * Math.sin((j + ci) * Math.PI / 2) + (r() - .5) * .05, .9 - j * .078]); };   // 左、中、右、中地盘上去：相邻两关左右总隔着小半张图，屏幕矮也不会叠在一起
function pageMain(m) {
  const H = MH && S.main >= MAIN_N ? 1 : 0, prog = H ? S.mainH : S.main, stg = H ? mainHellStage : mainStage;
  if (S.main >= MAIN_N && !S.seen.mh) { S.seen.mh = 1; save3(); setTimeout(() => toast('主线十五章打完了，炼狱开了：同样的十五章再走一遍，妖物都是一百级、五阶、站满六只', 6000), 300); }
  const ci = Math.min(CHV, Math.floor(Math.min(prog, MAIN_N - 1) / 10)), C = CH3[ci], lo = ci * 10, pts = chapPts(ci);
  if (MSEL < lo || MSEL > lo + 9) MSEL = prog >= lo && prog <= lo + 9 ? prog : lo + 9;
  const st = stg(MSEL), state = MSEL < prog ? 1 : MSEL === prog ? 2 : 0, R0 = st.rew, canAuto = state === 2 && st.j > 0 && st.j < 9;
  m.innerHTML = `<div class="page pmain${H ? ' mh' : ''}">${S.main >= MAIN_N ? `<div class="seg mhs"><button class="hb${H ? '' : ' on'}" data-a="mh" data-h="0">普通</button><button class="hb${H ? ' on' : ''}" data-a="mh" data-h="1">炼狱${S.mainH >= MAIN_N ? ' · 通了' : ' · ' + mainHellStage(S.mainH).code}</button></div>` : ''}<div class="chtabs">${CH3.map((x, i) => `<button class="hb${i === ci ? ' on' : ''}" data-a="ch" data-i="${i}" ${i * 10 > prog ? 'disabled' : ''}>${x.n}</button>`).join('')}</div>
    <div class="mmap"><b>${H ? '炼狱 · ' : ''}${C.n}</b><small>${H ? '妖物一百级、五阶、站满六只' : `${C.sub} · 打过首领送${BK[C.gift].n}`}</small>${pts.map(([x, y], j) => { const i = lo + j, s2 = stg(i), cls = (i < prog ? ' done' : i === prog ? ' cur' : ' lock') + (s2.boss ? ' boss' : s2.elite ? ' elite' : '') + (i === MSEL ? ' sel' : ''); return `<button class="mn${cls}" style="left:${x * 100}%;top:${y * 100}%" data-a="msel" data-i="${i}" aria-label="${s2.code} ${s2.n}">${s2.boss ? `<img src="${tokenURL3(s2.team[0].k, 1)}" alt="">` : `<i>${cnNum(j + 1)}</i>`}</button>`; }).join('')}</div>
    <div class="msi"><div class="msh"><span><b>${st.n}</b><small>${st.code} · ${st.boss ? '首领 ' + BK[st.team[0].k].n : st.elite ? '精英' : '妖物'} · ${st.lv} 级 · 战力 ${fmt(foePower(st))}${state === 1 ? ' · 已过' : state === 0 ? ' · 还没开' : ''}</small></span><span class="tk">${st.team.slice(0, 6).map(t => `<img src="${tokenURL3(t.k, 1)}" alt="${BK[t.k].n}" data-card="${t.k}">`).join('')}</span></div>
      <div class="msr">${state === 1 ? '重打只给三成经验' : H ? `首通：<img src="${iconURL('fu')}" alt="灵符">${R0.fu}　精 ${R0.rare}　玉屑 ${R0.yu}${st.boss ? '　御魂两件，四成六星' : st.elite ? '　御魂一件，两成六星' : ''}` : `首通：<img src="${iconURL('fu')}" alt="灵符">${R0.fu}　经验 ${R0.exp}${R0.mat ? '　材料 ' + R0.mat : ''}${st.boss ? '　' + BK[C.gift].n + '来投' : ''}`}</div>
      <div class="acts">${canAuto ? `<button class="btn" data-a="autoclimb" data-k="${H ? 'mainh' : 'main'}">连推</button>` : ''}<button class="btn red" data-a="stage" data-i="${MSEL}" data-h="${H}" ${state ? '' : 'disabled'}>${state === 1 ? '再打一次' : state === 2 ? '打' : '还没开'}</button></div></div></div>`;
  const on = m.querySelector('.chtabs .on'), tb = m.querySelector('.chtabs'); if (on && tb) tb.scrollLeft = on.offsetLeft - tb.clientWidth / 2 + on.clientWidth / 2;
  const mp = m.querySelector('.mmap'), w = Math.round(mp.clientWidth / 10) * 10, h = Math.round(mp.clientHeight / 10) * 10; if (w > 50 && h > 50) mp.style.backgroundImage = `url(${SCN3.url('chap', w, h, H ? { ci, pts, hell: 1 } : { ci, pts })})`;
}
/* ---------- 挑战：先是一屏入口，点进去是各个玩法 ---------- */
let CHT = null;
// 入口：[代号, 印上的字, 名字, 一句现状, 主线打过几关开, 有没有红点]
const CH_MODES = [
  ['tower', '山', '不周山', () => `${cnNum(TOWER_N)}层 · 已登 ${S.tower} 层`, 10, () => 0],
  ['abyss', '墟', '归墟', () => `没有底 · 已下 ${S.abyss} 重`, 30, () => 0],
  ['bounty', '榜', '悬赏', () => S.bounty.some(x => !x) ? `今天还有 ${S.bounty.filter(x => !x).length} 张榜` : '今天的都揭了', 10, () => S.bounty.some(x => !x)],
  ['land', '境', '秘境', () => `进阶材料 · 还剩 ${S.tries} 次`, 4, () => 0],
  ['soul', '渊', '相柳之渊', () => `掉御魂 · 还剩 ${S.stry} 次`, SOUL_OPEN, () => 0],
  ['raid', '伐', '讨伐凶神', () => `${raidStage().n} · 剩 ${S.raid.left} 次`, RAID_OPEN, () => S.raid.left > 0],
  ['arena', '武', '演武场', () => `${ARENA_N[arenaTier(S.arena.r)]} ${S.arena.r} 分 · 剩 ${S.arena.left} 场`, ARENA_OPEN, () => S.arena.left > 0],
  ['rogue', '游', '山海游', () => !S.rogue || S.rogue.day !== S.day ? '每天一趟 · 还没出发' : S.rogue.over ? '今天这一趟走完了' : `走到第 ${S.rogue.node + 1} / ${ROGUE_N} 场`, ROGUE_OPEN, () => !S.rogue || S.rogue.day !== S.day || !S.rogue.over],
];
const chOpenTxt = n => n % 10 ? `主线打过「${mainStage(n - 1).code}」以后开` : `打过${CH3[n / 10 - 1].n}的首领后开`;
// 挑战各处的画要的参数：爬到哪、今天榜上是谁、今天的凶神是谁、山海游走到第几场
const chArt = { tower: () => ({ p: Math.floor(S.tower / TOWER_N * 10) / 10 }), abyss: () => ({ p: Math.min(1, Math.floor(S.abyss / 6) * 6 / 108) }), bounty: () => ({ ks: [0, 1, 2].map(i => bountyStage(i).team[0].k), done: S.bounty.map(x => x ? 1 : 0) }), land: () => ({}), soul: () => ({}),
  raid: () => ({ k: raidStage().team[0].k }), arena: () => ({}), duel: () => ({}), rogue: () => S.rogue && S.rogue.day === S.day ? { n: S.rogue.over === 2 ? ROGUE_N : S.rogue.node } : {} };
// 各玩法页顶上的横幅：一幅画，左下名字，右下一个大数
// 画照屏幕的大小画：高的屏幕横幅高一点，牌子也照实际的格子大小画，不靠裁
const chBH = () => innerHeight >= 780 ? 210 : innerHeight >= 690 ? 170 : 124, chBW = () => Math.round(Math.min(480, innerWidth - 20) / 10) * 10, chTW = () => Math.round((Math.min(480, innerWidth) - 29) / 2 / 4) * 4, chTH = () => Math.max(84, Math.round((innerHeight - 208) / Math.ceil(CH_MODES.length / 2) / 4) * 4);
const chBan = (k, name, sub, big) => `<div class="chb" style="height:${chBH()}px;background-image:url(${SCN3.url(k, chBW(), chBH(), chArt[k]())})"><span><b>${name}</b><small>${sub}</small></span>${big ? `<u>${big}</u>` : ''}</div>`;
// 接下来几层：一层一个头像，首领描红、精英描金
const nextStrip = (fn, from, n) => `<div class="nxs">${Array.from({ length: n }, (_, i) => { const st = fn(from + i); return `<span class="${st.boss ? 'b' : st.elite ? 'e' : ''}"><img src="${tokenURL3(st.team[0].k, 1)}" alt=""><i>${from + i + 1}</i></span>`; }).join('')}</div>`;
function pageChal(m) {
  const M = CH_MODES.find(x => x[0] === CHT);
  if (!M || S.main < M[4]) { CHT = null;
    m.innerHTML = `<div class="page chm"><div class="h1">挑战 <small>主线之外能一直打的</small></div><div class="mts">${CH_MODES.map(([k, ch, n, sub, need, red]) => { const ok = S.main >= need; return `<button class="mt${ok ? '' : ' no'}" data-a="cht" data-k="${k}" ${ok ? '' : 'disabled'} style="background-image:url(${SCN3.url(k, k === 'duel' ? chTW() * 2 + 8 : chTW(), chTH(), ok ? chArt[k]() : {})})"><b>${n}</b><small>${ok ? sub() : chOpenTxt(need)}</small>${ok && red() ? '<em class="dot"></em>' : ''}</button>`; }).join('')}</div></div>`; return; }
  const ts = S.tower < TOWER_N ? towerStage(S.tower) : null, as = abyssStage(S.abyss), auto = (k, n) => `<div class="acts ac1"><button class="btn red" data-a="autoclimb" data-k="${k}">${n}<small>赢了接着打，输了才停</small></button></div>`;
  const body = CHT === 'tower' ? `${chBan('tower', '不周山', `${cnNum(TOWER_N)}层 · 每十层一个首领`, `${S.tower}<s>层</s>`)}
    ${ts ? stgHTML(ts, 'tower', '', 2) + auto('tower', '自动爬塔') + nextStrip(towerStage, S.tower, Math.min(8, TOWER_N - S.tower)) : `<div class="tip">${cnNum(TOWER_N)}层都登顶了</div>`}
    <div class="tip">每层给灵符，首领层给得多、掉一件御魂；二十层往上还给玉屑。</div>`
    : CHT === 'abyss' ? `${chBan('abyss', '归墟', '没有底 · 每五重一个首领', `${S.abyss}<s>重</s>`)}
    ${stgHTML(as, 'abyss', '', 2, `${as.lv} 级 · 天象：${as.afs.map(x => x[1]).join('、')}`) + auto('abyss', '自动下潜') + nextStrip(abyssStage, S.abyss, 8)}
    <div class="tip">每重给灵符和玉屑，首领那一重掉一件御魂。越往下越强，没有尽头。</div>`
    : CHT === 'bounty' ? `<div class="h1">悬赏 <small>每天三张榜，过了零点换新的</small></div>
    <div class="bts">${[0, 1, 2].map(i => { const b = bountyStage(i), k = b.team[0].k, dn = S.bounty[i]; return `<button class="bt${dn ? ' done' : ''}" data-a="bounty" data-i="${i}" aria-label="${BK[k].n}"><span class="card" style="background-image:url(${cardURL3(k)})"></span><em>${['易', '中', '难'][i]}</em><b>${BK[k].n}</b><small>${b.lv} 级</small><small class="rw2">灵符 +${b.rew.fu}${b.star ? ' · 御魂' : ''}</small>${dn ? '<u>已揭</u>' : ''}</button>`; }).join('')}</div>
    <div class="tip" style="margin-top:12px">榜上的首领是从你打过的章节里挑的。当天可以反复打，赏只给一次。</div>`
    : CHT === 'soul' ? chalSoul() : CHT === 'raid' ? chalRaid() : CHT === 'arena' ? chalArena() : CHT === 'rogue' ? chalRogue()
    : `<div class="h1">秘境 <small>今天还剩 ${S.tries} 次 · 掉进阶和升技能的材料</small></div>
    <div class="lgs">${MAT_K.map(mk => { const L = S.land[mk], hl = HELL_ON && L >= 10, h = S.hell[mk]; return `<div class="lg${hl ? ' hl' : ''}"><div class="lgp" style="background-image:url(${SCN3.url('land', 170, 112, hl ? { mk, hell: 1 } : { mk })})">${hl ? `<em>${HELL3[mk].n}</em>` : ''}<b>${LAND3[mk][0]}</b><small><i style="background:${MAT_C[mk]}"></i>${MAT_N[mk]} ${S.mats[mk]}${hl ? `　精 ${S.rare[mk]}` : ''}</small><u>${hl ? (h ? '炼狱 ' + h + ' 层' : '炼狱开了') : L ? '到第 ' + L + ' 层' : '还没进过'}</u></div><p class="lgr">${hl ? HELL3[mk].rule : HELL_ON ? '打通十层开炼狱' : '掉' + MAT_N[mk]}</p><div class="lgb"><button class="hb" data-a="sweep" data-k="${mk}" ${L > 0 && S.tries > 0 ? '' : 'disabled'}>扫荡</button><button class="hb on" data-a="land" data-k="${mk}" ${S.tries > 0 && (hl ? h < HELL_N : L < 10) ? '' : 'disabled'}>${hl ? (h < HELL_N ? '炼狱' + cnNum(h + 1) + '层' : '炼狱通了') : L < 10 ? '打第 ' + (L + 1) + ' 层' : '打通了'}</button></div></div>`; }).join('')}</div>${HELL_ON ? `<div class="tip" style="margin-top:9px">普通十层打通的那一处会开<b>炼狱</b>十层：材料掉得多，另外掉「精」——技能三级往上升要用。四处各有一条规矩，写在图下面。</div>` : ''}`;
  m.innerHTML = `<div class="page chp">${body}</div><button class="hb chx" data-a="cht" data-k="">返回</button>`;   // 返回放右上角：和布阵页的返回一个地方（原来一个右下一个右上）
}
/* ---------- 布阵 ---------- */
function pageBZ(m) {
  const F = BZ.st, T = TM(), rg = inRogue(), TS = bondTeam(T.map(rg ? rogueSpec : spec3)), myP = TS.reduce((a, sp) => a + Math.round(powerOf(sp)), 0), foeP = foePower(F), bonds = TS.filter(sp => sp.bondN && BONDS[sp.k]).sort((x, y) => y.bondN - x.bondN || BOND_WILD.includes(x.k) - BOND_WILD.includes(y.k)), pre = PRESETS.map((p, i) => [p, i, p.team.filter(t => S.own[t.k]).length]);
  const cell = (list, row, col, foe) => { const s = list.find(v => v.row === row && v.col === col), ty = s && TYPES[KITS[s.k].ty];
    return `<button class="cell${s ? ' has' : ''}${!foe && SEL && SEL.row === row && SEL.col === col ? ' sel' : ''}${s && s.boss ? ' bs' : ''}" ${foe ? (s ? `data-card="${s.k}"` : 'disabled') : `data-cell="${row},${col}"`} aria-label="${['前', '后'][row]}排第${col + 1}格${s ? BK[s.k].n : '空'}">${s ? `<img src="${tokenURL3(s.k, foe)}" alt=""><em style="background:${ty[2]}">${ty[0]}</em>` : ''}</button>`; };
  const rows = (list, order, foe) => order.map(r => `<span class="rl">${['前排', '后排'][r]}</span>${[0, 1, 2].map(cc => cell(list, r, cc, foe)).join('')}`).join('');
  const bench = Object.keys(S.own).sort((a, b) => power3(b) - power3(a));
  // 点了哪一只，它的属性马上摆在阵下面（占的是提示和阵容那两行的地方，高度一样，画面不跳）；再点这一条才是看招式
  const selS = SEL && !SEL.k ? T.find(v => v.row === SEL.row && v.col === SEL.col) : null, selK = SEL ? SEL.k || (selS && selS.k) : null;
  const info = k => { const b = BK[k], ty = TYPES[KITS[k].ty], sp = TS.find(q => q.k === k) || (rg ? rogueSpec({ k }) : spec3({ k })), st = gridStats(sp);
    return `<button class="bzi" data-a="look" aria-label="${b.n}的属性，点开看招式"><span class="bzn"><b>${b.n}</b><i class="rr${b.r}">${RAR_N[b.r]}品</i><i style="background:${ty[2]}">${ty[1]}</i><i>${ADV_N[S.own[k].adv].slice(0, 2)}</i>${sp.bondN && BONDS[k] ? `<i class="bd">羁绊 ${sp.bondN}/5</i>` : ''}<em>战力 ${fmt(Math.round(powerOf(sp)))}</em><u>看招式</u></span><span class="bzs"><span>气血<b>${fmt(st.hp)}</b></span><span>攻击<b>${fmt(st.atk)}</b></span><span>防御<b>${fmt(st.def)}</b></span><span>速度<b>${st.spd}</b></span><span>暴击<b>${pct(Math.min(1, st.crit))}</b></span><span>暴伤<b>${pct(st.cdmg)}</b></span></span></button>`; };
  const hint = SEL && !selK ? '点下面一只异兽放进这一格，或者点另一格换位置' : selK ? (SEL.k ? `选了${BK[selK].n}：点一个格子把它放上去${T.some(s => s.k === selK) ? '；再点它一下是下阵' : ''}` : `选了${BK[selK].n}：点另一格换位置，或者点下面一只来替它`) : '';
  m.innerHTML = `<div class="bz"><div class="bzh"><div><b>${F.title}</b><small>${hint || (F.env ? `<em class="env">${HELL3[F.env].n}</em> ${HELL3[F.env].rule}${bonds.length ? `　<em>${BONDS[bonds[0].k].n} ${bonds[0].bondN}/5</em>` : ''}` : '') || (bonds.length ? bonds.map((sp, i) => i ? `<em>${BONDS[sp.k].n} ${sp.bondN}/5</em>` : `<em>${BONDS[sp.k].n} ${sp.bondN}/5</em> ${bondTxt(sp.k, sp.bondN)}`).join('　') : `${BZ.mode === 'arena' ? '对面' : '妖物'} ${F.lv} 级${typeof F.star === 'number' && F.star ? ' · 建议御魂 ' + F.star + ' 星' : ''}。点谁看谁`)}</small></div><button class="hb" data-a="bzback">返回</button></div>
    <div class="grid3 foe">${rows(F.team, [1, 0], 1)}</div><div class="line"><span>${BZ.mode === 'arena' ? '对面' : '妖物'}战力 <b>${fmt(foeP)}</b>　我方 <b class="${myP >= foeP ? 'ok' : 'lo'}">${fmt(myP)}</b></span></div><div class="grid3 me">${rows(T, [0, 1], 0)}</div>
    <div class="bzm">${selK ? info(selK) : `<div class="pre"><span>流派</span>${pre.map(([p, i, n]) => `<button class="pv${S.own[p.god] ? '' : ' no'}${n === p.team.length ? ' on' : ''}" data-a="pre" data-i="${i}" aria-label="${BK[p.god].n}${p.n}"><img src="${tokenURL3(p.god)}" alt=""><b>${p.n}</b>${T.some(t => t.k === p.god) ? `<small class="bd">羁 ${bondN(p.god, T.map(t => t.k))}/5</small>` : `<small>有 ${n}/${p.team.length}</small>`}</button>`).join('')}</div>`}</div>
    <div class="bench">${bench.map(k => { const on = T.some(s => s.k === k), ty = TYPES[KITS[k].ty]; const hp = rg ? S.rogue.hp[k] ?? 1 : 1; return `<button class="bn${on ? ' in' : ''}${SEL && SEL.k === k ? ' sel' : ''}${hp ? '' : ' dead'}" data-bench="${k}" ${hp ? '' : 'disabled'}><img src="${tokenURL3(k)}" alt=""><em style="background:${ty[2]}">${ty[0]}</em><small>${hp ? BK[k].n : '倒下了'}</small>${rg && hp ? `<u><i style="width:${hp * 100}%"></i></u>` : ''}</button>`; }).join('')}</div>
    <div class="acts"><button class="btn" data-a="auto">一键上阵</button>${S.main >= SOUL_OPEN ? '<button class="btn" data-a="soulteam">配御魂</button>' : ''}<button class="btn red" data-a="fight">出战</button></div></div>`;
}
function place(k, row, col) {
  const T = TM(), occ = T.find(s => s.row === row && s.col === col), me = T.find(s => s.k === k);
  if (me) { if (occ && occ !== me) { occ.row = me.row; occ.col = me.col; } me.row = row; me.col = col; }
  else if (occ) occ.k = k; else if (T.length < 6) T.push({ k, row, col }); else return toast('已经上了六只，先点一只换下来');
  save3();
}
function clickCell(row, col) {
  if (SEL && SEL.k) { place(SEL.k, row, col); SEL = null; }
  else if (SEL) { if (SEL.row === row && SEL.col === col) SEL = null; else { const a = TM().find(s => s.row === SEL.row && s.col === SEL.col), b = TM().find(s => s.row === row && s.col === col); if (a) { a.row = row; a.col = col; } if (b) { b.row = SEL.row; b.col = SEL.col; } SEL = null; save3(); } }
  else SEL = { row, col };
}
function clickBench(k) {
  if (SEL && !SEL.k) { place(k, SEL.row, SEL.col); SEL = null; }
  else if (SEL && SEL.k === k) { const i = TM().findIndex(s => s.k === k); if (i >= 0) { TM().splice(i, 1); save3(); } SEL = null; }
  else SEL = { k };
}
// 进一关：第一次进这一章先说两句
// direct：结果页点「下一关」「再打一次」，阵不变就直接打，不再停在布阵那一页（用户 12-08：多此一举）。山海游不这样：倒下的得换
function enter(mode, st, direct) { const go = () => { BZ = { mode, st }; SEL = null; if (!TM().length) setTM(bestTeam(inRogue() ? rogueAlive : null)); if (direct && mode !== 'rogue' && TM().length) return startFight(); render(); }; if (mode === 'main' && st.j === 0 && !S.seen['ch' + st.ci]) { S.seen['ch' + st.ci] = 1; save3(); say(CH3[st.ci].say, go); } else if (mode === 'main' && st.j === 9 && !S.seen['bs' + st.ci] && CH3[st.ci].bossSay) { S.seen['bs' + st.ci] = 1; save3(); say(CH3[st.ci].bossSay, go); } else go(); }
// 各个玩法打赢了怎么算、还能不能接着打、接着打哪一关、按钮上写什么
const MODES = {
  main: { win: st => winMain(st.i), more: () => S.main < MAIN_N, next: () => mainStage(S.main), nx: '下一关' },
  mainh: { win: st => winMainH(st.i), more: () => S.mainH < MAIN_N, next: () => mainHellStage(S.mainH), nx: '下一关' },
  tower: { win: st => winTower(st.f), more: () => S.tower < TOWER_N, next: () => towerStage(S.tower), nx: '上一层' },
  abyss: { win: st => winAbyss(st.d), more: () => true, next: () => abyssStage(S.abyss), nx: '再下一重' },
  bounty: { win: st => winBounty(st.bi), more: () => false },
  land: { win: st => winLand(st.mk, st.L), more: st => S.tries > 0 && S.land[st.mk] < 10, next: st => landStage(st.mk, Math.min(9, S.land[st.mk])), nx: '再往里走' },
  hell: { win: st => winHell(st.mk, st.L), more: st => S.tries > 0 && S.hell[st.mk] < HELL_N, next: st => hellStage(st.mk, Math.min(HELL_N - 1, S.hell[st.mk])), nx: '再下一层' },
  soul: { win: st => winSoul(st.sf), more: () => S.stry > 0, next: st => soulStage(st.sf), nx: '再打一次' },
  raid: {}, arena: {}, rogue: { more: () => !S.rogue.over && !S.rogue.pick, next: () => rogueStage(S.rogue.node), nx: '下一场' },
};
const rewHTML = o => { const bits = [o.exp ? `经验 +${o.exp}` : '', o.fu ? `灵符 +${o.fu}` : '', o.hun ? `兽魂 +${o.hun}` : '', o.yu ? `玉屑 +${o.yu}` : '', matsTxt(o.mats), rareTxt(o.rare)].filter(Boolean); return `<p class="rw">${o.first === false ? '重打 · ' : ''}${bits.join('　')}</p>${o.souls && o.souls.length ? `<div class="scg rwso">${o.souls.map(p => soulCard(p)).join('')}</div>` : ''}${o.ups && o.ups.length ? `<p class="rw up">契主升到 ${S.lv} 级</p>` : ''}${o.gift ? `<p class="rw up">${BK[o.gift].n}来投，立了契</p>` : ''}`; };
const AUTO_N = { tower: ['自动爬塔', '爬了', '层'], abyss: ['自动下潜', '下了', '重'], main: ['连推', '推了', '关'], mainh: ['连推', '推了', '关'] };
const autoSum = () => `<p class="rw up">这一趟${AUTO_N[AUTO.mode][1]} ${AUTO.n} ${AUTO_N[AUTO.mode][2]}：灵符 +${AUTO.fu}${AUTO.yu ? '　玉屑 +' + AUTO.yu : ''}${AUTO.souls ? '　御魂 ' + AUTO.souls + ' 件' : ''}</p>`;
// 战场画哪儿（bg3.js）：主线、主线炼狱照章；悬赏照打到的那一章；秘境、秘境炼狱照哪一处
const sceneOf = (mode, st) => mode === 'main' || mode === 'mainh' ? { k: 'chap', ci: st.ci, hell: mode === 'mainh' ? 1 : 0 } : mode === 'tower' ? { k: 'tower', p: Math.min(1, st.f / TOWER_N) } : mode === 'abyss' ? { k: 'abyss' } : mode === 'land' || mode === 'hell' ? { k: 'land', mk: st.mk, hell: mode === 'hell' ? 1 : 0 } : mode === 'soul' || mode === 'raid' || mode === 'arena' || mode === 'rogue' ? { k: mode } : { k: 'chap', ci: Math.min(14, Math.floor(Math.max(0, S.main - 1) / 10)) };
function startFight() {
  const { mode, st } = BZ, M = MODES[mode]; let ending = null; if (AUTO && AUTO.mode !== mode) AUTO = null; clearTimeout(AUTOT); if (mode === 'main' || mode === 'mainh') { MSEL = -1; CHV = st.ci; MH = mode === 'mainh' ? 1 : 0; }
  const after = f => { if (ending != null) { const ci = ending; ending = null; BZ = null; render(); say(CH3[ci].endSay, f === 'next' && S.main < MAIN_N ? () => enter('main', mainStage(S.main), 1) : null); return true; } };
  st.scene = sceneOf(mode, st);
  MUS = st.hell || st.env ? 'hell' : st.team.some(s => s.boss) ? 'boss' : 'battle';   // 炼狱（主线的、秘境的）放《炼狱》
  FIGHT3.open(TM().map(mode === 'rogue' ? rogueSpec : spec3), st, {
    auto: AUTO,
    quit() { AUTO = null; clearTimeout(AUTOT); },
    result(win, B) {
      const bk = '<button class="btn red" data-f="back">回去</button>';
      if (mode === 'raid') { const o = winRaid(raidScore(B)), n = Math.floor(o.score * 10) / 10; return { big: '伐', h4: `打掉 ${n} 条命`, html: `<p class="rw">${o.t1 > o.t0 ? '到了第 ' + o.t1 + ' 档 · ' : o.t1 ? '今天已经领到第 ' + Math.max(o.t0, o.t1) + ' 档 · ' : '还没到第一档（要打掉 ' + RAID_T[0] + ' 条命） · '}今天最好 ${Math.floor(S.raid.best * 10) / 10} 条</p>${rewHTML(o)}`, btns: bk }; }
      if (mode === 'arena') { const o = endArena(st.ar, win); return { h4: win ? '赢了' + st.who : '输给了' + st.who, html: `<p class="rw">积分 ${o.d > 0 ? '+' : ''}${o.d}，现在 ${S.arena.r} 分 · ${ARENA_N[arenaTier(S.arena.r)]}</p>${o.up ? `<p class="rw up">升到「${ARENA_N[o.up]}」</p>` : ''}${win ? rewHTML(o) : ''}`, btns: bk }; }
      if (mode === 'rogue') { const o = endRogue(win, B), G = S.rogue; return { h4: win ? '打赢了' : '这几只倒下了', html: win ? rewHTML(o) + (G.over === 2 ? '<p class="rw up">十二场都走完了</p>' : '<p class="rw">回去挑一个加持</p>') : `<p class="rw">${G.over ? '能上的都倒下了，这一趟到此为止。' : '倒下的这一趟不能再上。换别的异兽再打这一场。'}</p>`, btns: bk }; }
      if (!win && AUTO) { const sum = AUTO.n ? autoSum() : ''; AUTO = null; return { h4: `${AUTO_N[mode][0]}停在${st.n || st.title}`, html: sum + '<p class="rw">这一关没打过。换阵、养一养再来。</p>', btns: '<button class="btn" data-f="bz">换阵</button><button class="btn red" data-f="back">回去</button>' }; }
      const full = B.turn >= (st.maxTurn || 160) && mode !== 'raid';   // 打满了手数
      if (!win && mode !== 'arena' && mode !== 'rogue') return { h4: full ? '打满一百六十手，没拿下' : '', html: `<p class="rw">${full ? '拖满了手数：对面还剩一半以上的气血，或者剩得比你多，就算没打过。伤害不够，给打手换攻击、暴击的御魂。' : S.main >= SOUL_OPEN ? '先看御魂：四个位置穿齐了没有、强化了没有（相柳之渊掉）。再看进阶、站位，或者换个流派。' : '有契印了去进阶，材料够了升技能；也可以换个站位、换个流派，或者再抽几只。'}</p>`, btns: '<button class="btn" data-f="bz">换阵</button><button class="btn red" data-f="again">再打一次</button>' };
      const o = M.win(st);
      if (AUTO) { AUTO.n++; AUTO.fu += o.fu || 0; AUTO.yu += o.yu || 0; AUTO.souls += (o.souls || []).length;
        if (M.more(st) && !AUTO.stop && !((mode === 'main' || mode === 'mainh') && st.j >= 8)) { const my = AUTO; AUTOT = setTimeout(() => { const b = document.querySelector('#res.on [data-f=next]'); if (b && AUTO === my) b.click(); }, AUTO.skip ? 450 : 1300);
          return { h4: `${AUTO_N[mode][0]} · 这一趟第 ${AUTO.n} ${AUTO_N[mode][2]}`, html: rewHTML(o) + `<p class="rw">马上打下一${AUTO_N[mode][2]}……</p>`, btns: `<button class="btn" data-f="back">停下</button><button class="btn red" data-f="next">${M.nx}</button>` }; }
        const sum = autoSum(), boss = (mode === 'main' || mode === 'mainh') && st.j === 8; AUTO = null; return { h4: boss ? '到首领跟前了' : M.more(st) ? '停下了' : '到顶了', html: rewHTML(o) + sum, btns: `<button class="btn${boss ? '' : ' red'}" data-f="back">回去</button>${boss ? `<button class="btn red" data-f="next">打首领</button>` : ''}` }; } if (mode === 'main' && o.first && st.j === 9 && CH3[st.ci].endSay) ending = st.ci;
      return { h4: full ? '打满一百六十手，对面剩得比你少，算赢' : '', html: rewHTML(o), btns: `<button class="btn" data-f="back">回去</button>${M.more(st) ? `<button class="btn red" data-f="next">${M.nx}</button>` : ''}` };
    },
    next() { if (after('next')) return; if (AUTO) { BZ = { mode, st: M.next(st) }; return startFight(); } enter(mode, M.next(st), 1); },
    back() { AUTO = null; clearTimeout(AUTOT); if (after('back')) return; BZ = null; render(); if (mode === 'rogue') openBless(); },
  });
  tune();
}
function openSet() {
  const sw = (k, n, d) => `<div class="mv"><div><b>${n}</b><p>${d}</p></div><button class="hb${S.set[k] ? ' on' : ''}" data-a="sw" data-k="${k}">${S.set[k] ? '开' : '关'}</button></div>`;
  $('#sheet').innerHTML = `<div class="sh"><div class="bd" style="padding-top:14px"><div class="h1">设置</div>${sw('sfx', '音效', '出招、命中、翻牌的声音')}${sw('bgm', '配乐', '山海图、召唤、战斗、首领战各一段')}${sw('manual', '手动出招', '轮到我方时自己点招式；关着就是自动')}${sw('fast', '挂机加速 ×30', '试玩用：一分钟当半小时。正式玩请关掉')}
    <div class="mv"><div><b>兑换码</b><p>有码就填在这里</p></div><input id="codebox" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="填码"><button class="hb" data-a="code">兑换</button></div>
    <div class="mv"><div><b>存档</b><p>换手机、清缓存之前，先把存档抄走</p></div><button class="hb" data-a="exp">导出</button><button class="hb" data-a="imp">导入</button></div><textarea id="savebox" placeholder="导出的存档会出现在这里；要导入就把存档贴进来再点导入"></textarea>
    <div class="mv"><div><b>从头再来</b><p>清掉这个号的所有进度</p></div><button class="hb" data-a="reset">重置</button></div></div><button class="x" data-a="close">合上</button></div>`;
  $('#sheet').classList.add('on');
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'codebox') { e.target.blur(); const b = $('#sheet [data-a=code]'); if (b) b.click(); } });   // 手机键盘上点「完成」就兑
document.addEventListener('click', e => {
  const el = e.target.closest('[data-tab],[data-a],[data-card],[data-cell],[data-bench],[data-f]'); if (!el) { if (e.target.id === 'sheet' && !say.next && !GODQ && !(S.rogue && S.rogue.pick && $('#sheet [data-a=bless]'))) closeSheet(); return; }
  if (el.dataset.f) return;   // 战斗里的按钮归 fight3.js 管
  SND.play('tap'); const d = el.dataset, a = d.a;
  if (d.tab) { if (d.tab === 'chal' && TAB === 'chal' && !BZ && !d.cht) CHT = null; TAB = d.tab; BZ = null; SEL = null; SPICK = null; if (d.cht) CHT = d.cht; if (TAB === 'main') { MH = S.main >= MAIN_N ? 1 : 0; CHV = Math.floor(Math.min(MH ? S.mainH : S.main, MAIN_N - 1) / 10); MSEL = -1; } return render(); }
  if (d.card) return openCard(d.card);
  if (d.cell) { const [r, cc] = d.cell.split(',').map(Number); clickCell(r, cc); return render(); }
  if (d.bench) { clickBench(d.bench); return render(); }
  if (a === 'godnext') { if (GODQ) GODQ(); return; }
  if (a === 'close') { SGOT = null; closeSheet(); render(); }
  else if (a === 'saynext') { if (say.next) say.next(); }
  else if (a === 'set') openSet();
  else if (a === 'mode') showMode();
  else if (a === 'sw') { S.set[d.k] = S.set[d.k] ? 0 : 1; if (d.k === 'fast') S.idleT = now3(); save3(); if (d.k === 'bgm') tune(); openSet(); }
  else if (a === 'exp') { $('#savebox').value = JSON.stringify(S); $('#savebox').select(); toast('存档在框里了，全选复制走'); }
  else if (a === 'imp') { try { const x = JSON.parse($('#savebox').value); if (x.v !== 3) throw 0; localStorage.setItem(SAVE3, JSON.stringify(x)); load3(); closeSheet(); render(); toast('存档读进来了'); } catch (err) { toast('这段存档读不了'); } }
  else if (a === 'code') { const r = redeem3($('#codebox').value); if (!r) return toast('这个码不对'); if (r.off) return toast('这个码停了：兑换码不再给灵符', 4000); if (r.used) return toast('这个码已经用过了', 3000); if (r.packs) { closeSheet(); SND.play('coin'); return toast(`契斗卡包 +${r.packs}：去「契斗」的卡包页开`, 4000); } if (r.today) return toast('今天已经重置过一次了，明天再来', 4000); BZ = null; closeSheet(); render(); SND.play('coin'); toast(`每天的次数重置了：悬赏三张榜、讨伐、演武${r.mid ? '' : '、山海游'}重新开，相柳之渊 ${S.stry} 次、秘境 ${S.tries} 次${r.mid ? '。山海游这一趟还没走完，没动' : ''}`, 6500); }
  else if (a === 'reset') { if (el.dataset.sure) { localStorage.removeItem(SAVE3); load3(); closeSheet(); TAB = 'home'; render(); intro(); } else { el.dataset.sure = 1; el.textContent = '再点一下确认'; } }
  else if (a === 'idle') { const p = claimIdle(); if (!p) toast('刚收过，再攒一会儿'); else { toast(`经验 +${p.exp}${p.fu ? '　灵符 +' + p.fu : ''}${p.yu ? '　玉屑 +' + p.yu : ''}${p.mat ? '　' + matsTxt(p.mats) : ''}${p.ups.length ? '　升到 ' + S.lv + ' 级' : ''}`); SND.play(p.ups.length ? 'lv' : 'coin'); render(); } }
  else if (a === 'gofree') { TAB = 'gacha'; render(); }
  else if (a === 'today') openToday();
  else if (a === 'tdgo') { closeSheet(); if (d.k === 'gacha') TAB = 'gacha'; else { TAB = 'chal'; CHT = d.k; } BZ = null; render(); }
  else if (a === 'tdidle') { const p = claimIdle(); if (!p) toast('刚收过，再攒一会儿'); else { toast(`经验 +${p.exp}${p.fu ? '　灵符 +' + p.fu : ''}${p.yu ? '　玉屑 +' + p.yu : ''}${p.mat ? '　' + matsTxt(p.mats) : ''}${p.ups.length ? '　升到 ' + S.lv + ' 级' : ''}`); SND.play(p.ups.length ? 'lv' : 'coin'); } render(); openToday(); }
  else if (a === 'tdsweep' || a === 'tdall') { const all = a === 'tdall', bits = []; let got = null;
    if (all) { const p = claimIdle(); if (p) bits.push(`挂机：经验 +${p.exp}${p.fu ? '、灵符 +' + p.fu : ''}${p.yu ? '、玉屑 +' + p.yu : ''}`); }
    if (all || d.k === 'land') { const o = sweepLands(); if (o) bits.push(`秘境扫了 ${o.n} 次：${matsTxt(o.mats)}${rareTxt(o.rare) ? '　' + rareTxt(o.rare) : ''}`); }
    if ((all || d.k === 'soul') && S.soulF > 0 && S.stry > 0) { got = sweepSoul(Math.min(SOUL_FN, S.soulF) - 1, S.stry); if (got) bits.push(`相柳之渊扫了 ${got.c} 次：御魂 ${got.got.length} 件、玉屑 +${got.yu}`); }
    if (!bits.length) return toast('没有能收、能扫的了'); SND.play('coin'); render(); openToday(); toast(bits.join('；')); }
  else if (a === 'gomain') { if (S.main < MAIN_N) enter('main', mainStage(S.main)); else if (S.mainH < MAIN_N) enter('mainh', mainHellStage(S.mainH)); else { TAB = 'chal'; render(); } }
  else if (a === 'gtab') { GTAB = d.k; render(); }
  else if (a === 'uppick') openPick();
  else if (a === 'pick') { const y = $('#sheet .bd').scrollTop; if (upPick(d.k)) { openPick(); $('#sheet .bd').scrollTop = y; } }
  else if (a === 'pull') { const res = pull3(+d.n, !!d.free, d.up ? upNow() : null); if (!res) return toast('灵符不够。主线首通、不周山、归墟、每日悬赏和签到都给，兽魂也能换'); render(); showPull(res); }
  else if (a === 'ch') { CHV = +d.i; MSEL = -1; render(); }
  else if (a === 'stage') { if (d.h === '1') enter('mainh', mainHellStage(+d.i)); else enter('main', mainStage(+d.i)); }
  else if (a === 'mh') { MH = +d.h; CHV = Math.floor(Math.min(MH ? S.mainH : S.main, MAIN_N - 1) / 10); MSEL = -1; render(); }
  else if (a === 'autoclimb') { if (!S.team.length) setTM(bestTeam()); if (!S.team.length) return toast('先上阵至少一只'); const mode = d.k === 'abyss' ? 'abyss' : d.k === 'main' ? 'main' : d.k === 'mainh' ? 'mainh' : 'tower'; if (mode === 'tower' && S.tower >= TOWER_N || mode === 'main' && S.main >= MAIN_N || mode === 'mainh' && S.mainH >= MAIN_N) return; AUTO = { mode, n: 0, fu: 0, yu: 0, souls: 0, skip: 0, stop: 0 }; BZ = { mode, st: mode === 'tower' ? towerStage(S.tower) : mode === 'main' ? mainStage(S.main) : mode === 'mainh' ? mainHellStage(S.mainH) : abyssStage(S.abyss) }; SEL = null; startFight(); }
  else if (a === 'msel') { MSEL = +d.i; render(); }
  else if (a === 'tower') enter('tower', towerStage(S.tower));
  else if (a === 'abyss') enter('abyss', abyssStage(S.abyss));
  else if (a === 'bounty') enter('bounty', bountyStage(+d.i));
  else if (a === 'cht') { CHT = d.k || null; render(); }
  else if (a === 'btab') { BTAB = d.k; SPICK = null; render(); }
  else if (a === 'spkon') { SPICK = new Set(); render(); }
  else if (a === 'spkoff') { SPICK = null; render(); }
  else if (a === 'spk') { const p = S.souls.find(q => q.id === +d.id); if (!p || !SPICK) return; if (p.on) return toast(`${BK[p.on].n}穿着，卸下来才能化掉`); if (SPICK.has(p.id)) SPICK.delete(p.id); else SPICK.add(p.id); el.classList.toggle('pk1', SPICK.has(p.id)); const b = $('.spkb'); if (b) b.innerHTML = spkBar(); }
  else if (a === 'spkall') { const L = spkShown().filter(p => !p.on && !p.lv), all = L.length && L.every(p => SPICK.has(p.id)); for (const p of L) all ? SPICK.delete(p.id) : SPICK.add(p.id); const pg = $('#main .page'), y = pg ? pg.scrollTop : 0; render(); const p2 = $('#main .page'); if (p2) p2.scrollTop = y; toast(all ? '这些都放下了' : L.length ? `挑上了 ${L.length} 件（穿着的、强化过的不挑，要化就自己点）` : '筛出来的这些里没有能挑的'); }
  else if (a === 'spkgo') { const L = spkList(); if (!L.length) return; if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = '再点一下'; return; } const n = L.length, y = soulBreak(L.map(p => p.id)); SPICK = new Set(); SND.play('coin'); const pg = $('#main .page'), t = pg ? pg.scrollTop : 0; render(); const p2 = $('#main .page'); if (p2) p2.scrollTop = t; toast(`化掉 ${n} 件，玉屑 +${y}`); }
  else if (a === 'sflt') { SFLT = +d.i; render(); }
  else if (a === 'sset') { SSET = d.k || ''; render(); }
  else if (a === 'sq') { const Q = d.p === '1' ? PQ : SQ; if (d.t !== undefined) Q.tier = +d.t; else if (d.f) Q.free = Q.free ? 0 : 1; else Q.st = d.st || ''; if (d.p === '1' && SCTX) openSoulPick(SCTX.k, SCTX.slot); else render(); }
  else if (a === 'pset') { PQ.set = d.k || ''; if (SCTX) openSoulPick(SCTX.k, SCTX.slot); }
  else if (a === 'sqclear') { SFLT = -1; SSET = ''; SQ = { tier: -1, st: '', free: 0 }; render(); }
  else if (a === 'soulslot') { PQ = { set: '', tier: -1, st: '', free: 0 }; const bd = $('#sheet .bd'); CARDY = { k: d.k, y: bd ? bd.scrollTop : 0 }; openSoulPick(d.k, +d.s); }
  else if (a === 'soul') { const pick = SCTX, got = SGOT && $('#sheet').classList.contains('on') && !pick ? SGOT : null; openSoul(+d.id, pick ? () => openSoulPick(pick.k, pick.slot) : got ? () => showSouls(got.L, got.title, got.extra) : () => { closeSheet(); render(); }); }
  else if (a === 'soulback') { const f = SBACK; SBACK = null; if (f) f(); else { closeSheet(); render(); } }
  else if (a === 'soulwear') { const p = S.souls.find(q => q.id === +d.id); soulWear(+d.id, d.k); SND.play('coin'); renderTabs(); openCard(d.k); if (p) toast(`${BK[d.k].n}穿上了${soulName(p)}`); }   // 穿上了就回这只的详情（原来回挑的单子，还得再点返回）
  else if (a === 'souloff') { soulOff(+d.id); if (SCTX) openSoulPick(SCTX.k, SCTX.slot); else { const f = SBACK; openSoul(+d.id, f); } }
  else if (a === 'soulup') { let n = 0, lv = 0; const evs = []; for (let q = 0; q < +d.n; q++) { const r = soulUp(+d.id); if (!r) break; n++; lv = r.lv; if (r.ev) evs.push(r.ev[0] === 'new' ? `多出一条 ${STAT_N[r.ev[1]]} +${pct(r.ev[2])}` : `${STAT_N[r.ev[1]]} 再涨 ${pct(r.ev[2])}`); }
    if (!n) return toast('玉屑不够。相柳之渊给得最多，化掉用不上的御魂也还'); SND.play(evs.length ? 'lv' : 'coin'); openSoul(+d.id); toast(`强化到 ${lv}：${evs.length ? evs.join('；') : '主属性涨了'}`); }
  else if (a === 'soulbreak') { if (el.dataset.sure) { const y = soulBreak([+d.id]); toast(`化掉了，玉屑 +${y}`); const f = SBACK; SBACK = null; if (f) f(); else { closeSheet(); render(); } } else { el.dataset.sure = 1; el.textContent = '再点确认'; } }
  else if (a === 'soulauto') { const r = soulAuto(d.k), bd = $('#sheet .bd'); CARDY = { k: d.k, y: bd ? bd.scrollTop : 0 }; SND.play('coin'); renderTabs(); openCard(d.k); toast(`配成了：${r}。套装优先，同样成套的挑星高的。新换上的记得强化`); }
  else if (a === 'soulteam') { const ks = (BZ ? TM() : S.team).map(t => t.k).filter(k => S.own[k]); if (!ks.length) return toast('先上阵'); soulTeam(ks); SND.play('coin'); renderTabs(); render(); toast('上阵的都配好了：强的先挑，套装优先；没上阵的身上穿着的也拿来用'); }
  else if (a === 'soulbulk') openBulk();
  else if (a === 'soulbulkdo') { const ids = S.souls.filter(p => !p.on && !p.lv && p.star <= +d.s).map(p => p.id), y = soulBreak(ids); SND.play('coin'); closeSheet(); render(); toast(`化掉 ${ids.length} 件，玉屑 +${y}`); }
  else if (a === 'soulwant') { S.soulWant = d.k; save3(); render(); }
  else if (a === 'soulgo') { if (S.stry < 1) return toast('今天的次数用完了'); enter('soul', soulStage(+d.fl)); }
  else if (a === 'soulsweep') { const o = sweepSoul(+d.fl, +d.n); if (!o) return toast('今天的次数用完了'); SND.play('coin'); render(); const tc = [0, 0, 0, 0]; for (const q of o.got) tc[soulTier(q.star)]++; showSouls(o.got, `扫荡 ${o.c} 次`, `玉屑 +${o.yu} · ` + tc.map((n, t) => n ? `${RAR_N[t]}品 ${n} 件` : '').filter(Boolean).join('、')); }
  else if (a === 'hun2fu') { if (S.hun < G3.hunFu) return toast('兽魂不够'); S.hun -= G3.hunFu; S.fu += 1; save3(); SND.play('coin'); render(); }
  else if (a === 'land') { if (HELL_ON && S.land[d.k] >= 10) enter('hell', hellStage(d.k, Math.min(HELL_N - 1, S.hell[d.k]))); else enter('land', landStage(d.k, Math.min(9, S.land[d.k]))); }
  else if (a === 'sweep') { const o = sweepLand(d.k); if (!o) return toast('今天的次数用完了'); toast(`扫荡${LAND3[d.k][0]}${o.rare ? '炼狱' : ''}：${matsTxt(o.mats)}${o.rare ? '　' + rareTxt(o.rare) : ''}　经验 +${o.exp}`); SND.play('coin'); render(); }
  else if (a === 'adv') { if (doAdv(d.k)) { SND.play('lv'); for (const q in CARD3) delete CARD3[q]; toast(`${BK[d.k].n}进到${ADV_N[S.own[d.k].adv]}`); openCard(d.k); renderTop(); renderTabs(); } }
  else if (a === 'yin') { if (buyYin(d.k)) { openCard(d.k); renderTop(); } }
  else if (a === 'sk') { if (doSkill(d.k, +d.i)) { SND.play('coin'); const bd = $('#sheet .bd'), y = bd ? bd.scrollTop : 0; openCard(d.k); const b2 = $('#sheet .bd'); if (b2) b2.scrollTop = y; const m = KITS[d.k].mv[+d.i], lv = S.own[d.k].sl[+d.i]; toast(`${m.n} 升到 ${lv} 级：${skillTxt(m, lv)}`); } }
  else if (a === 'bzback') { BZ = null; SEL = null; render(); }
  else if (a === 'auto') { setTM(bestTeam(inRogue() ? rogueAlive : null)); SEL = null; save3(); render(); toast('挑了最强的六只，盾和近战在前，其余在后'); }
  else if (a === 'pre') { const okk = k => S.own[k] && (!inRogue() || rogueAlive(k)), p = PRESETS[+d.i], [pt, swaps] = presetTeam(p, okk), team = pt.filter(s => okk(s.k)).map(s => ({ ...s })), lack = pt.filter(s => !okk(s.k)).map(s => BK[s.k].n);   // 有凤皇、帝江的话先让它们顶进来（百搭，羁绊不掉）   // 有的照样板站，缺的拿最强的别的顶上
    for (const k of Object.keys(S.own).filter(q => okk(q) && !team.some(s => s.k === q)).sort((x, y) => power3(y) - power3(x))) { if (team.length >= 6) break; const fr = KITS[k].ty === 'dun' || KITS[k].ty === 'zhan'; let ok = 0; for (const row of fr ? [0, 1] : [1, 0]) { for (const col of [1, 0, 2]) if (!team.some(s => s.row === row && s.col === col)) { team.push({ k, row, col }); ok = 1; break; } if (ok) break; } }
    setTM(team); SEL = null; save3(); render(); toast(`${BK[p.god].n} · ${p.n}：` + (S.own[p.god] ? '' : `还没有${BK[p.god].n}，这一套成不了型。`) + p.d + (swaps.length ? '。' + swaps.map(([g, q]) => BK[g].n + '替了' + BK[q].n).join('、') + '（陆吾、凤皇、帝江在哪一套里都算队友）' : '') + (lack.length ? '（还差' + lack.join('、') + '，先拿别的顶上）' : ''), 6500); }
  else if (a === 'look') { if (SEL && SEL.k) openCard(SEL.k); else { const s = SEL && TM().find(v => v.row === SEL.row && v.col === SEL.col); if (s) openCard(s.k); } }
  else if (a === 'fight') { if (!TM().length) return toast('先上阵至少一只'); startFight(); }
  else if (a === 'raid') { if (S.raid.left < 1) return toast('今天的次数用完了'); enter('raid', raidStage()); }
  else if (a === 'arena') { if (S.arena.left < 1) return toast('今天的场次用完了'); enter('arena', arenaFoe(+d.i)); }
  else if (a === 'arenanew') { S.arena.seed++; save3(); render(); }
  else if (a === 'roguenew') { rogueNew(); render(); }
  else if (a === 'rogue') { if (S.rogue.pick) return openBless(); enter('rogue', rogueStage(S.rogue.node)); }
  else if (a === 'bless') { roguePick(d.k); SND.play('lv'); closeSheet(); render(); toast(BLESS[d.k][1]); }
});
let RZ = 0; window.addEventListener('resize', () => { clearTimeout(RZ); RZ = setTimeout(() => { if (!$('#bt').classList.contains('on')) render(); }, 200); });
setInterval(() => { if (TAB === 'home' && !BZ && !$('#bt').classList.contains('on') && !$('#sheet').classList.contains('on')) { renderTabs(); const p = idlePending(), el = document.querySelector('[data-a=idle] small'); if (el) el.textContent = p.h < .02 ? '刚收过' : '攒了' + fmtDur(p.h * 3600); } }, 5000);
/* ---------- 一打开先选：山海契（闯关）还是契斗（卡牌对战） ---------- */
function showMode() {
  const el = $('#mode'); if (!el) return; const land = innerWidth > innerHeight, w = land ? Math.round(Math.min(540, (innerWidth - 60) / 2)) : Math.min(560, innerWidth - 32), h = land ? Math.round(Math.min(innerHeight - 120, Math.max(260, w * .68))) : Math.round(Math.min(Math.max(230, w * .62), (innerHeight - 170) / 2));
  const cw = Math.round(h * .42), fan = ['fenghuang', 'qd_lieyan', 'jiuwei'].filter(k => QD.C[k]).map((k, i) => QDUI.cardHTML(k, cw, { style: `;transform:rotate(${(i - 1) * 9}deg) translateY(${Math.abs(i - 1) * 6}px);margin-left:${i ? -cw * .45 : 0}px` })).join('');
  el.innerHTML = `<div class="mdw"><div class="mdh"><b>山海契</b><small>选一个玩法</small></div><div class="mdl">
    <button class="mdc" data-m="main" style="width:${w}px;height:${h}px"><span class="art" style="background-image:url(${SCN3.url('chap', w, h, { ci: 0, pts: Array.from({ length: 10 }, (_, j) => [.08 + j * .09, .7 - (j % 2) * .1]) })})"></span><img class="cd" src="${cardURL3('jiuwei')}" alt=""><b>山海契 · 闯关</b><small>抽式神、排阵容，一章一章打下去</small></button>
    <button class="mdc qd" data-m="qd" style="width:${w}px;height:${h}px"><span class="art" style="background-image:url(${BOART.scroll(w, h, { y1: Math.round(h * .3), y2: Math.round(h * .55), mh: Math.round(h * .2) }, 'spring')})"></span><span class="fan">${fan}</span><b>契斗 · 卡牌对战</b><small>开卡包、组牌组，和八个御魂师对打</small></button></div></div>`;
  el.classList.add('on');
}
document.addEventListener('click', e => { const b = e.target.closest('#mode [data-m]'); if (!b) return; const m = b.dataset.m; $('#mode').classList.remove('on'); S.mode = m; save3();
  if (m === 'qd') QDUI.hall(); else { render(); intro(); } });
function intro() { if (S.seen.intro) return; S.seen.intro = 1; save3(); say(['《山海经》里记着的异兽，都还在山里、海里。', '你是契主。和异兽立了契，它们就跟着你走。', '先给你三只：狸力顶在前面，狌狌专扑后排，鹿蜀管回血。', '手里有十二张灵符，去「召唤」抽一个十连，再去「主线」。']); }
function boot() {
  installTextures(); load3(); const q = new URLSearchParams(location.search); if (q.get('tab')) TAB = q.get('tab'); render();
  const done = () => { if (window.FONT_OK) return; window.FONT_OK = 1; for (const k in CARD3) delete CARD3[k]; for (const k in CARDURL3) delete CARDURL3[k]; render(); window.READY = 1; if (q.get('mode') === 'qd') QDUI.hall(); else if (q.get('mode') === 'main' || q.get('tab')) { if (!q.get('nointro')) intro(); } else if (!q.get('nointro')) showMode(); };
  if (document.fonts && document.fonts.load) document.fonts.load(`20px "Ma Shan Zheng"`, '山海契九尾狐神灵凡').then(done, done); else done();
  setTimeout(done, 2500);
}
boot();
