/* ================= 页面：选职业、教学、暂停、结算（网页元素，叠在画布上面） ================= */
const $ = s => document.querySelector(s);
let PICK = 'mage', SCREEN = 'title';
function uiShow(id) { for (const e of document.querySelectorAll('.scr')) e.classList.toggle('on', e.id === 's-' + id); SCREEN = id || 'fight' }
function paintPortrait(cv, k) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, H * .7); g.addColorStop(0, 'rgba(70,64,54,.9)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(W / 2, H - 26, 54, 18, 0, 0, TAU); c.fill();
  LIGHTS.length = 0; drawHuman(c, W / 2, H - 28, LOOK[k], { a: PI / 2 - .45, walk: 0, mv: 0, t: 1.2, s: 3.7 });
  c.globalCompositeOperation = 'lighter'; for (const L of LIGHTS) { c.globalAlpha = L.a; c.drawImage(GLOW[L.c], L.x - L.r, L.y - L.r, L.r * 2, L.r * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; LIGHTS.length = 0;
}
function buildTitle() {
  const box = $('#cards'); box.innerHTML = '';
  for (const k of ['warrior', 'mage', 'priest']) {
    const C = CLS[k], d = document.createElement('div'); d.className = 'card' + (k === PICK ? ' sel' : ''); d.dataset.k = k;
    d.innerHTML = '<canvas class="pt" width="220" height="330"></canvas><div class="ci"><div class="cn">' + C.n + '<span class="role r-' + C.role + '">' + C.roleN + '</span></div><div class="cd">' + C.intro + '</div><div class="sks">' +
      C.sk.map(id => '<button class="skc" data-id="' + id + '"><canvas width="52" height="52"></canvas><i>' + SK[id].n + '</i></button>').join('') + '</div></div>';
    box.appendChild(d); paintPortrait(d.querySelector('.pt'), k);
    for (const b of d.querySelectorAll('.skc')) { const sk = SK[b.dataset.id], ic = b.querySelector('canvas').getContext('2d'); drawIcon(ic, sk.ic, 26, 26, 1.55, sk.col) }
    d.addEventListener('click', e => {
      sndInit(); sfx('click'); const b = e.target.closest('.skc'); pick(k);
      if (b) { const sk = SK[b.dataset.id]; for (const x of document.querySelectorAll('.skc')) x.classList.toggle('on', x === b); $('#skdesc').innerHTML = '<b>' + sk.n + '</b>' + (sk.cast ? '读条 ' + sk.cast + ' 秒' : '瞬发') + (sk.cd ? ' · 冷却 ' + sk.cd + ' 秒' : '') + (sk.cost ? ' · 耗 ' + sk.cost + ' ' + C.res.n : '') + '　' + sk.d }
    });
  }
}
function pick(k) { if (PICK !== k) { PICK = k; for (const d of document.querySelectorAll('.card')) d.classList.toggle('sel', d.dataset.k === k); $('#skdesc').innerHTML = '<b>' + CLS[k].n + '</b>' + CLS[k].intro; for (const x of document.querySelectorAll('.skc')) x.classList.remove('on'); titleScene() } }
function showTut(cls, done) {
  const C = CLS[cls], rows = [
    ['左手', '按住屏幕左半边拖动，就是走位；松手就停。'],
    ['右手', '右下角 6 个技能键，按下就放；按住不放会接着放。'],
    ['读条', '要读条的技能得站着不动，一走就断。走位和输出只能选一样。'],
    ['红圈', '地上的红色范围到点就炸，圈满之前走出去。连吃两个基本就倒了。'],
    C.role === 'tank' ? ['坦克', '你先开怪。首领面前是扇形横扫，把它的脸转开别对着队友；小怪出来用「震地」「挑衅」拉住。'] : C.role === 'heal' ? ['治疗', '盯着左上的血条。点一下血条能指定加给谁，再点一下取消；不点就自动加给血最少的。'] : ['打断', '首领读「星骸震荡」时技能键会亮「打断！」，按「断咒」。一半归你断，一半归队友断。'],
  ];
  $('#tutrows').innerHTML = rows.map(r => '<div class="tr"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>').join(''); uiShow('tut');
  $('#tutok').onclick = () => { sfx('click'); try { localStorage.setItem('kh_tut_' + cls, '1') } catch (e) { } done() };
}
function showResult(G) {
  const win = G.result === 'win', P = G.player, t = G.t - G.pullT, mm = Math.floor(t / 60) + ' 分 ' + Math.floor(t % 60) + ' 秒';
  $('#rtitle').textContent = win ? '碎星巨像倒下了' : '团灭'; $('#rtitle').className = win ? 'win' : 'lose';
  $('#rsub').textContent = win ? '用时 ' + mm + (G.st.deaths ? '，倒了 ' + G.st.deaths + ' 人' : '，没人倒下') : '打了 ' + mm + '，首领还剩 ' + Math.ceil(G.boss.hp / G.boss.hpMax * 100) + '%';
  const md = Math.max(1, ...G.party.map(u => u.dmg)), mh = Math.max(1, ...G.party.map(u => u.heal));
  $('#rrows').innerHTML = G.party.map(u => '<div class="rr' + (u === P ? ' me' : '') + '"><i class="pip r-' + CLS[u.cls].role + '"></i><span class="nm">' + (u === P ? '你' : u.name) + ' · ' + CLS[u.cls].n + (u.alive ? '' : '<em>倒下</em>') + '</span><span class="bar"><b class="d" style="width:' + (u.dmg / md * 100).toFixed(1) + '%"></b><u>' + Math.round(u.dmg / Math.max(1, t)) + '</u></span><span class="bar"><b class="h" style="width:' + (u.heal / mh * 100).toFixed(1) + '%"></b><u>' + (u.heal > 0 ? Math.round(u.heal / Math.max(1, t)) : '') + '</u></span><span class="tk">' + u.taken + '</span></div>').join('');
  const can = P.cls !== 'priest', notes = [];
  notes.push(G.st.hitZone ? '你吃了 ' + G.st.hitZone + ' 次红圈' : '红圈你一次都没吃');
  notes.push('震荡被打断 ' + G.st.intr + ' 次' + (G.st.shock ? '，放出来 ' + G.st.shock + ' 次' + (can && G.st.miss ? '（其中 ' + G.st.miss + ' 次该你断）' : '') : ''));
  $('#rnote').textContent = notes.join('　·　'); uiShow('result'); sfx(win ? 'win' : 'lose');
}
