/* ================= 界面：存档、标题、出征、战斗界面、开匣子、加属性、集市、暂停、结算、图鉴、功绩、设置 ================= */
const $ = s => document.querySelector(s);
const SAVE_KEY = 'dyl_v2', OLD_KEY = 'dyl_v1';
let SV = { v: 2, clear: {}, heroes: H_START.slice(), beasts: W_START.slice(), avatars: ['bo'], feats: {}, totalKills: 0, runs: 0, wins: 0, best: {}, endless: {}, seen: {}, bseen: {}, last: { hero: 'houyi', stage: 0, diff: 0, av: 'bo', sw: {} }, opt: { vm: .6, vs: .7, dmg: true, shake: true } };
const R0 = { kills: 0, wave: 0, lvl: 1, bossKills: 0, passKills: 0, cleanBoss: 0, maxSyn: 0, maxTier: 0, gods: 0, maxCrit: 0, maxGold: 0, goldTot: 0, maxHp: 0, maxSpd: 0, items: 0, same: 0, time: 0, win: false, seen: {} };
// 第一版的存档：通关记录、化身、见过的妖物、设置带过来，其余按新规则重新算
function fromOld(o) { if (!o || o.v !== 1) return; for (const k of ['clear', 'seen', 'bseen', 'opt']) if (o[k]) Object.assign(SV[k], o[k]); if (Array.isArray(o.avatars)) for (const a of o.avatars) if (AVATARS[a] && !SV.avatars.includes(a)) SV.avatars.push(a); SV.totalKills = Math.max(SV.totalKills, o.totalKills || 0); featScan(R0, null) }
function svMerge(o) { for (const k in o) if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) SV[k] = Object.assign(SV[k] || {}, o[k]); else SV[k] = o[k] }
function saveLoad() { try { const s = localStorage.getItem(SAVE_KEY); if (s) svMerge(JSON.parse(s)); else { const o = localStorage.getItem(OLD_KEY); if (o) fromOld(JSON.parse(o)) } } catch (e) { } applyOpt() }
function saveStore() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)) } catch (e) { } cloudPush() }
/* 云存档：页面在 claude.ai 上打开时，把存档另存一份到账号名下（换手机、清缓存都还在）；拿不到就只用本机的 */
const CLOUD = { ref: null, ready: false, t: 0, old: '' };
function progress(o) { return (o.totalKills || 0) + (o.runs || 0) * 50 + Object.keys(o.feats || {}).length * 1000 }
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; CLOUD.ref = db.doc('data/users/' + id + '/save'); let snap = await CLOUD.ref.get(); for (let i = 0; i < 3 && snap.metadata && snap.metadata.fromCache; i++) { await new Promise(r => setTimeout(r, 4000)); snap = await CLOUD.ref.get() } if (snap.metadata && snap.metadata.fromCache) return;
    if (snap.exists) {
      const d = snap.data() || {}; CLOUD.old = d.save || '';
      if (d.save2) { const o = JSON.parse(d.save2); if (o && o.v === 2 && progress(o) > progress(SV)) { svMerge(o); try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)) } catch (e) { } applyOpt(); if ($('#s-title').classList.contains('on')) toast('已读回云端存档') } }
      else if (d.save && !SV.runs) { fromOld(JSON.parse(d.save)); try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)) } catch (e) { } }
    }
    CLOUD.ready = true; if (!snap.exists || progress(SV) > 0) cloudPush();
  } catch (e) { }
}
function cloudPush() { if (!CLOUD.ready || !CLOUD.ref) return; clearTimeout(CLOUD.t); CLOUD.t = setTimeout(() => { try { CLOUD.ref.set({ save: CLOUD.old, save2: JSON.stringify(SV), at: Date.now() }).catch(() => { }) } catch (e) { } }, 1500) }
function applyOpt() { SND.vm = SV.opt.vm; SND.vs = SV.opt.vs; sndVol(); OPT.dmgText = SV.opt.dmg; OPT.shake = SV.opt.shake; if (SV.opt.low) { OPT.fxLow = true; if (PERF.q < 1) { PERF.q = 1; if (CV) resizeCanvas() } } else if (PERF.q === 0) OPT.fxLow = false }
function toast(t) { const e = $('#toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.opacity = 0, 1800) }
function scr(id) { for (const s of document.querySelectorAll('.scr:not(.pop)')) s.classList.toggle('on', s.id === id) }
function pop(id, on) { $('#' + id).classList.toggle('on', on) }
function popsOff() { for (const s of document.querySelectorAll('.scr.pop')) s.classList.remove('on') }
const URLC = {};
function url(key, mk) { return URLC[key] || (URLC[key] = mk().toDataURL()) }
function wIcon(id) { return url('w' + id, () => SPR.wicon[id].cv) }
function iIcon(id) { return url('i' + id, () => SPR.iicon[id].cv) }
function sIcon(k) { return url('s' + k, () => SPR.sicon[k].cv) }
function gIcon(h) { return url('g' + h, () => SPR.gicon[h].cv) }
function gemIcon() { return url('gem', () => SPR.gem[0].cv) }
function mIcon(id) { return url('m' + id, () => bakeMonster(id).f[1].cv) }
function hIcon(id) { return url('h' + id, () => bake(34, 40, () => { c.translate(0, 4); c.scale(1.06, 1.06); HART[id](.3, false, HST) }, 3).cv) }
function bIcon(id) { return url('b' + id, () => bake(130, 110, () => { c.translate(0, 12); drawBossArt(id, { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 }, 1.2) }, 2).cv) }
function aIcon(id) { return url('a' + id, () => bake(96, 96, () => { c.translate(-4, 12); c.scale(.82, .82); drawBossArt(id, { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 }, 1.2, AART) }, 2).cv) }
function pIcon(k) { return url('p' + k, () => SPR.pick[k].cv) }
function tagHtml(W) { return `<span class="tag" style="background:${ELS[W.el].c}">${ELS[W.el].n}</span><span class="tag form">${FORMS[W.form].n}</span>` }
function tierSeal(t) { return `<span class="tier" style="background:${TIER_C[t]}">${TIERS[t]}</span>` }
function gm(n) { return `<i class="gm"></i>${n}` }
const SRC_N = { ult: '化身', syn_fire: '燎原（火）', syn_thunder: '天罚（雷）', syn_wind: '扶摇（风）', syn_ice: '凝霜（冰）', syn_earth: '厚土（土）', ehuo: '讹火', jwshi: '精卫石', haoci: '豪彘刺', busi: '不死药', self: '' };
function srcName(k) { return WEAPONS[k] ? WEAPONS[k].n : k === 'sig' ? G.H.sig.n + '（本命）' : SRC_N[k] || k }
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function cnNum(n) { return n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : n % 10 ? CN[Math.floor(n / 10)] + '十' + CN[n % 10] : CN[n / 10] + '十' }
// 属性增减写成字：+12 生命 / -4% 脚力
function modHtml(m) { return Object.keys(m).map(k => { const v = m[k], S = STATS[k]; return `<span class="${v > 0 ? 'pl' : 'mn'}">${S.n} ${v > 0 ? '+' : ''}${v}${S.pct ? '%' : ''}</span>` }).join(' ') }
function statVal(k) { const v = Math.round(G.attr[k]); return v + (STATS[k].pct ? '%' : '') }
function itemDesc(id) { const I = ITEMS[id]; return (Object.keys(I.m).length ? `<div class="mods">${modHtml(I.m)}</div>` : '') + (I.fx ? `<div class="fx">${I.fx}</div>` : '') }
// 契兽的数：伤害怎么算、多久一次、几只
function scaleText(id) { const W = WEAPONS[id]; return id === 'dangkang' ? '36% 幸运' : id === 'chenghuang' ? '16% 生命上限' : id === 'zouwu' ? '100% 脚力' : Math.round(W.sc * 100) + '% ' + STATS[FORMS[W.form].st].n }
function numUnit(id) { const W = WEAPONS[id]; return id === 'bashe' ? '节' : W.form === 'proj' ? '发' : W.form === 'zone' ? '处' : '只' }
function wShort(id, tier) { const W = WEAPONS[id], a = ['伤害 ' + Math.round(wdmg({ id, tier }))]; if (W.cd) a.push('每 ' + (W.cd[tier] * G.S.cd).toFixed(1) + ' 秒'); if (W.num) a.push(W.num[tier] + ' ' + numUnit(id)); return a.join(' · ') }
function wTable(id, cur) { const W = WEAPONS[id]; let h = `<table class="wt"><tr><th></th>${TIERS.map((t, i) => `<th style="color:${TIER_C[i]}"${i === cur ? ' class="cur"' : ''}>${t}</th>`).join('')}</tr><tr><td>基础伤害</td>${W.base.map((v, i) => `<td${i === cur ? ' class="cur"' : ''}>${v}</td>`).join('')}</tr>`; for (const [k, n] of [['cd', '间隔（秒）'], ['num', '数量'], ['pierce', '穿透'], ['bounce', '弹射'], ['rad', '范围'], ['dur', '持续（秒）']]) if (W[k] && new Set(W[k]).size > 1) h += `<tr><td>${n}</td>${W[k].map((v, i) => `<td${i === cur ? ' class="cur"' : ''}>${v}</td>`).join('')}</tr>`; if (W.vuln) h += `<tr><td>妖物多挨</td>${W.vuln.map((v, i) => `<td${i === cur ? ' class="cur"' : ''}>${Math.round(v * 100)}%</td>`).join('')}</tr>`; return h + `</table><div class="sm2">伤害 = 基础伤害 + ${scaleText(id)}，再乘各项加成</div>` }
function wInfo(id, tier) { const W = WEAPONS[id]; return `<h3>${tier === 3 ? W.evo.n : W.n} ${tierSeal(tier)}</h3><div>${tagHtml(W)}</div><div class="ds">${W.d}</div><div class="ev${tier === 3 ? ' on' : ''}"><span class="seal">神阶</span> <b>${W.evo.n}</b>：${W.evo.d}</div>${wTable(id, tier)}<div class="q">${W.src}</div>` }
function iInfo(id) { const I = ITEMS[id], n = G ? G.items[id] || 0 : 0; return `<h3>${I.n} ${tierSeal(I.t)}</h3>${itemDesc(id)}${n ? `<div class="sm2">已经带着 ${n} 件${I.max ? '（最多 ' + I.max + ' 件）' : '，可以叠'}</div>` : ''}${I.src ? `<div class="q">${I.src}</div>` : ''}` }
function sigTags(Sg) { return (ELS[Sg.el] ? `<span class="tag" style="background:${ELS[Sg.el].c}">${ELS[Sg.el].n}</span>` : '') + `<span class="tag form">${FORMS[Sg.form].n}</span>` }
function sigShort() { const Sg = G.H.sig, t = G.sig.tier, a = ['伤害 ' + Math.round(sdmg())]; if (Sg.num) a.push(Sg.num[t] + (Sg.form === 'proj' ? ' 发' : Sg.form === 'orbit' ? ' 轮' : ' 只')); return a.join(' · ') }
// 三次升阶各有哪两条路；ups 里是这一局已经挑了的
function sigPaths(h, ups) { return `<div class="paths"><div class="ph">升阶时二选一</div>${SIG_UP[h].map((ops, i) => { const u = ups && ups.find(x => x.t === i + 1); return `<div class="pr"><em style="background:${TIER_C[i + 1]}">${SIG_LV[i + 1]} 级</em>${ops.map((o, c) => `<span class="${u ? (u.c === c ? 'got' : 'no') : ''}"><b>${o.n}</b>${o.d}</span>`).join('')}</div>` }).join('')}</div>` }
function sigInfo() {
  const H = G.H, Sg = H.sig, t = G.sig.tier, nx = t < 3 ? SIG_LV[t + 1] : 0;
  let h = `<h3>${t === 3 ? Sg.evo.n : Sg.n} ${tierSeal(t)}<small class="own">${H.n}的本命兵器</small></h3><div>${sigTags(Sg)}</div><div class="ds">${Sg.d}</div><div class="ev${t === 3 ? ' on' : ''}"><span class="seal">觉醒</span> <b>${Sg.evo.n}</b>：${Sg.evo.d}</div>`;
  h += `<table class="wt"><tr><th></th>${TIERS.map((x, i) => `<th style="color:${TIER_C[i]}"${i === t ? ' class="cur"' : ''}>${x}</th>`).join('')}</tr><tr><td>要几级</td>${SIG_LV.map((v, i) => `<td${i === t ? ' class="cur"' : ''}>${v}</td>`).join('')}</tr><tr><td>基础伤害</td>${Sg.base.map((v, i) => `<td${i === t ? ' class="cur"' : ''}>${v}</td>`).join('')}</tr>`;
  for (const [k, n] of [['cd', '间隔（秒）'], ['num', '数量'], ['rad', '范围']]) if (Sg[k] && new Set(Sg[k]).size > 1) h += `<tr><td>${n}</td>${Sg[k].map((v, i) => `<td${i === t ? ' class="cur"' : ''}>${v}</td>`).join('')}</tr>`;
  h += `</table>${sigPaths(G.hero, G.sig.ups)}`;
  return h + `<div class="sm2">伤害 = 基础伤害 + ${Math.round(Sg.sc * 100)}% ${STATS[FORMS[Sg.form].st].n}，再乘各项加成；每升一级再 +${+(SIG_GROW * 100).toFixed(1)}%（现在 ${G.lvl} 级，+${Math.round(SIG_GROW * (G.lvl - 1) * 100)}%）。不占契兽的位置，也算一只凑羁绊。</div><div class="num">现在：${sigShort()}${nx ? `　升到 ${nx} 级进${TIERS[t + 1]}阶` : ''}</div>`;
}
function synHit(W) { return [W.el, W.form].some(k => { const n = (G.synC[k] || 0) + 1; return n === 2 || n === 4 || n === 6 }) }      // 买下它正好凑成一档羁绊
function synNote(W) { const a = []; for (const k of [W.el, W.form]) { const n = (G.synC[k] || 0) + 1, nm = (ELS[k] || FORMS[k]).n; if (n === 2) a.push(`凑成「${SYN[k].n}」`); else if (n === 4 || n === 6) a.push(`「${SYN[k].n}」升到${n === 4 ? '四' : '六'}只`); else a.push(`${nm} ${n}/${n < 2 ? 2 : n < 4 ? 4 : 6}`) } return a.join('　') }

/* —— 山水画：标题页、每座山的小画 —— */
function ridge(g, w, y, amp, sd, col0, col1, h) { seed(sd); const ph = [rnd() * 9, rnd() * 9, rnd() * 9], n = 60; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= n; i++) { const u = i / n; g.lineTo(u * w, y - (Math.sin(u * 5 + ph[0]) * .5 + Math.sin(u * 11 + ph[1]) * .3 + Math.abs(Math.sin(u * 23 + ph[2])) * .25) * amp) } g.lineTo(w, h); g.closePath(); const gr = g.createLinearGradient(0, y - amp, 0, y + amp * 1.6); gr.addColorStop(0, col0); gr.addColorStop(1, col1); g.fillStyle = gr; g.fill() }
function paintTitle(cv) {
  const r = cv.getBoundingClientRect(), w = cv.width = Math.round((r.width || 390) * 2), h = cv.height = Math.round((r.height || 844) * 2), g = cv.getContext('2d'), u = w / 390;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#eadfbe'); gr.addColorStop(.55, '#dccfa8'); gr.addColorStop(1, '#c4b388'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  seed(11); for (let i = 0; i < 1400; i++) { g.fillStyle = i % 3 ? 'rgba(60,50,40,.05)' : 'rgba(255,255,255,.12)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3 * u, u * .7) }
  const sx = w * .27, sy = h * .2, sr = w * .15; let rg = g.createRadialGradient(sx, sy, sr * .6, sx, sy, sr * 2.4); rg.addColorStop(0, 'rgba(200,69,45,.28)'); rg.addColorStop(1, 'rgba(200,69,45,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h * .6); g.fillStyle = '#c2402c'; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
  ridge(g, w, h * .47, h * .09, 5, 'rgba(70,84,90,.38)', 'rgba(70,84,90,0)', h); ridge(g, w, h * .54, h * .1, 9, 'rgba(50,60,62,.5)', 'rgba(50,60,62,0)', h);
  g.save(); g.translate(w * .6, h * .45); g.scale(u * 1.95, u * 1.95); withCtx(g, () => { glow(0, 0, 90, 'rgba(239,230,211,.5)'); bQiongqi({ face: -1, st: 'sw', flinch: 0 }, 1.9) }); g.restore();
  ridge(g, w, h * .7, h * .08, 21, 'rgba(34,36,34,.7)', 'rgba(34,36,34,.05)', h);
  const mg = g.createLinearGradient(0, h * .6, 0, h * .78); mg.addColorStop(0, 'rgba(234,223,190,0)'); mg.addColorStop(.5, 'rgba(234,223,190,.75)'); mg.addColorStop(1, 'rgba(234,223,190,0)'); g.fillStyle = mg; g.fillRect(0, h * .58, w, h * .22);
  g.fillStyle = '#1c1915'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * .8); g.quadraticCurveTo(w * .1, h * .755, w * .24, h * .775); g.quadraticCurveTo(w * .36, h * .79, w * .4, h * .86); g.quadraticCurveTo(w * .46, h * .93, w * .7, h * .95); g.lineTo(w, h * .97); g.lineTo(w, h); g.closePath(); g.fill();
  g.save(); g.translate(w * .2, h * .735); g.scale(u * 3.1, u * 3.1); withCtx(g, () => HART.houyi(.3, false, HST)); g.restore();
  g.strokeStyle = 'rgba(28,25,21,.7)'; g.lineWidth = u * 1.2; g.lineCap = 'round'; seed(3); for (let i = 0; i < 9; i++) { const x = w * (.1 + rnd() * .5), y = h * (.26 + rnd() * .12), s = u * (3 + rnd() * 4); g.beginPath(); g.moveTo(x - s, y - s * .4); g.quadraticCurveTo(x - s * .3, y - s * .8, x, y); g.quadraticCurveTo(x + s * .3, y - s * .8, x + s, y - s * .4); g.stroke() }
  seed((Date.now() ^ 99) >>> 0);
}
const STG_TONE = { qingqiu: ['#dfe0b4', 'rgba(70,110,70,.55)', 'rgba(40,70,44,.75)'], guishan: ['#ddd6c6', 'rgba(110,100,90,.5)', 'rgba(60,54,48,.78)'], gouwu: ['#e6ecee', 'rgba(120,140,165,.45)', 'rgba(60,76,96,.7)'], donghai: ['#d6e0d2', 'rgba(60,120,130,.45)', 'rgba(30,76,86,.72)'], buzhou: ['#d8b494', 'rgba(130,60,40,.5)', 'rgba(60,24,18,.8)'],
  kunlun: ['#e4ece6', 'rgba(90,150,130,.45)', 'rgba(50,90,80,.72)'], daze: ['#c8d2b4', 'rgba(60,100,80,.5)', 'rgba(34,60,46,.78)'], lingqiu: ['#e0aa80', 'rgba(160,60,30,.5)', 'rgba(70,24,14,.8)'], youdu: ['#b4aeb6', 'rgba(50,44,64,.55)', 'rgba(20,16,28,.82)'], beiming: ['#d2e2ec', 'rgba(60,110,150,.45)', 'rgba(30,60,96,.75)'] };
function paintStage(cv, i) {
  const ST = STAGES[i], w = cv.width = 640, h = cv.height = 360, g = cv.getContext('2d'), T = STG_TONE[ST.id]; g.fillStyle = T[0]; g.fillRect(0, 0, w, h);
  const pale = i === 2 || i === 5 || i === 9; g.fillStyle = pale ? '#f6f6f0' : i === 8 ? '#3a3440' : '#c2402c'; g.globalAlpha = pale ? .9 : .85; g.beginPath(); g.arc(w * .2, h * .3, 34, 0, TAU); g.fill(); g.globalAlpha = 1;
  ridge(g, w, h * .62, 70, 30 + i * 7, T[1], T[1].replace(/[\d.]+\)$/, '0)'), h);
  g.save(); g.translate(w * .68, h * .56); g.scale(1.55, 1.55); withCtx(g, () => { glow(0, 0, 80, 'rgba(255,250,235,.45)'); drawBossArt(ST.bosses[2], { face: -1, st: 'idle', flinch: 0, b: { mouth: .5, armor: 4, heads: [] }, tails: 9 }, 1.2) }); g.restore();
  ridge(g, w, h * .95, 44, 60 + i * 5, T[2], T[2], h); seed((Date.now() ^ 7) >>> 0);
}

/* —— 标题 —— */
function buildTitle() {
  $('#s-title').innerHTML = `<canvas></canvas><div class="name">山海荡妖录</div><div class="sub">山海经<br>割草肉鸽</div><div class="menu"><button class="btn red" id="tGo" style="font-size:30px">出 征</button><div class="row"><button class="btn sm" id="tCodex">图鉴</button><button class="btn sm" id="tFeats">功绩</button><button class="btn sm" id="tSet">设置</button></div></div><div class="ver">十五波一局 · 打一波，逛一次集市</div>`;
  $('#tGo').onclick = () => { click(); openPrep() }; $('#tCodex').onclick = () => { click(); openCodex() }; $('#tFeats').onclick = () => { click(); openFeats() }; $('#tSet').onclick = () => { click(); openSet(false) };
}
function openTitle() { scr('s-title'); popsOff(); $('#hud').classList.add('hide'); RUNNING = false; const cv = $('#s-title canvas'); if (!cv.dataset.done || cv.width < 10) { paintTitle(cv); cv.dataset.done = 1 } musGo('title'); MENU.prep = false }
function click() { sndInit(); sfx('click') }

/* —— 出征：选山、选难度、选人、选起手契兽、选化身 —— */
const MENU = { prep: false, sel: null };
function startOpts(h) { const a = HEROES[h].start.filter(id => SV.beasts.includes(id)); return a.length ? a : [SV.beasts[0]] }
function openPrep() {
  const L = SV.last, sel = MENU.sel = { hero: SV.heroes.includes(L.hero) ? L.hero : 'houyi', stage: L.stage || 0, diff: L.diff || 0, av: SV.avatars.includes(L.av) ? L.av : 'bo', sw: Object.assign({}, L.sw) };
  if (sel.stage > 0 && !SV.clear[STAGES[sel.stage - 1].id]) sel.stage = 0;
  $('#s-prep').innerHTML = `<h2>出征</h2><div class="pbody"><div class="stages" id="stgs">${STAGES.map((s, i) => `<button class="stg" data-i="${i}"><canvas></canvas><b>${s.n}<small>${s.sub}</small></b><p>${s.d}</p><div class="st"></div></button>`).join('')}</div>
  <div class="diffs" id="diffs"></div>
  <div class="heads" id="heads">${H_KEYS.map(h => `<button class="hd" data-h="${h}"><img src="${hIcon(h)}" alt="${HEROES[h].n}"></button>`).join('')}</div>
  <div class="heroBox paper" id="heroBox"><canvas width="240" height="300"></canvas><div class="info"></div></div>
  <div class="startRow" id="startRow"></div>
  <div class="avRow" id="avRow"></div><div class="avDesc" id="avDesc"></div></div>
  <div class="goRow"><button class="btn sm" id="pBack">返回</button><button class="btn red" id="pGo">出 发</button></div>`;
  document.querySelectorAll('#stgs .stg').forEach(b => { const i = +b.dataset.i; paintStage(b.querySelector('canvas'), i); b.onclick = () => { click(); if (stageOpen(i)) { sel.stage = i; if (sel.diff > (SV.clear[STAGES[i].id] || 0)) sel.diff = 0; refreshPrep() } else toast('先通关上一座山') } });
  document.querySelectorAll('#heads .hd').forEach(b => b.onclick = () => { click(); sel.hero = b.dataset.h; refreshPrep() });
  $('#pBack').onclick = () => { click(); openTitle() };
  $('#pGo').onclick = () => { sndInit(); if (!SV.heroes.includes(sel.hero)) { toast('这位还没解锁'); return } sfx('boss'); const sw = curStart(); sel.sw[sel.hero] = sw; SV.last = { hero: sel.hero, stage: sel.stage, diff: sel.diff, av: sel.av, sw: sel.sw }; saveStore(); startRun(sel.hero, sel.stage, sel.diff, sel.av, sw) };
  scr('s-prep'); $('#hud').classList.add('hide'); RUNNING = false; musGo('title'); MENU.prep = true; refreshPrep(); setTimeout(() => { const b = document.querySelector('#stgs .stg.sel'); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); const h = document.querySelector('#heads .hd.sel'); if (h) h.scrollIntoView({ inline: 'center', block: 'nearest' }) }, 30);
}
function stageOpen(i) { return i === 0 || !!SV.clear[STAGES[i - 1].id] }
function curStart() { const s = MENU.sel, o = startOpts(s.hero); return o.includes(s.sw[s.hero]) ? s.sw[s.hero] : o[0] }
function refreshPrep() {
  const s = MENU.sel, ST = STAGES[s.stage], cl = SV.clear[ST.id] || 0;
  document.querySelectorAll('#stgs .stg').forEach(b => { const i = +b.dataset.i, c1 = SV.clear[STAGES[i].id] || 0; b.classList.toggle('sel', i === s.stage); b.classList.toggle('lock', !stageOpen(i)); b.querySelector('.st').innerHTML = ['通', '凶', '狱'].slice(0, c1).map(x => `<span class="seal">${x}</span>`).join('') + (SV.endless[STAGES[i].id] ? `<span class="seal end">无尽${SV.endless[STAGES[i].id]}</span>` : '') });
  $('#diffs').innerHTML = '难度' + DIFFS.map((d, i) => `<button class="chip${i === s.diff ? ' sel' : ''}" data-i="${i}" ${i > cl ? 'disabled' : ''}>${d.n}</button>`).join('') + (cl < 2 ? `<span style="color:var(--ink2);font-size:11.5px">通关后开更高难度</span>` : '') + (DIFFS[s.diff].hell ? '<div class="hellnote">炼狱：妖物全染了尸毒。倒下的地方会留一滩毒水，有的还会诈尸再起来一次。</div>' : '');
  document.querySelectorAll('#diffs .chip').forEach(b => b.onclick = () => { click(); s.diff = +b.dataset.i; refreshPrep() });
  document.querySelectorAll('#heads .hd').forEach(b => { b.classList.toggle('sel', b.dataset.h === s.hero); b.classList.toggle('lock', !SV.heroes.includes(b.dataset.h)) });
  const H = HEROES[s.hero], ok = SV.heroes.includes(s.hero), hb = $('#heroBox'); hb.classList.toggle('lock', !ok);
  hb.querySelector('.info').innerHTML = `<h3>${H.n}<small>${H.t}</small></h3><button class="sg" id="sgBtn"><img src="${gIcon(s.hero)}" alt=""><div><b>${H.sig.n}</b>${sigTags(H.sig)}<i>升阶二选一 ›</i><br>${H.sig.d}</div></button>${H.pro.map(x => `<div class="pro">＋ ${x}</div>`).join('')}${H.con.map(x => `<div class="con">－ ${x}</div>`).join('')}${ok ? `<div class="lore">${H.lore}</div>` : `<div class="lk">未解锁：${H.unlock}</div>`}`;
  $('#sgBtn').onclick = () => { click(); const Sg = H.sig; showInfo(`<h3>${Sg.n}<small class="own">${H.n}的本命兵器</small></h3><div>${sigTags(Sg)}</div><div class="ds">${Sg.d}</div><div class="ev"><span class="seal">觉醒</span> <b>${Sg.evo.n}</b>：${Sg.evo.d}</div>${sigPaths(s.hero)}<div class="sm2">人物自己出手，不占契兽的位置。跟着等级升阶：5、10 级各升一阶，15 级觉醒；每次升阶，从两条路里挑一条。</div>`, []) };
  const opts = startOpts(s.hero), cur = curStart(), W = WEAPONS[cur];
  $('#startRow').innerHTML = `<div class="lab">起手契兽</div><div class="opts">${opts.map(id => `<button class="so${id === cur ? ' sel' : ''}" data-id="${id}" style="border-color:${ELS[WEAPONS[id].el].c}"><img src="${wIcon(id)}" alt=""><span>${WEAPONS[id].n}</span></button>`).join('')}</div><div class="sd">${tagHtml(W)}${W.d}</div>`;
  document.querySelectorAll('#startRow .so').forEach(b => b.onclick = () => { click(); s.sw[s.hero] = b.dataset.id; refreshPrep() });
  $('#avRow').innerHTML = A_KEYS.map(k => `<button class="av${k === s.av ? ' sel' : ''}${SV.avatars.includes(k) ? '' : ' lock'}" data-k="${k}"><img src="${aIcon(k)}" alt="${AVATARS[k].n}"></button>`).join('');
  document.querySelectorAll('#avRow .av').forEach(b => b.onclick = () => { click(); const k = b.dataset.k; if (SV.avatars.includes(k)) { s.av = k; refreshPrep() } else { $('#avDesc').innerHTML = `<b>${AVATARS[k].n}</b>未解锁：${AVATARS[k].unlock}` } });
  const A = AVATARS[s.av]; $('#avDesc').innerHTML = `<b>化身 · ${A.n}</b>${A.d}`;
}
function drawHeroPreview(now) { const cv = $('#heroBox canvas'); if (!cv) return; const g = cv.getContext('2d'); g.clearRect(0, 0, 240, 300); g.save(); g.translate(120, 190); g.scale(7.4, 7.4); withCtx(g, () => { g.fillStyle = 'rgba(30,24,18,.16)'; g.beginPath(); g.ellipse(0, 15.5, 9, 2.6, 0, 0, TAU); g.fill(); HART[MENU.sel.hero](now / 1000, false, HST) }); g.restore() }

/* —— 战斗界面 —— */
const HUDS = {};
function hudReset() { for (const k in HUDS) delete HUDS[k]; $('#build').innerHTML = ''; $('#syns').innerHTML = ''; $('#bossbar').classList.add('hide'); $('#hud').classList.remove('boss'); $('#banner').innerHTML = ''; const tp = $('#tip'); if (SV.runs < 2) { tp.style.opacity = 1; setTimeout(() => tp.style.opacity = 0, 6000) } else tp.style.opacity = 0 }
function hudUpdate() {
  const H = HUDS, final = G.wave === WAVES, sec = final ? -1 : Math.max(0, Math.ceil(G.waveT - G.wt));
  if (sec !== H.sec) { H.sec = sec; const t = $('#timer'); t.textContent = final ? '决战' : sec; t.classList.toggle('hot', !final && sec <= 5) }
  if (G.wave !== H.wave) { H.wave = G.wave; $('#wave').innerHTML = '第' + cnNum(G.wave) + '波' + (G.aff ? `<i>${G.aff.n}</i>` : '') }
  if (G.kills !== H.kills) { H.kills = G.kills; $('#kills').textContent = '斩 ' + G.kills }
  if (G.lvl !== H.lvl || G.pend !== H.pend) { H.lvl = G.lvl; H.pend = G.pend; $('#lvl').innerHTML = cnNum(G.lvl) + '级' + (G.pend ? `<em>↑${G.pend}</em>` : '') }
  if (G.gold !== H.gold) { H.gold = G.gold; $('#gold span').textContent = G.gold }
  const hp = Math.ceil(G.hp), hk = hp + '/' + G.mhp; if (hk !== H.hp) { H.hp = hk; $('#hpbar i').style.width = clamp(G.hp / G.mhp * 100, 0, 100).toFixed(1) + '%'; $('#hpbar b').textContent = hk; $('#hpbar').classList.toggle('low', G.hp < G.mhp * .35) }
  $('#xpbar i').style.width = (G.xp / G.need * 100).toFixed(1) + '%';
  const u = G.ult, p = u.on > 0 ? Math.round(u.on / 8 * 100) : Math.floor(u.c / u.need * 100); if (p !== H.ult || (u.on > 0) !== H.uon) { H.ult = p; H.uon = u.on > 0; const b = $('#ultBtn'); b.style.setProperty('--p', Math.min(100, p)); b.classList.toggle('ready', u.on <= 0 && u.c >= u.need); b.classList.toggle('on', u.on > 0); b.querySelector('span').textContent = AVATARS[G.avatar].n; b.querySelector('small').textContent = u.on > 0 ? '化身中' : u.c >= u.need ? '点我' : p + '%' }
  const b = G.boss; if (b !== H.boss) { H.boss = b; $('#bossbar').classList.toggle('hide', !b); $('#hud').classList.toggle('boss', !!b); if (b) $('#bossbar b').textContent = b.B.n + (b.pass ? '（路过）' : '') } if (b) { const bh = Math.ceil(b.hp / b.mhp * 200); if (bh !== H.bhp) { H.bhp = bh; $('#bossbar i').style.width = bh / 2 + '%' } }
  const key = G.sig.tier + '/' + G.weapons.map(w => w.id + w.tier).join() + '|' + G.synN + '|' + G.crateQ.length; if (key !== H.build) { H.build = key; $('#build').innerHTML = `<div class="row"><div class="ic sig" style="border-color:${TIER_C[G.sig.tier]}"><img src="${gIcon(G.hero)}" alt=""><em style="background:${TIER_C[G.sig.tier]}">${TIERS[G.sig.tier]}</em></div>${G.weapons.map(w => `<div class="ic" style="border-color:${TIER_C[w.tier]}"><img src="${wIcon(w.id)}" alt=""><em style="background:${TIER_C[w.tier]}">${TIERS[w.tier]}</em></div>`).join('')}${G.crateQ.length ? `<div class="ic box"><img src="${pIcon('chest')}" alt=""><em>${G.crateQ.length}</em></div>` : ''}</div>`; $('#syns').innerHTML = synChips() }
}
function synChips() { return Object.keys(G.syn).filter(k => G.syn[k]).map(k => `<span style="background:${(ELS[k] || { c: '#6a5a44' }).c}">${SYN[k].n}${['', '', '·四', '·六'][G.syn[k]]}</span>`).join('') }
function banner(text, kind) { const box = $('#banner'); if (G && G.nofx) return; for (const e of box.querySelectorAll(kind === 0 ? '.b0' : '.b1,.b2,.b3')) e.parentNode.remove(); const d = document.createElement('div'); d.className = 'b' + kind; d.textContent = text; const wrap = document.createElement('p'); wrap.style.margin = '4px 0'; wrap.appendChild(d); box.appendChild(wrap); setTimeout(() => wrap.remove(), 2200) }

/* —— 波间：开匣子 → 加属性 → 集市 —— */
let ARMED = false;
function arm(ms = 280) { ARMED = false; setTimeout(() => ARMED = true, ms) }      // 刚弹出来的一瞬间不收点击，免得走位的手指误点
let STEPK = '';
function onStep(kind) { joyEnd(); const first = STEPK !== 'loot' || !$('#s-level').classList.contains('on'); STEPK = kind; if (kind !== 'loot' || first) popsOff(); hudUpdate(); if (kind === 'sigup') showSigUp(); else if (kind === 'loot') showLoot(first); else showShop() }
// 本命兵器升阶：两条路挑一条
function upsText() { return G.sig.ups.map(u => SIG_UP[G.hero][u.t - 1][u.c].n).join('、') }
function showSigUp() {
  const el = $('#s-level'), t = G.sigQ[0], Sg = G.H.sig, ops = SIG_UP[G.hero][t - 1], had = upsText();
  el.innerHTML = `<div class="sgh"><img src="${gIcon(G.hero)}" alt="" style="border-color:${TIER_C[t]}"><h2>${t === 3 ? '本命觉醒' : '本命升阶'}<small>${t === 3 ? `「${Sg.n}」觉醒为「${Sg.evo.n}」：${Sg.evo.d}` : `「${Sg.n}」升到${TIERS[t]}阶，基础伤害 ${Sg.base[t - 1]} → ${Sg.base[t]}`}</small></h2></div><div class="sgq">再挑一条路，挑了这一局就定了${had ? `　已选：${had}` : ''}</div><div class="cards">${ops.map((o, i) => `<button class="card paper sgc" data-i="${i}" style="--tc:${TIER_C[t]}"><div class="sq${o.n.length === 1 ? ' one' : ''}">${o.n}</div><div class="mid"><p>${o.d}</p></div></button>`).join('')}</div>`;
  el.querySelectorAll('.sgc').forEach(b => b.onclick = () => { if (!ARMED) return; sfx('evo'); sigPick(+b.dataset.i) });
  pop('s-level', true); arm(550); sfx('evo'); G.sigNew = 0;
}
// 开匣和升级并在一页：上面是灵物匣，下面是升级
const LOOT = { c: '', u: '' };
function showLoot(first) {
  const el = $('#s-level'), id = G.crate, ch = G.choices, ss = FORMS[G.H.sig.form].st; let h = '';
  const ck = id ? id + '/' + G.crateQ.length : '', uk = ch ? G.pend + '/' + G.upRe + '/' + ch.map(x => x.k + x.t).join() : '', fc = first || ck !== LOOT.c ? ' fresh' : '', fu = first || uk !== LOOT.u ? ' fresh' : ''; LOOT.c = ck; LOOT.u = uk;
  if (id) { const I = ITEMS[id], more = G.crateQ.length - 1; h += `<div class="lsec${fc}"><div class="lh"><img src="${pIcon('chest')}" alt=""><b>灵物匣</b>${more > 0 ? `<small>还有 ${more} 个</small>` : ''}</div><div class="card paper t${I.t} crc"><div class="pic"><img src="${iIcon(id)}" alt=""></div><div class="mid"><div><b>${I.n}</b>${tierSeal(I.t)}${I.m[ss] > 0 ? '<i class="bm">本命</i>' : ''}</div>${itemDesc(id)}</div></div><div class="lvBtns"><button class="btn sm" id="crSell">不要，换 ${gm(crateValue(id))}</button><button class="btn red sm" id="crTake">收下</button></div></div>` }
  if (ch) { const n = G.lvl - G.pend + 1, c = upRerollCost(); h += `<div class="lsec${fu}"><div class="lh"><b>升到 ${cnNum(n)} 级</b><small>挑一项${G.pend > 1 ? `，还能再挑 ${G.pend - 1} 次` : ''}</small><span class="have">${gm(G.gold)}</span></div><div class="ups">${ch.map((x, i) => { const S = STATS[x.k]; return `<button class="up paper t${x.t}" data-i="${i}"><img src="${sIcon(x.k)}" alt=""><div class="mid"><b>${S.n} <span>+${x.v}${S.pct ? '%' : ''}</span>${x.k === ss ? '<i class="bm">本命</i>' : ''}</b><p>${S.d}　现在 ${statVal(x.k)}</p></div>${tierSeal(x.t)}</button>` }).join('')}</div><div class="lvBtns"><button class="btn sm" id="upRe" ${G.gold >= c ? '' : 'disabled'}>换一批 ${gm(c)}</button></div></div>` }
  el.innerHTML = h;
  if (id) { $('#crTake').onclick = () => { if (!ARMED) return; sfx('buy'); crateTake(true) }; $('#crSell').onclick = () => { if (!ARMED) return; sfx('click'); crateTake(false) } }
  if (ch) { el.querySelectorAll('.up').forEach(b => b.onclick = () => { if (!ARMED) return; sfx('level'); choose(+b.dataset.i) }); $('#upRe').onclick = () => { if (ARMED && rerollUps()) { sfx('reroll'); showLoot(false) } } }
  pop('s-level', true); arm(first ? 450 : 200); if (first && id) sfx('chest'); el.classList.toggle('again', !first);
}
function goodHtml(g, i) {
  if (g.sold) return `<div class="good sold"><span>已买下</span></div>`;
  const ok = canBuy(g); let pic, name, tags, body, note = '';
  let bd = '';
  if (g.k === 'w') { const W = WEAPONS[g.id], full = G.weapons.length >= G.slots, mt = mergeTarget(g.id, g.tier); pic = wIcon(g.id); if (mt) bd += '<u class="mg">合</u>'; if (!full && synHit(W)) bd += '<u class="sy">羁</u>'; name = g.tier === 3 ? W.evo.n : W.n; tags = tagHtml(W); body = `<p>${W.d}</p><div class="num">${wShort(g.id, g.tier)}</div>${g.tier < 3 ? `<div class="evt">合到神阶：${W.evo.d}</div>` : `<div class="evt on">已觉醒：${W.evo.d}</div>`}`; note = full ? (mt ? '买下直接合成升阶' : '位置满了，先卖一只或合成') : (mt ? '可合成　' : '') + synNote(W) }
  else { const I = ITEMS[g.id], n = G.items[g.id] || 0; pic = iIcon(g.id); name = I.n; if (I.m[FORMS[G.H.sig.form].st] > 0) bd += '<u class="bm">本</u>'; tags = '<span class="tag form">灵物</span>'; body = itemDesc(g.id); note = n ? '已有 ' + n + ' 件' : '' }
  return `<div class="good paper t${g.tier}${g.lock ? ' lk' : ''}"><button class="gi" data-i="${i}"><div class="top"><div class="pic"><img src="${pic}" alt="">${bd}</div><div class="nm"><b>${name}</b><div>${tierSeal(g.tier)}${tags}</div></div></div>${body}<div class="note">${note}</div></button><div class="act"><button class="lockb${g.lock ? ' on' : ''}" data-i="${i}">${g.lock ? '已留' : '留着'}</button><button class="buy${ok ? '' : ' no'}" data-i="${i}">${gm(g.price)}</button></div></div>`;
}
function showShop() {
  const el = $('#s-shop'), nx = G.wave + 1, bw = bossAt(nx), rc = rerollCost(), af = G.nextAff ? AFFIX[G.nextAff] : null;
  el.innerHTML = `<div class="shead"><h2>集市</h2><div class="nx">第${cnNum(G.wave)}波已平${G.lastHarvest ? `，收获 +${G.lastHarvest}` : ''}${G.affGold ? `，词条赏 +${G.affGold}` : ''}<br>下一波：<b>${G.endless ? '无尽 · ' : ''}第${cnNum(nx)}波</b>${nx === WAVES ? ' <span class="seal">山主</span>' : bw !== undefined ? ' <span class="seal">凶兽路过</span>' : ''}${af ? `<br><span class="aff"><i>${af.n}</i>${af.d}</span>` : ''}</div><div class="gold">${gm(G.gold)}</div></div>
  ${SV.runs < 2 && G.wave <= 2 && !af ? '<div class="tipbar">魂玉既是钱，也是经验。人物靠本命兵器自己出手，升级就变强；契兽是帮手，两只同名同阶的可以合成升一阶。</div>' : ''}
  <div class="goods">${G.shop.map(goodHtml).join('')}</div>
  <div class="mine"><div class="lab">本命 + 契兽 ${G.weapons.length}/${G.slots}<small>点一下看详情、合成、卖出</small></div><div class="ws"><button class="w sig" id="shSig" style="border-color:${TIER_C[G.sig.tier]}"><img src="${gIcon(G.hero)}" alt=""><em style="background:${TIER_C[G.sig.tier]}">${TIERS[G.sig.tier]}</em><s>本命</s></button>${G.weapons.map((w, i) => `<button class="w" data-i="${i}" style="border-color:${TIER_C[w.tier]}"><img src="${wIcon(w.id)}" alt=""><em style="background:${TIER_C[w.tier]}">${TIERS[w.tier]}</em>${canMerge(i) ? '<u>合</u>' : ''}</button>`).join('')}${Array.from({ length: Math.max(0, G.slots - G.weapons.length) }, () => '<i class="w empty"></i>').join('')}</div>
  <div class="syn2">${Object.keys(SYN).filter(k => G.synC[k] > 0).sort((a, b) => G.synC[b] - G.synC[a]).map(k => { const n = G.synC[k], t = G.syn[k]; return `<span class="${t ? 'on' : ''}" style="${t ? 'background:' + (ELS[k] || { c: '#6a5a44' }).c : ''}">${(ELS[k] || FORMS[k]).n} ${n}/${n < 2 ? 2 : n < 4 ? 4 : 6}${t ? ' ' + SYN[k].n : ''}</span>` }).join('')}</div>
  <div class="its">${Object.keys(G.items).length ? Object.keys(G.items).map(id => `<button class="it t${ITEMS[id].t}" data-id="${id}"><img src="${iIcon(id)}" alt="">${G.items[id] > 1 ? `<em>${G.items[id]}</em>` : ''}</button>`).join('') : '<span class="none">还没有灵物</span>'}</div></div>
  <div class="sbar"><button class="btn sm" id="shStat">属性</button><button class="btn sm" id="shRe" ${G.gold >= rc ? '' : 'disabled'}>${rc ? '刷新 ' + gm(rc) : '刷新（送）'}</button><button class="btn red" id="shGo">出发 · 第${cnNum(nx)}波</button></div>`;
  el.querySelectorAll('.buy').forEach(b => b.onclick = () => { if (!ARMED) return; const i = +b.dataset.i, g = G.shop[i]; if (buy(i)) showShop(); else { sfx('click'); toast(G.gold < g.price ? '魂玉不够' : '位置满了，先卖一只或合成') } });
  el.querySelectorAll('.lockb').forEach(b => b.onclick = () => { if (!ARMED) return; sfx('click'); lockToggle(+b.dataset.i); showShop() });
  el.querySelectorAll('.gi').forEach(b => b.onclick = () => { if (!ARMED) return; sfx('click'); const g = G.shop[+b.dataset.i]; showInfo(g.k === 'w' ? wInfo(g.id, g.tier) : iInfo(g.id), [[gm(g.price) + ' 买下', canBuy(g), () => { if (buy(+b.dataset.i)) showShop() }]]) });
  el.querySelectorAll('.ws .w[data-i]').forEach(b => b.onclick = () => { if (!ARMED) return; sfx('click'); const i = +b.dataset.i, w = G.weapons[i], acts = []; if (G.weapons.length > 1) acts.push(['卖出 +' + gm(sellPrice(w)), true, () => { sell(i); showShop() }, 'sm']); if (canMerge(i)) acts.push(['合成 → ' + TIERS[w.tier + 1] + '阶', true, () => { merge(i); showShop() }]); showInfo(wInfo(w.id, w.tier) + `<div class="num">现在：${wShort(w.id, w.tier)}</div>`, acts) });
  el.querySelectorAll('.its .it').forEach(b => b.onclick = () => { sfx('click'); showInfo(iInfo(b.dataset.id), []) });
  el.querySelectorAll('.syn2 span').forEach(b => b.onclick = () => { sfx('click'); showInfo(synHtml(), []) });
  $('#shSig').onclick = () => { sfx('click'); showInfo(sigInfo(), []) };
  $('#shStat').onclick = () => { sfx('click'); showInfo(statsHtml(), []) };
  $('#shRe').onclick = () => { if (ARMED && rerollShop()) showShop() };
  $('#shGo').onclick = () => { if (!ARMED) return; sfx('boss'); nextWave() };
  if (!el.classList.contains('on')) { scr('s-shop'); $('#hud').classList.add('hide'); arm(350); musGo('shop') }
}
function showInfo(html, acts) {
  const el = $('#s-info'); el.innerHTML = `<div class="panel paper"><div class="sc info">${html}</div><div class="row2"><button class="btn sm" id="inX">关闭</button>${acts.map((a, i) => `<button class="btn ${a[3] || 'red'}" data-i="${i}" ${a[1] ? '' : 'disabled'}>${a[0]}</button>`).join('')}</div></div>`;
  el.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { pop('s-info', false); acts[+b.dataset.i][2]() });
  $('#inX').onclick = () => { sfx('click'); pop('s-info', false) }; el.onclick = e => { if (e.target === el) pop('s-info', false) };
  pop('s-info', true);
}
function statsHtml() {
  const S = G.S, A = G.attr, ex = { armor: A.armor >= 0 ? `少挨 ${Math.round((1 - S.armorK) * 100)}%` : `多挨 ${Math.round((S.armorK - 1) * 100)}%`, regen: `每秒回 ${S.regen.toFixed(1)}`, dodge: A.dodge > S.dodge * 100 ? '到顶了' : '', harvest: '每波白拿', aspd: `间隔 ×${S.cd.toFixed(2)}` };
  return `<h3>属性</h3><div class="stl">${S_KEYS.map(k => `<div><img src="${sIcon(k)}" alt=""><span>${STATS[k].n}</span><b class="${A[k] < 0 ? 'dn' : ''}">${statVal(k)}</b><small>${ex[k] || ''}</small></div>`).join('')}</div><div class="sm2">武力管环绕、射术管弹道、法力管领域、驭兽管召唤。</div>`;
}

/* —— 暂停 / 结算 —— */
function buildHtml() { return `<div class="blist"><div class="it sig" style="border-color:${TIER_C[G.sig.tier]}"><img src="${gIcon(G.hero)}" alt="">${G.sig.tier === 3 ? G.H.sig.evo.n : G.H.sig.n} ${tierSeal(G.sig.tier)}${G.sig.ups.length ? `<small>${upsText()}</small>` : ''}</div>${G.weapons.map(w => `<div class="it" style="border-color:${TIER_C[w.tier]}"><img src="${wIcon(w.id)}" alt="">${w.tier === 3 ? WEAPONS[w.id].evo.n : WEAPONS[w.id].n} ${tierSeal(w.tier)}</div>`).join('')}</div>${G.itemN ? `<div class="its">${Object.keys(G.items).map(id => `<i class="it t${ITEMS[id].t}"><img src="${iIcon(id)}" alt="">${G.items[id] > 1 ? `<em>${G.items[id]}</em>` : ''}</i>`).join('')}</div>` : ''}` }
function barsHtml() { const e = Object.entries(G.dmgBy).filter(x => x[0] !== 'self').sort((a, b) => b[1] - a[1]).slice(0, 8), tot = Object.values(G.dmgBy).reduce((a, b) => a + b, 0) || 1, mx = e.length ? e[0][1] : 1; return `<div class="bars">${e.map(([k, v]) => `<div class="bar"><span>${srcName(k)}</span><div><i style="width:${(v / mx * 100).toFixed(0)}%;background:${WEAPONS[k] ? ELS[WEAPONS[k].el].c : k === 'sig' ? '#b3392b' : '#6a5a44'}"></i></div><em>${fmtNum(v)}　${Math.round(v / tot * 100)}%</em></div>`).join('')}</div>` }
function synHtml() { const ks = Object.keys(SYN).filter(k => G.synC[k] > 0); return `<h3>羁绊</h3><div class="synl">${ks.length ? ks.map(k => { const n = G.synC[k] || 0, t = G.syn[k]; return `<div class="${t ? 'on' : ''}"><span class="tag" style="background:${(ELS[k] || { c: '#6a5a44' }).c}">${(ELS[k] || FORMS[k]).n} ${n}</span>「${SYN[k].n}」${SYN[k].d.map((d, i) => `<span class="${t > i ? 'got' : 'no'}">${[2, 4, 6][i]} 只：${d}</span>`).join('')}</div>` }).join('') : '还没有契兽。'}</div><div class="sm2">同属性或同形态凑够 2 / 4 / 6 只生效，同名的重复带也算，人物的本命兵器也算一只。</div>` }
function openPause() {
  if (!G || G.state !== 'play') return; G.state = 'paused'; joyEnd();
  $('#s-pause').innerHTML = `<div class="panel paper"><h2>歇一歇</h2><div class="sc"><div class="stats"><div><b>${G.endless ? '无尽 ' + G.wave : G.wave + '/' + WAVES}</b>波</div><div><b>${G.kills}</b>斩妖</div><div><b>${G.lvl}</b>等级</div><div><b>${G.gold}</b>魂玉</div></div>${buildHtml()}${synHtml()}${statsHtml()}${barsHtml()}</div><div class="row2"><button class="btn sm" id="pzQuit">放弃这局</button><button class="btn sm" id="pzSet">设置</button><button class="btn red" id="pzGo">继续</button></div></div>`;
  $('#pzGo').onclick = () => { click(); pop('s-pause', false); G.state = 'play' }; $('#pzSet').onclick = () => { click(); openSet(true) };
  let q = 0; $('#pzQuit').onclick = e => { click(); if (!q) { q = 1; e.target.textContent = '再点一次确认' } else { pop('s-pause', false); G.state = 'dead'; G.run.time = G.t; showResult(false) } };
  pop('s-pause', true);
}
// 查功绩：做到了就解锁人物、契兽
function featScan(R, news) {
  for (const f of FEATS) if (!SV.feats[f.id] && f.chk(R, SV)) {
    SV.feats[f.id] = 1; let any = false;
    for (const [k, id] of f.rw) { if (k === 'w' && !SV.beasts.includes(id)) { SV.beasts.push(id); any = true; if (news) news.push({ pic: wIcon(id), t: `新契兽「${WEAPONS[id].n}」`, d: `功绩「${f.n}」：${WEAPONS[id].d}` }) } if (k === 'h' && !SV.heroes.includes(id)) { SV.heroes.push(id); any = true; if (news) news.push({ hero: id, t: `新人物「${HEROES[id].n}」`, d: `功绩「${f.n}」：${HEROES[id].pro.join('；')}` }) } }
    if (!any && news) news.push({ pic: pIcon('chest'), t: `功绩「${f.n}」`, d: f.d });
  }
}
function settle(win) {
  const R = G.run, news = [], id = G.ST.id, was = G.settled || { kills: 0, seen: {} };      // 通关后接着打无尽，会结算两回：第二回只补差额
  if (!G.settled) { SV.runs++; if (win) SV.wins++ } SV.totalKills += G.kills - was.kills; SV.best[id] = Math.max(SV.best[id] || 0, R.win ? WAVES : G.wave);
  if (G.endless) { G.endRec = R.wave > Math.max(WAVES, SV.endless[id] || 0); SV.endless[id] = Math.max(SV.endless[id] || 0, R.wave) }
  for (const k in R.seen) { const v = R.seen[k] - (was.seen[k] || 0); if (ENEMIES[k]) SV.seen[k] = (SV.seen[k] || 0) + v; else if (BOSSES[k]) SV.bseen[k] = (SV.bseen[k] || 0) + v }
  G.settled = { kills: G.kills, seen: Object.assign({}, R.seen) };
  [5, 10, 15].forEach((w, i) => { const b = G.ST.bosses[i]; if (G.wave >= w && SV.bseen[b] === undefined) SV.bseen[b] = 0 });
  if (win && !G.endless) { SV.clear[id] = Math.max(SV.clear[id] || 0, G.diff + 1); if (G.ST.av && !SV.avatars.includes(G.ST.av)) { SV.avatars.push(G.ST.av); news.push({ pic: aIcon(G.ST.av), t: `新化身「${AVATARS[G.ST.av].n}」`, d: AVATARS[G.ST.av].d }) } if (G.stageIdx < STAGES.length - 1 && G.diff === 0 && SV.clear[id] === 1) news.push({ pic: bIcon(STAGES[G.stageIdx + 1].bosses[2]), t: `新的山头「${STAGES[G.stageIdx + 1].n}」`, d: STAGES[G.stageIdx + 1].d }) }
  featScan(R, news); saveStore(); return news;
}
function showResult(win) {
  const news = settle(win), R = G.run, end = G.endless, more = win && !end; popsOff(); joyEnd(); musGo(''); if (win) sfx('win'); $('#hud').classList.add('hide');
  $('#s-result').innerHTML = `<div class="panel paper"><div class="big${win || end ? ' win' : ''}">${end ? '无尽' : win ? '荡平' : '力竭'}</div><div class="sub">${G.ST.n} · ${G.D.n} · ${G.H.n}${end ? `（止于第${cnNum(G.wave)}波${G.endRec ? '，新纪录' : ''}）` : win ? '' : `（倒在第${cnNum(G.wave)}波）`}</div>
  <div class="sc"><div class="stats"><div><b>${end ? R.wave : (win ? WAVES : G.wave - 1) + '/' + WAVES}</b>打完的波</div><div><b>${G.kills}</b>斩妖</div><div><b>${G.lvl}</b>等级</div><div><b>${R.goldTot}</b>魂玉</div></div>
  ${more ? '<div class="endtip">还没打够？可以带着这一身接着打<b>无尽</b>：每波都带词条，妖物一波比一波狠，看能撑到第几波。倒下也不丢这次通关。</div>' : ''}
  ${news.length ? `<div class="unl"><h3>新得</h3>${news.map(n => `<div class="u">${n.pic ? `<img src="${n.pic}" alt="">` : `<img src="${hIcon(n.hero)}" alt="">`}<div><b>${n.t}</b><br>${n.d}</div></div>`).join('')}</div>` : ''}
  ${buildHtml()}${barsHtml()}</div><div class="row2"><button class="btn sm" id="rsBack">回营</button><button class="btn ${more ? 'sm' : 'red'}" id="rsAgain">再来一局</button>${more ? '<button class="btn red" id="rsEnd">打无尽</button>' : ''}</div></div>`;
  let armed = false; setTimeout(() => armed = true, 700);
  $('#rsAgain').onclick = () => { if (!armed) return; click(); startRun(G.hero, G.stageIdx, G.diff, G.avatar, G.startW) }; $('#rsBack').onclick = () => { if (!armed) return; click(); openPrep() };
  if (more) $('#rsEnd').onclick = () => { if (!armed || G.state !== 'win') return; sfx('boss'); scr(''); $('#hud').classList.remove('hide'); musGo(STG_MUS[G.stageIdx]); goEndless() };
  scr('s-result');
}

/* —— 图鉴 —— */
const CDX = { tab: 'w', sel: null };
function openCodex() { $('#s-codex').innerHTML = `<h2>图鉴</h2><div class="tabs">${[['w', '契兽'], ['i', '灵物'], ['s', '羁绊'], ['m', '妖物'], ['b', '凶兽']].map(([k, n]) => `<button class="chip" data-k="${k}">${n}</button>`).join('')}</div><div class="body" id="cBody"></div><div class="detail paper hide" id="cDet"></div><button class="btn sm back" id="cBack">返回</button>`; $('#cBack').onclick = () => { click(); openTitle() }; document.querySelectorAll('#s-codex .tabs .chip').forEach(b => b.onclick = () => { click(); CDX.tab = b.dataset.k; CDX.sel = null; codexBody() }); scr('s-codex'); codexBody() }
function featFor(kind, id) { const f = FEATS.find(f => f.rw.some(r => r[0] === kind && r[1] === id)); return f ? f.d : '' }
function codexBody() {
  document.querySelectorAll('#s-codex .tabs .chip').forEach(b => b.classList.toggle('sel', b.dataset.k === CDX.tab)); const B = $('#cBody'), D = $('#cDet'); D.classList.add('hide'); let h = '';
  if (CDX.tab === 'w') { h = `<p class="cp">七种属性 × 四种形态。同一只可以重复带；两只同名同阶的合成升一阶：凡 → 灵 → 仙 → 神，到神阶就觉醒。</p><div class="grid4"><div></div>${FORM_KEYS.map(f => `<div class="hd">${FORMS[f].n}</div>`).join('')}`; for (const e of EL_KEYS) { h += `<div class="hd" style="color:${ELS[e].c}">${ELS[e].n}</div>`; for (const f of FORM_KEYS) { const id = W_KEYS.find(k => WEAPONS[k].el === e && WEAPONS[k].form === f), ok = SV.beasts.includes(id); h += `<button class="cell${ok ? '' : ' lock'}" data-id="${id}"><img src="${wIcon(id)}" alt=""><span>${ok ? WEAPONS[id].n : '？'}</span></button>` } } h += '</div>' }
  else if (CDX.tab === 'i') h = `<p class="cp">集市里买，或者从灵物匣里开。大多可以叠着带。</p>` + [0, 1, 2, 3].map(t => `<div class="sec" style="color:${TIER_C[t]}">${TIERS[t]}阶</div><div class="gridM g5">${I_KEYS.filter(id => ITEMS[id].t === t).map(id => `<button class="cell" data-id="${id}"><img src="${iIcon(id)}" alt=""><span>${ITEMS[id].n}</span></button>`).join('')}</div>`).join('');
  else if (CDX.tab === 's') h = Object.keys(SYN).map(k => `<div class="feat"><div><b style="color:${(ELS[k] || { c: '#6a5a44' }).c}">${(ELS[k] || FORMS[k]).n} · ${SYN[k].n}</b>${SYN[k].d.map((d, i) => `<br>${[2, 4, 6][i]} 只：${d}`).join('')}</div></div>`).join('') + `<p class="cp">同名的契兽重复带也算数，人物的本命兵器也算一只。</p>`;
  else if (CDX.tab === 'm') h = STAGES.map(s => `<div class="sec">${s.n} · ${s.sub}</div><div class="gridM">${s.roster.map(id => { const n = SV.seen[id] || 0; return `<button class="cell${n ? '' : ' lock'}" data-id="${id}"><img src="${mIcon(id)}" alt=""><span>${n ? ENEMIES[id].n : '？'}</span><small>${n ? '斩 ' + fmtNum(n) : ''}</small></button>` }).join('')}</div>`).join('');
  else h = STAGES.map(s => `<div class="sec">${s.n} · ${s.sub}</div><div class="gridM" style="grid-template-columns:repeat(3,1fr)">${s.bosses.map(id => { const seen = SV.bseen[id] !== undefined, n = SV.bseen[id] || 0; return `<button class="cell${seen ? '' : ' lock'}" data-id="${id}"><img src="${bIcon(id)}" alt="" style="width:92%;height:66%"><span>${seen ? BOSSES[id].n : '？'}</span><small>${n ? '诛 ' + n : seen ? '见过' : ''}</small></button>` }).join('')}</div>`).join('');
  B.innerHTML = h; B.querySelectorAll('.cell').forEach(b => b.onclick = () => { click(); B.querySelectorAll('.cell').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); codexDetail(b.dataset.id, b.classList.contains('lock')) });
}
function codexDetail(id, lock) {
  const D = $('#cDet'); let h = '';
  if (CDX.tab === 'w') { const W = WEAPONS[id]; h = lock ? `<h3>？？</h3>${tagHtml(W)}<div>解锁：${featFor('w', id)}</div>` : `<h3>${W.n}</h3><div>${tagHtml(W)}</div><div class="ds">${W.d}</div><div class="ev on"><span class="seal">神阶</span> <b>${W.evo.n}</b>：${W.evo.d}</div>${wTable(id, -1)}<div class="q">${W.src}</div>` }
  else if (CDX.tab === 'i') { const I = ITEMS[id]; h = `<h3>${I.n} ${tierSeal(I.t)}</h3>${itemDesc(id)}${I.max ? `<div class="sm2">最多带 ${I.max} 件</div>` : ''}${I.src ? `<div class="q">${I.src}</div>` : ''}` }
  else if (CDX.tab === 'm') { const E = ENEMIES[id]; h = lock ? `<h3>？？</h3><div>还没遇到过。</div>` : `<h3>${E.n}</h3><div>${{ chase: '直直冲你来', weave: '成群，绕着弯扑过来', hop: '一跳一跳地靠近', charge: '先蓄势（身上发红、地上一道红印），再猛冲一段', shoot: '隔着一段距离朝你吐东西', bomb: '跑到跟前鼓起来炸开，离远点' }[E.ai]}。${E.split ? '打死后散成几条小的。' : ''}</div><div class="q">${E.src}</div>` }
  else if (CDX.tab === 'b') { const E = BOSSES[id], pn = { dash: '冲撞', clone: '幻影突袭', fan: '扇形弹', ring: '环形弹', spiral: '旋弹', summon: '唤妖', slam: '落地重击', leap: '扑跃', beam: '光束横扫', pull: '吸人', trail: '脚下起火' }; h = lock ? `<h3>？？</h3><div>还没遇到过。</div>` : `<h3>${E.n}${E.final ? ' <span class="seal">山主</span>' : ''}</h3><div>招式：${[...new Set(E.pats.map(p => pn[p[0]]))].join('、')}。血掉到一半会发狂。${E.final ? '' : '第五、第十波路过，一波打完还活着就走了；留下它能开一个好匣子。'}</div><div class="q">${E.src}</div>` }
  D.innerHTML = h; D.classList.remove('hide');
}
function openFeats() {
  const done = FEATS.filter(f => SV.feats[f.id]).length; $('#s-feats').innerHTML = `<h2>功绩 <small style="font-size:15px;font-family:var(--serif)">${done} / ${FEATS.length}　累计斩妖 ${fmtNum(SV.totalKills)}</small></h2><div class="body">${FEATS.map(f => { const hs = f.rw.filter(r => r[0] === 'h').map(r => HEROES[r[1]].n), ws = f.rw.filter(r => r[0] === 'w').map(r => WEAPONS[r[1]].n), rw = (hs.length ? '人物「' + hs.join('、') + '」' : '') + (hs.length && ws.length ? '，' : '') + (ws.length ? '契兽「' + ws.join('、') + '」' : ''); return `<div class="feat${SV.feats[f.id] ? ' done' : ''}"><div class="mk">成</div><div><b>${f.n}</b>　${f.d}${rw ? `<small>解锁${rw}</small>` : ''}</div></div>` }).join('')}</div><button class="btn sm back" id="fBack">返回</button>`;
  $('#fBack').onclick = () => { click(); openTitle() }; scr('s-feats');
}

/* —— 设置 —— */
function openSet(inRun) {
  const o = SV.opt; $('#s-set').innerHTML = `<div class="panel paper"><h2>设置</h2>
  <div class="setrow"><span>配乐</span><input type="range" min="0" max="100" value="${Math.round(o.vm * 100)}" id="oVm"></div><div class="setrow"><span>音效</span><input type="range" min="0" max="100" value="${Math.round(o.vs * 100)}" id="oVs"></div>
  <div class="setrow"><span>伤害数字</span><button class="tog${o.dmg ? ' on' : ''}" id="oDmg"></button></div><div class="setrow"><span>震屏</span><button class="tog${o.shake ? ' on' : ''}" id="oShake"></button></div><div class="setrow"><span>特效从简</span><button class="tog${o.low ? ' on' : ''}" id="oLow"></button><small style="font-size:11.5px;color:var(--ink2)">手机发烫或卡顿时打开</small></div>
  ${inRun ? '' : `<div class="setrow" style="align-items:flex-start"><span>存档码</span><div style="flex:1"><textarea id="oCode" spellcheck="false"></textarea><div class="row2" style="margin-top:4px;justify-content:flex-start"><button class="btn sm" id="oExp">生成并复制</button><button class="btn sm" id="oImp">读入</button></div></div></div><div class="setrow"><span>从头再来</span><button class="btn sm" id="oReset">清空存档</button></div>`}
  <div class="row2"><button class="btn red" id="oOk">好了</button></div></div>`;
  $('#oVm').oninput = e => { o.vm = e.target.value / 100; applyOpt() }; $('#oVs').oninput = e => { o.vs = e.target.value / 100; applyOpt() }; $('#oVs').onchange = () => { sndInit(); sfx('level') };
  $('#oDmg').onclick = e => { o.dmg = !o.dmg; e.target.classList.toggle('on', o.dmg); applyOpt() }; $('#oShake').onclick = e => { o.shake = !o.shake; e.target.classList.toggle('on', o.shake); applyOpt() }; $('#oLow').onclick = e => { o.low = !o.low; e.target.classList.toggle('on', o.low); if (!o.low) { PERF.q = 0; if (CV) resizeCanvas() } applyOpt() };
  $('#oOk').onclick = () => { click(); saveStore(); pop('s-set', false) };
  if (!inRun) {
    $('#oExp').onclick = () => { const s = btoa(unescape(encodeURIComponent(JSON.stringify(SV)))); $('#oCode').value = s; try { navigator.clipboard.writeText(s).then(() => toast('已复制'), () => toast('已生成，长按文本框复制')) } catch (e) { toast('已生成，长按文本框复制') } };
    $('#oImp').onclick = () => { try { const o2 = JSON.parse(decodeURIComponent(escape(atob($('#oCode').value.trim())))); if (!o2 || o2.v !== 2) throw 0; SV = Object.assign(SV, o2); saveStore(); applyOpt(); toast('读好了'); pop('s-set', false) } catch (e) { toast('这串存档码不对') } };
    let q = 0; $('#oReset').onclick = e => { if (!q) { q = 1; e.target.textContent = '再点一次，真的清空' } else { try { localStorage.removeItem(SAVE_KEY) } catch (er) { } location.reload() } };
  }
  pop('s-set', true);
}
