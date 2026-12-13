/* ================= 界面：存档、标题、出征、升级选卡、宝箱、暂停、结算、图鉴、功绩、设置 ================= */
const $ = s => document.querySelector(s);
const SAVE_KEY = 'dyl_v1';
let SV = { v: 1, clear: {}, heroes: ['houyi', 'xingtian'], beasts: W_START.slice(), avatars: ['bo'], feats: {}, totalKills: 0, runs: 0, wins: 0, seen: {}, bseen: {}, last: { hero: 'houyi', stage: 0, diff: 0, av: 'bo' }, opt: { vm: .6, vs: .7, dmg: true, shake: true } };
function saveLoad() { try { const s = localStorage.getItem(SAVE_KEY); if (s) { const o = JSON.parse(s); for (const k in o) if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) SV[k] = Object.assign(SV[k] || {}, o[k]); else SV[k] = o[k] } } catch (e) { } applyOpt() }
function saveStore() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)) } catch (e) { } cloudPush() }
/* 云存档：页面在 claude.ai 上打开时，把存档另存一份到账号名下（换手机、清缓存都还在）；拿不到就只用本机的 */
const CLOUD = { ref: null, ready: false, t: 0 };
function progress(o) { return (o.totalKills || 0) + (o.runs || 0) * 50 + Object.keys(o.feats || {}).length * 1000 }
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) return; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; CLOUD.ref = db.doc('data/users/' + id + '/save'); let snap = await CLOUD.ref.get(); for (let i = 0; i < 3 && snap.metadata && snap.metadata.fromCache; i++) { await new Promise(r => setTimeout(r, 4000)); snap = await CLOUD.ref.get() } if (snap.metadata && snap.metadata.fromCache) return;
    if (snap.exists) { const d = snap.data(); if (d && d.save) { const o = JSON.parse(d.save); if (o && o.v === 1 && progress(o) > progress(SV)) { for (const k in o) SV[k] = o[k]; try { localStorage.setItem(SAVE_KEY, JSON.stringify(SV)) } catch (e) { } applyOpt(); if ($('#s-title').classList.contains('on')) toast('已读回云端存档') } } }
    CLOUD.ready = true; if (!snap.exists || progress(SV) > 0) cloudPush();
  } catch (e) { }
}
function cloudPush() { if (!CLOUD.ready || !CLOUD.ref) return; clearTimeout(CLOUD.t); CLOUD.t = setTimeout(() => { try { CLOUD.ref.set({ save: JSON.stringify(SV), at: Date.now() }).catch(() => { }) } catch (e) { } }, 1500) }
function applyOpt() { SND.vm = SV.opt.vm; SND.vs = SV.opt.vs; sndVol(); OPT.dmgText = SV.opt.dmg; OPT.shake = SV.opt.shake; if (SV.opt.low) { OPT.fxLow = true; if (PERF.q < 1) { PERF.q = 1; if (CV) resizeCanvas() } } else if (PERF.q === 0) OPT.fxLow = false }
function toast(t) { const e = $('#toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.opacity = 0, 1800) }
function scr(id) { for (const s of document.querySelectorAll('.scr:not(.pop)')) s.classList.toggle('on', s.id === id) }
function pop(id, on) { $('#' + id).classList.toggle('on', on) }
const URLC = {};
function url(key, mk) { return URLC[key] || (URLC[key] = mk().toDataURL()) }
function wIcon(id) { return url('w' + id, () => SPR.wicon[id].cv) }
function rIcon(id) { return url('r' + id, () => SPR.ricon[id].cv) }
function mIcon(id) { return url('m' + id, () => bakeMonster(id).f[1].cv) }
function bIcon(id) { return url('b' + id, () => bake(130, 110, () => { c.translate(0, 12); drawBossArt(id, { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 }, 1.2) }, 2).cv) }
function aIcon(id) { return url('a' + id, () => bake(96, 96, () => { c.translate(-4, 12); c.scale(.82, .82); drawBossArt(id, { face: 1, st: 'idle', flinch: 0, b: { mouth: .4, armor: 4, heads: [] }, tails: 9 }, 1.2, AART) }, 2).cv) }
function pIcon(k) { return url('p' + k, () => SPR.pick[k].cv) }
function tagHtml(W) { return `<span class="tag" style="background:${ELS[W.el].c}">${ELS[W.el].n}</span><span class="tag form">${FORMS[W.form].n}</span>` }
const SRC_N = { sig: 0, ult: '化身', syn_fire: '燎原（火）', syn_thunder: '天罚（雷）', syn_wind: '扶摇（风）', nuke: '雷符', self: '' };
function srcName(k) { return WEAPONS[k] ? (owned(k) && owned(k).evo ? WEAPONS[k].evo.n : WEAPONS[k].n) : k === 'sig' ? G.H.sig.n + '（本命）' : SRC_N[k] || k }
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function cnNum(n) { return n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : n % 10 ? CN[Math.floor(n / 10)] + '十' + CN[n % 10] : CN[n / 10] + '十' }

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
  g.save(); g.translate(w * .2, h * .735); g.scale(u * 3.1, u * 3.1); withCtx(g, () => HART.houyi(.3, false, {})); g.restore();
  g.strokeStyle = 'rgba(28,25,21,.7)'; g.lineWidth = u * 1.2; g.lineCap = 'round'; seed(3); for (let i = 0; i < 9; i++) { const x = w * (.1 + rnd() * .5), y = h * (.26 + rnd() * .12), s = u * (3 + rnd() * 4); g.beginPath(); g.moveTo(x - s, y - s * .4); g.quadraticCurveTo(x - s * .3, y - s * .8, x, y); g.quadraticCurveTo(x + s * .3, y - s * .8, x + s, y - s * .4); g.stroke() }
  seed((Date.now() ^ 99) >>> 0);
}
const STG_TONE = { qingqiu: ['#dfe0b4', 'rgba(70,110,70,.55)', 'rgba(40,70,44,.75)'], guishan: ['#ddd6c6', 'rgba(110,100,90,.5)', 'rgba(60,54,48,.78)'], gouwu: ['#e6ecee', 'rgba(120,140,165,.45)', 'rgba(60,76,96,.7)'], donghai: ['#d6e0d2', 'rgba(60,120,130,.45)', 'rgba(30,76,86,.72)'], buzhou: ['#d8b494', 'rgba(130,60,40,.5)', 'rgba(60,24,18,.8)'] };
function paintStage(cv, i) {
  const ST = STAGES[i], w = cv.width = 640, h = cv.height = 360, g = cv.getContext('2d'), T = STG_TONE[ST.id]; g.fillStyle = T[0]; g.fillRect(0, 0, w, h);
  g.fillStyle = i === 2 ? '#f6f6f0' : '#c2402c'; g.globalAlpha = i === 2 ? .9 : .85; g.beginPath(); g.arc(w * .2, h * .3, 34, 0, TAU); g.fill(); g.globalAlpha = 1;
  ridge(g, w, h * .62, 70, 30 + i * 7, T[1], T[1].replace(/[\d.]+\)$/, '0)'), h);
  g.save(); g.translate(w * .68, h * .56); g.scale(1.55, 1.55); withCtx(g, () => { glow(0, 0, 80, 'rgba(255,250,235,.45)'); drawBossArt(ST.bosses[2], { face: -1, st: 'idle', flinch: 0, b: { mouth: .5, armor: 4, heads: [] }, tails: 9 }, 1.2) }); g.restore();
  ridge(g, w, h * .95, 44, 60 + i * 5, T[2], T[2], h); seed((Date.now() ^ 7) >>> 0);
}

/* —— 标题 —— */
function buildTitle() {
  $('#s-title').innerHTML = `<canvas></canvas><div class="name">山海荡妖录</div><div class="sub">山海经<br>割草肉鸽</div><div class="menu"><button class="btn red" id="tGo" style="font-size:30px">出 征</button><div class="row"><button class="btn sm" id="tCodex">图鉴</button><button class="btn sm" id="tFeats">功绩</button><button class="btn sm" id="tSet">设置</button></div></div><div class="ver">十二分钟一局 · 拖动走位，招式自动放</div>`;
  $('#tGo').onclick = () => { click(); openPrep() }; $('#tCodex').onclick = () => { click(); openCodex() }; $('#tFeats').onclick = () => { click(); openFeats() }; $('#tSet').onclick = () => { click(); openSet(false) };
}
function openTitle() { scr('s-title'); $('#hud').classList.add('hide'); RUNNING = false; const cv = $('#s-title canvas'); if (!cv.dataset.done || cv.width < 10) { paintTitle(cv); cv.dataset.done = 1 } musGo('title'); MENU.prep = false }
function click() { sndInit(); sfx('click') }

/* —— 出征 —— */
const MENU = { prep: false, sel: null };
function openPrep() {
  const L = SV.last, sel = MENU.sel = { hero: SV.heroes.includes(L.hero) ? L.hero : 'houyi', stage: L.stage || 0, diff: L.diff || 0, av: SV.avatars.includes(L.av) ? L.av : 'bo' };
  if (sel.stage > 0 && !SV.clear[STAGES[sel.stage - 1].id]) sel.stage = 0;
  $('#s-prep').innerHTML = `<h2>出征</h2><div class="stages" id="stgs">${STAGES.map((s, i) => `<button class="stg" data-i="${i}"><canvas></canvas><b>${s.n}<small>${s.sub}</small></b><p>${s.d}</p><div class="st"></div></button>`).join('')}</div>
  <div class="diffs" id="diffs"></div>
  <div class="heroBox paper" id="heroBox"><button class="arr l" id="hL">〈</button><canvas width="300" height="400"></canvas><div class="info"></div><button class="arr r" id="hR">〉</button></div>
  <div class="pool" id="pool"></div>
  <div class="avRow" id="avRow"></div><div class="avDesc" id="avDesc"></div>
  <div class="goRow"><button class="btn red" id="pGo">出 发</button><button class="btn sm" id="pBack">返回</button></div>`;
  document.querySelectorAll('#stgs .stg').forEach(b => { const i = +b.dataset.i; paintStage(b.querySelector('canvas'), i); b.onclick = () => { click(); if (stageOpen(i)) { sel.stage = i; if (sel.diff > (SV.clear[STAGES[i].id] || 0)) sel.diff = 0; refreshPrep() } else toast('先通关上一座山') } });
  $('#hL').onclick = () => { click(); heroStep(-1) }; $('#hR').onclick = () => { click(); heroStep(1) };
  $('#pBack').onclick = () => { click(); openTitle() };
  $('#pGo').onclick = () => { sndInit(); if (!SV.heroes.includes(sel.hero)) { toast('这位还没解锁'); return } sfx('boss'); SV.last = { hero: sel.hero, stage: sel.stage, diff: sel.diff, av: sel.av }; saveStore(); startRun(sel.hero, sel.stage, sel.diff, sel.av) };
  scr('s-prep'); $('#hud').classList.add('hide'); RUNNING = false; musGo('title'); MENU.prep = true; refreshPrep(); setTimeout(() => { const b = document.querySelector('#stgs .stg.sel'); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }) }, 30);
}
function stageOpen(i) { return i === 0 || !!SV.clear[STAGES[i - 1].id] }
function heroStep(d) { const s = MENU.sel, i = H_KEYS.indexOf(s.hero); s.hero = H_KEYS[(i + d + H_KEYS.length) % H_KEYS.length]; refreshPrep() }
function refreshPrep() {
  const s = MENU.sel, ST = STAGES[s.stage], cl = SV.clear[ST.id] || 0;
  document.querySelectorAll('#stgs .stg').forEach(b => { const i = +b.dataset.i, c1 = SV.clear[STAGES[i].id] || 0; b.classList.toggle('sel', i === s.stage); b.classList.toggle('lock', !stageOpen(i)); b.querySelector('.st').innerHTML = ['通', '凶', '煞'].slice(0, c1).map(x => `<span class="seal">${x}</span>`).join('') });
  $('#diffs').innerHTML = '难度' + DIFFS.map((d, i) => `<button class="chip${i === s.diff ? ' sel' : ''}" data-i="${i}" ${i > cl ? 'disabled' : ''}>${d.n}</button>`).join('') + (cl < 2 ? `<span style="color:var(--ink2);font-size:11.5px">通关后开更高难度</span>` : '');
  document.querySelectorAll('#diffs .chip').forEach(b => b.onclick = () => { click(); s.diff = +b.dataset.i; refreshPrep() });
  const H = HEROES[s.hero], ok = SV.heroes.includes(s.hero), hb = $('#heroBox'); hb.classList.toggle('lock', !ok);
  hb.querySelector('.info').innerHTML = `<h3>${H.n}<small>${H.t}</small></h3><div class="sig"><span class="seal">${H.sig.n}</span> <span class="tag form">${FORMS[H.sig.form].n}</span>${H.sig.d}</div><div>天赋：${H.pas}</div><div>生命 ${H.hp}　脚力 ${H.spd}</div>${ok ? `<div class="lore">${H.lore}</div>` : `<div class="lk">未解锁：${H.unlock}</div>`}`;
  $('#avRow').innerHTML = A_KEYS.map(k => `<button class="av${k === s.av ? ' sel' : ''}${SV.avatars.includes(k) ? '' : ' lock'}" data-k="${k}"><img src="${aIcon(k)}" alt="${AVATARS[k].n}"></button>`).join('');
  document.querySelectorAll('#avRow .av').forEach(b => b.onclick = () => { click(); const k = b.dataset.k; if (SV.avatars.includes(k)) { s.av = k; refreshPrep() } else { $('#avDesc').innerHTML = `<b>${AVATARS[k].n}</b>未解锁：${AVATARS[k].unlock}` } });
  const A = AVATARS[s.av]; $('#avDesc').innerHTML = `<b>化身 · ${A.n}</b>${A.d}`;
  $('#pool').innerHTML = `<span>这局能遇到的契兽 ${SV.beasts.length}/16（图鉴里看怎么解锁）</span><div>${EL_KEYS.map(e => FORM_KEYS.map(f => { const id = W_KEYS.find(k => WEAPONS[k].el === e && WEAPONS[k].form === f); return `<i class="${SV.beasts.includes(id) ? '' : 'lock'}" style="border-color:${ELS[e].c}"><img src="${wIcon(id)}" alt=""></i>` }).join('')).join('')}</div>`;
}
function drawHeroPreview(now) { const cv = $('#heroBox canvas'); if (!cv) return; const g = cv.getContext('2d'); g.clearRect(0, 0, 300, 400); g.save(); g.translate(150, 250); g.scale(9, 9); withCtx(g, () => { g.fillStyle = 'rgba(30,24,18,.16)'; g.beginPath(); g.ellipse(0, 15.5, 9, 2.6, 0, 0, TAU); g.fill(); HART[MENU.sel.hero](now / 1000, false, {}) }); g.restore() }

/* —— 战斗界面 —— */
const HUDS = { sec: -1, kills: -1, lvl: -1, ult: -2, boss: null, bhp: -1, build: '' };
function hudReset() { for (const k in HUDS) HUDS[k] = k === 'boss' ? null : k === 'build' ? '' : -1; $('#build').innerHTML = ''; $('#syns').innerHTML = ''; $('#bossbar').classList.add('hide'); $('#hud').classList.remove('boss'); $('#banner').innerHTML = ''; const tp = $('#tip'); if (SV.runs < 2) { tp.style.opacity = 1; setTimeout(() => tp.style.opacity = 0, 6000) } else tp.style.opacity = 0 }
function hudUpdate() {
  const s = Math.floor(G.t); if (s !== HUDS.sec) { HUDS.sec = s; $('#timer').textContent = G.t >= RUN_LEN && !G.finalDead ? '决战' : fmtTime(G.t) }
  if (G.kills !== HUDS.kills) { HUDS.kills = G.kills; $('#kills').textContent = '斩 ' + G.kills } if (G.lvl !== HUDS.lvl) { HUDS.lvl = G.lvl; $('#lvl').textContent = cnNum(G.lvl) + '级' }
  $('#xpbar i').style.width = (G.xp / G.need * 100).toFixed(1) + '%';
  const u = G.ult, p = u.on > 0 ? Math.round(u.on / 8 * 100) : Math.floor(u.c / u.need * 100); if (p !== HUDS.ult || (u.on > 0) !== HUDS.uon) { HUDS.ult = p; HUDS.uon = u.on > 0; const b = $('#ultBtn'); b.style.setProperty('--p', Math.min(100, p)); b.classList.toggle('ready', u.on <= 0 && u.c >= u.need); b.classList.toggle('on', u.on > 0); b.querySelector('span').textContent = AVATARS[G.avatar].n; b.querySelector('small').textContent = u.on > 0 ? '化身中' : u.c >= u.need ? '点我' : p + '%' }
  const b = G.boss; if (b !== HUDS.boss) { HUDS.boss = b; $('#bossbar').classList.toggle('hide', !b); $('#hud').classList.toggle('boss', !!b); if (b) $('#bossbar b').textContent = b.B.n } if (b) { const hp = Math.ceil(b.hp / b.mhp * 200); if (hp !== HUDS.bhp) { HUDS.bhp = hp; $('#bossbar i').style.width = hp / 2 + '%' } }
  const key = G.weapons.map(w => w.id + w.lv + (w.evo ? 'e' : '')).join() + '|' + G.relics.map(r => r.id + r.lv).join() + '|' + G.synN; if (key !== HUDS.build) { HUDS.build = key; $('#build').innerHTML = `<div class="row">${G.weapons.map(w => `<div class="ic${w.evo ? ' evo' : ''}"><img src="${wIcon(w.id)}" alt=""><em>${w.evo ? '觉' : w.lv}</em></div>`).join('')}</div><div class="row">${G.relics.map(r => `<div class="ic"><img src="${rIcon(r.id)}" alt=""><em>${r.lv}</em></div>`).join('')}</div>`; $('#syns').innerHTML = Object.keys(G.syn).filter(k => G.syn[k]).map(k => `<span style="background:${(ELS[k] || { c: '#6a5a44' }).c}">${SYN[k].n}${G.syn[k] > 1 ? '·极' : ''}</span>`).join('') }
}
function banner(text, kind) { const box = $('#banner'); if (G && G.nofx) return; for (const e of box.querySelectorAll(kind === 0 ? '.b0' : '.b1,.b2,.b3')) e.parentNode.remove(); const d = document.createElement('div'); d.className = 'b' + kind; d.textContent = text; const wrap = document.createElement('p'); wrap.style.margin = '4px 0'; wrap.appendChild(d); box.appendChild(wrap); setTimeout(() => wrap.remove(), 2200) }

/* —— 升级三选一 —— */
function upText(id, lv) { const W = WEAPONS[id], a = [], d = k => W[k] ? [W[k][lv - 2], W[k][lv - 1]] : null; let x; if ((x = d('dmg')) && x[1] !== x[0]) a.push('伤害 +' + Math.round((x[1] / x[0] - 1) * 100) + '%'); if ((x = d('num')) && x[1] !== x[0]) a.push((id === 'bashe' ? '蛇身 +' : '数量 +') + (x[1] - x[0])); if ((x = d('cd')) && x[1] !== x[0]) a.push('间隔 -' + Math.round((1 - x[1] / x[0]) * 100) + '%'); if ((x = d('pierce')) && x[1] !== x[0]) a.push('穿透 +' + (x[1] - x[0])); if ((x = d('bounce')) && x[1] !== x[0]) a.push('弹射 +' + (x[1] - x[0])); if ((x = d('rad')) && x[1] !== x[0]) a.push('范围 +' + Math.round((x[1] / x[0] - 1) * 100) + '%'); if ((x = d('dur')) && x[1] !== x[0]) a.push('持续 +' + Math.round((x[1] / x[0] - 1) * 100) + '%'); return a.join('，') }
function synHint(W) { const a = []; for (const k of [W.el, W.form]) { const n = (G.synC[k] || 0) + 1, nm = (ELS[k] || FORMS[k]).n; if (n === 3) a.push(`凑成羁绊「${SYN[k].n}」`); else if (n === 4) a.push(`「${SYN[k].n}」升到极`); else if (n === 2) a.push(`${nm} 2/3`) } return a.join('　') }
function cardHtml(ch, tag = 'button') {
  let pic = '', name = '', tags = '', desc = '', em = '', hint = '', cls = 'card paper';
  if (ch.k === 'w') { const W = WEAPONS[ch.id]; pic = wIcon(ch.id); name = W.n; tags = tagHtml(W); if (ch.nw || ch.lv === 1) { desc = W.d; em = '<em class="nw">新</em>'; hint = synHint(W) } else { desc = upText(ch.id, ch.lv); em = `<em>${cnNum(ch.lv)}级</em>`; if (ch.lv === WMAX) hint = `满级后带着「${RELICS[KEY_RELIC[W.el]].n}」就能觉醒` } }
  else if (ch.k === 'evo') { const W = WEAPONS[ch.id]; pic = wIcon(ch.id); name = W.evo.n; tags = tagHtml(W); desc = W.evo.d; em = '<em>觉醒</em>'; cls += ' evo' }
  else if (ch.k === 'r') { const R = RELICS[ch.id], lv = ch.lv || 1; pic = rIcon(ch.id); name = R.n; desc = R.d.replace('{v}', R.v[lv - 1]); em = lv === 1 ? '<em class="nw">新</em>' : `<em>${cnNum(lv)}级</em>`; if (R.key) { tags = `<span class="tag" style="background:${ELS[R.key].c}">${ELS[R.key].n}</span>`; if (lv === 1) hint = `带着它，满级的${ELS[R.key].n}属性契兽可以觉醒` } }
  else if (ch.k === 'heal') { pic = pIcon('heal'); name = '蟠桃'; desc = '回复三成生命' } else { pic = pIcon('nuke'); name = '砺刃'; desc = '所有伤害 +3%' }
  return `<${tag} class="${cls}"><div class="pic"><img src="${pic}" alt=""></div><div class="mid"><div><b>${name}</b>${tags}</div><p>${desc}</p>${hint ? `<div class="hint">${hint}</div>` : ''}</div>${em}</${tag}>`;
}
function showLevel(chs) {
  const el = $('#s-level'); el.innerHTML = `<h2>升到 ${cnNum(G.lvl - G.pend + 1)} 级<small>选一样</small></h2><div class="cards">${chs.map(c => cardHtml(c)).join('')}</div><div class="lvBtns"><button class="btn sm" id="rr" ${G.rerolls > 0 ? '' : 'disabled'}>换一批（剩 ${G.rerolls}）</button></div>`;
  let armed = false; setTimeout(() => armed = true, 260);     // 刚弹出来的一瞬间不收点击，免得走位的手指误点
  el.querySelectorAll('.card').forEach((b, i) => b.onclick = () => { if (!armed) return; sfx('click'); pop('s-level', false); choose(i); hudUpdate() });
  $('#rr').onclick = () => { if (armed && reroll()) sfx('click') };
  pop('s-level', true); joyEnd();
}
function showChest(got) {
  const el = $('#s-chest'); el.innerHTML = `<div class="box"><img src="${pIcon('chest')}" style="width:100%;height:100%" alt=""></div><h2>${got.length >= 5 ? '宝箱 · 五连！' : got.length >= 3 ? '宝箱 · 三连' : '宝箱'}</h2><div class="cards">${got.map(c => cardHtml(c, 'div')).join('')}</div><div class="lvBtns"><button class="btn red" id="ck">收下</button></div>`;
  el.querySelectorAll('.card').forEach((b, i) => { b.style.minHeight = got.length > 3 ? '62px' : '80px'; b.style.animationDelay = (.25 + i * .22) + 's' }); if (got.length > 3) el.querySelectorAll('.card .pic').forEach(p => { p.style.width = p.style.height = '46px' });
  let armed = false; setTimeout(() => armed = true, 300 + got.length * 200); $('#ck').onclick = () => { if (!armed) return; sfx('click'); pop('s-chest', false); closeChest(); hudUpdate() };
  pop('s-chest', true); joyEnd();
}
/* —— 暂停 / 结算 —— */
function buildHtml() { return `<div class="blist">${G.weapons.map(w => `<div class="it${w.evo ? ' evo' : ''}"><img src="${wIcon(w.id)}" alt="">${w.evo ? WEAPONS[w.id].evo.n : WEAPONS[w.id].n + ' ' + cnNum(w.lv) + '级'}</div>`).join('')}${G.relics.map(r => `<div class="it"><img src="${rIcon(r.id)}" alt="">${RELICS[r.id].n} ${cnNum(r.lv)}级</div>`).join('')}</div>` }
function barsHtml() { const e = Object.entries(G.dmgBy).filter(x => x[0] !== 'self').sort((a, b) => b[1] - a[1]).slice(0, 8), tot = Object.values(G.dmgBy).reduce((a, b) => a + b, 0) || 1, mx = e.length ? e[0][1] : 1; return `<div class="bars">${e.map(([k, v]) => `<div class="bar"><span>${srcName(k)}</span><div><i style="width:${(v / mx * 100).toFixed(0)}%;background:${WEAPONS[k] ? ELS[WEAPONS[k].el].c : '#6a5a44'}"></i></div><em>${fmtNum(v)}　${Math.round(v / tot * 100)}%</em></div>`).join('')}</div>` }
function synHtml() { return `<div class="synl">${Object.keys(SYN).map(k => { const n = G.synC[k] || 0, t = G.syn[k]; return n >= 2 ? `<div class="${t ? 'on' : ''}"><span class="tag" style="background:${(ELS[k] || { c: '#6a5a44' }).c}">${(ELS[k] || FORMS[k]).n} ${n}</span>${t ? `「${SYN[k].n}」${SYN[k].d3}${t > 1 ? '；' + SYN[k].d4 : ''}` : `再来 ${3 - n} 只凑成「${SYN[k].n}」`}</div>` : '' }).join('')}</div>` }
function openPause() {
  if (!G || G.state !== 'play') return; G.state = 'paused'; joyEnd();
  $('#s-pause').innerHTML = `<div class="panel paper"><h2>歇一歇</h2><div class="sc"><div class="stats"><div><b>${fmtTime(G.t)}</b>时辰</div><div><b>${G.kills}</b>斩妖</div><div><b>${G.lvl}</b>等级</div><div><b>${Math.ceil(G.hp)}</b>生命</div></div>${buildHtml()}${synHtml()}${barsHtml()}</div><div class="row2"><button class="btn red" id="pzGo">继续</button><button class="btn sm" id="pzSet">设置</button><button class="btn sm" id="pzQuit">放弃这局</button></div></div>`;
  $('#pzGo').onclick = () => { click(); pop('s-pause', false); G.state = 'play' }; $('#pzSet').onclick = () => { click(); openSet(true) };
  let q = 0; $('#pzQuit').onclick = e => { click(); if (!q) { q = 1; e.target.textContent = '再点一次确认' } else { pop('s-pause', false); G.state = 'dead'; G.run.time = G.t; showResult(false) } };
  pop('s-pause', true);
}
function settle(win) {
  const R = G.run, news = []; SV.runs++; if (win) SV.wins++; SV.totalKills += G.kills; for (const k in R.seen) { if (ENEMIES[k]) SV.seen[k] = (SV.seen[k] || 0) + R.seen[k]; else if (BOSSES[k]) SV.bseen[k] = (SV.bseen[k] || 0) + R.seen[k] }
  for (const id of G.ST.bosses) if (G.bossIdx > G.ST.bosses.indexOf(id) && !SV.bseen[id]) SV.bseen[id] = 0;
  if (win) { const id = G.ST.id; SV.clear[id] = Math.max(SV.clear[id] || 0, G.diff + 1); if (!SV.avatars.includes(G.ST.av)) { SV.avatars.push(G.ST.av); news.push({ pic: aIcon(G.ST.av), t: `新化身「${AVATARS[G.ST.av].n}」`, d: AVATARS[G.ST.av].d }) } if (G.stageIdx < 4 && G.diff === 0 && SV.clear[id] === 1) news.push({ pic: bIcon(STAGES[G.stageIdx + 1].bosses[2]), t: `新的山头「${STAGES[G.stageIdx + 1].n}」`, d: STAGES[G.stageIdx + 1].d }) }
  for (const f of FEATS) if (!SV.feats[f.id] && f.chk(R, SV)) { SV.feats[f.id] = 1; for (const rw of [f.rw, f.rw2]) if (rw) { if (rw[0] === 'w' && !SV.beasts.includes(rw[1])) { SV.beasts.push(rw[1]); news.push({ pic: wIcon(rw[1]), t: `新契兽「${WEAPONS[rw[1]].n}」`, d: `功绩「${f.n}」：${WEAPONS[rw[1]].d}` }) } if (rw[0] === 'h' && !SV.heroes.includes(rw[1])) { SV.heroes.push(rw[1]); news.push({ pic: '', hero: rw[1], t: `新人物「${HEROES[rw[1]].n}」`, d: `功绩「${f.n}」：${HEROES[rw[1]].sig.d}` }) } } if (!f.rw) news.push({ pic: pIcon('chest'), t: `功绩「${f.n}」`, d: f.d }) }
  saveStore(); return news;
}
function showResult(win) {
  const news = settle(win), R = G.run; pop('s-level', false); pop('s-chest', false); joyEnd(); musGo(''); if (win) sfx('win');
  $('#s-result').innerHTML = `<div class="panel paper"><div class="big${win ? ' win' : ''}">${win ? '荡平' : '力竭'}</div><div class="sub">${G.ST.n} · ${G.D.n} · ${G.H.n}${win ? '' : G.t >= RUN_LEN ? '（倒在决战里）' : `（撑到 ${fmtTime(G.t)}）`}</div>
  <div class="sc"><div class="stats"><div><b>${fmtTime(R.time)}</b>时辰</div><div><b>${G.kills}</b>斩妖</div><div><b>${G.lvl}</b>等级</div><div><b>${R.bossKills}</b>凶兽</div></div>
  ${news.length ? `<div class="unl"><h3>新得</h3>${news.map(n => `<div class="u">${n.pic ? `<img src="${n.pic}" alt="">` : `<canvas class="hu" data-h="${n.hero}" width="76" height="76" style="width:38px;height:38px;flex:none"></canvas>`}<div><b>${n.t}</b><br>${n.d}</div></div>`).join('')}</div>` : ''}
  ${buildHtml()}${barsHtml()}</div><div class="row2"><button class="btn red" id="rsAgain">再来一局</button><button class="btn sm" id="rsBack">回营</button></div></div>`;
  $('#s-result').querySelectorAll('canvas.hu').forEach(cv => { const g = cv.getContext('2d'); g.translate(38, 44); g.scale(2.1, 2.1); withCtx(g, () => HART[cv.dataset.h](.3, false, {})) });
  let armed = false; setTimeout(() => armed = true, 700);
  $('#rsAgain').onclick = () => { if (!armed) return; click(); startRun(G.hero, G.stageIdx, G.diff, G.avatar) }; $('#rsBack').onclick = () => { if (!armed) return; click(); openPrep() };
  scr('s-result');
}

/* —— 图鉴 —— */
const CDX = { tab: 'w', sel: null };
function openCodex() { $('#s-codex').innerHTML = `<h2>图鉴</h2><div class="tabs">${[['w', '契兽'], ['r', '灵物'], ['s', '羁绊'], ['m', '妖物'], ['b', '凶兽']].map(([k, n]) => `<button class="chip" data-k="${k}">${n}</button>`).join('')}</div><div class="body" id="cBody"></div><div class="detail paper hide" id="cDet"></div><button class="btn sm back" id="cBack">返回</button>`; $('#cBack').onclick = () => { click(); openTitle() }; document.querySelectorAll('#s-codex .tabs .chip').forEach(b => b.onclick = () => { click(); CDX.tab = b.dataset.k; CDX.sel = null; codexBody() }); scr('s-codex'); codexBody() }
function featFor(kind, id) { const f = FEATS.find(f => (f.rw && f.rw[0] === kind && f.rw[1] === id) || (f.rw2 && f.rw2[0] === kind && f.rw2[1] === id)); return f ? f.d : '' }
function codexBody() {
  document.querySelectorAll('#s-codex .tabs .chip').forEach(b => b.classList.toggle('sel', b.dataset.k === CDX.tab)); const B = $('#cBody'), D = $('#cDet'); D.classList.add('hide'); let h = '';
  if (CDX.tab === 'w') { h = `<p style="font-size:12.5px;margin:0 0 6px">四种属性 × 四种形态，一格一只。同一行或同一列凑三只出羁绊。契兽升满六级，再带着同属性的灵珠，就能觉醒。</p><div class="grid4"><div></div>${FORM_KEYS.map(f => `<div class="hd">${FORMS[f].n}</div>`).join('')}`; for (const e of EL_KEYS) { h += `<div class="hd" style="color:${ELS[e].c}">${ELS[e].n}</div>`; for (const f of FORM_KEYS) { const id = W_KEYS.find(k => WEAPONS[k].el === e && WEAPONS[k].form === f), ok = SV.beasts.includes(id); h += `<button class="cell${ok ? '' : ' lock'}" data-id="${id}"><img src="${wIcon(id)}" alt=""><span>${ok ? WEAPONS[id].n : '？'}</span></button>` } } h += '</div>' }
  else if (CDX.tab === 'r') h = `<div class="gridM">${R_KEYS.map(id => `<button class="cell" data-id="${id}"><img src="${rIcon(id)}" alt=""><span>${RELICS[id].n}</span></button>`).join('')}</div>`;
  else if (CDX.tab === 's') h = Object.keys(SYN).map(k => `<div class="feat"><div><b style="color:${(ELS[k] || { c: '#6a5a44' }).c}">${(ELS[k] || FORMS[k]).n} · ${SYN[k].n}</b><br>三只：${SYN[k].d3}<br>四只：${SYN[k].d4}</div></div>`).join('') + `<p style="font-size:12px;color:var(--ink2)">人物的本命招也算一个形态。</p>`;
  else if (CDX.tab === 'm') h = STAGES.map(s => `<div class="sec">${s.n} · ${s.sub}</div><div class="gridM">${s.roster.map(id => { const n = SV.seen[id] || 0; return `<button class="cell${n ? '' : ' lock'}" data-id="${id}"><img src="${mIcon(id)}" alt=""><span>${n ? ENEMIES[id].n : '？'}</span><small>${n ? '斩 ' + fmtNum(n) : ''}</small></button>` }).join('')}</div>`).join('');
  else h = STAGES.map(s => `<div class="sec">${s.n} · ${s.sub}</div><div class="gridM" style="grid-template-columns:repeat(3,1fr)">${s.bosses.map(id => { const seen = SV.bseen[id] !== undefined, n = SV.bseen[id] || 0; return `<button class="cell${seen ? '' : ' lock'}" data-id="${id}"><img src="${bIcon(id)}" alt="" style="width:92%;height:66%"><span>${seen ? BOSSES[id].n : '？'}</span><small>${n ? '诛 ' + n : seen ? '见过' : ''}</small></button>` }).join('')}</div>`).join('');
  B.innerHTML = h; B.querySelectorAll('.cell').forEach(b => b.onclick = () => { click(); B.querySelectorAll('.cell').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); codexDetail(b.dataset.id, b.classList.contains('lock')) });
}
function codexDetail(id, lock) {
  const D = $('#cDet'); let h = '';
  if (CDX.tab === 'w') { const W = WEAPONS[id]; h = lock ? `<h3>？？</h3>${tagHtml(W)}<div>解锁：${featFor('w', id)}</div>` : `<h3>${W.n}</h3>${tagHtml(W)}<div>${W.d}</div><div>伤害 ${W.dmg[0]} → ${W.dmg[5]}${W.cd ? `　间隔 ${W.cd[0]} → ${W.cd[5]} 秒` : ''}</div><div><span class="seal">觉醒</span> <b>${W.evo.n}</b>：${W.evo.d}<br>条件：升满六级，并带着「${RELICS[KEY_RELIC[W.el]].n}」</div><div class="q">${W.src}</div>` }
  else if (CDX.tab === 'r') { const R = RELICS[id]; h = `<h3>${R.n}</h3><div>${R.d.replace('{v}', R.v.join(' / '))}（一到三级）</div><div class="q">${R.src}</div>` }
  else if (CDX.tab === 'm') { const E = ENEMIES[id]; h = lock ? `<h3>？？</h3><div>还没遇到过。</div>` : `<h3>${E.n}</h3><div>${{ chase: '直直冲你来', weave: '成群，绕着弯扑过来', hop: '一跳一跳地靠近', charge: '先蓄势（身上发红、地上一道红印），再猛冲一段', shoot: '隔着一段距离朝你吐东西', bomb: '跑到跟前鼓起来炸开，离远点' }[E.ai]}。${E.split ? '打死后散成几条小的。' : ''}</div><div class="q">${E.src}</div>` }
  else if (CDX.tab === 'b') { const E = BOSSES[id], pn = { dash: '冲撞', clone: '幻影突袭', fan: '扇形弹', ring: '环形弹', spiral: '旋弹', summon: '唤妖', slam: '落地重击', leap: '扑跃', beam: '光束横扫', pull: '吸人', trail: '脚下起火' }; h = lock ? `<h3>？？</h3><div>还没遇到过。</div>` : `<h3>${E.n}${E.final ? ' <span class="seal">山主</span>' : ''}</h3><div>招式：${[...new Set(E.pats.map(p => pn[p[0]]))].join('、')}。血掉到一半会发狂。</div><div class="q">${E.src}</div>` }
  D.innerHTML = h; D.classList.remove('hide');
}
function openFeats() {
  const done = FEATS.filter(f => SV.feats[f.id]).length; $('#s-feats').innerHTML = `<h2>功绩 <small style="font-size:15px;font-family:var(--serif)">${done} / ${FEATS.length}　累计斩妖 ${fmtNum(SV.totalKills)}</small></h2><div class="body">${FEATS.map(f => { const rw = [f.rw, f.rw2].filter(Boolean).map(r => r[0] === 'w' ? `契兽「${WEAPONS[r[1]].n}」` : `人物「${HEROES[r[1]].n}」`).join('、'); return `<div class="feat${SV.feats[f.id] ? ' done' : ''}"><div class="mk">成</div><div><b>${f.n}</b>　${f.d}${rw ? `<small>解锁${rw}</small>` : ''}</div></div>` }).join('')}</div><button class="btn sm back" id="fBack">返回</button>`;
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
    $('#oImp').onclick = () => { try { const o2 = JSON.parse(decodeURIComponent(escape(atob($('#oCode').value.trim())))); if (!o2 || o2.v !== 1) throw 0; SV = Object.assign(SV, o2); saveStore(); applyOpt(); toast('读好了'); pop('s-set', false) } catch (e) { toast('这串存档码不对') } };
    let q = 0; $('#oReset').onclick = e => { if (!q) { q = 1; e.target.textContent = '再点一次，真的清空' } else { try { localStorage.removeItem(SAVE_KEY) } catch (er) { } location.reload() } };
  }
  pop('s-set', true);
}
