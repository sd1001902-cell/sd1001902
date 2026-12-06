/* ================= 剧情：伯益引路，一山一山重新立契 ================= */
// 每段：[说话的人, 话]。人：boyi 伯益、qizhu 契主（玩家），或者首领 key（boss:xxx）
const STORIES = {
  ch0: { chap: ['第一章', '南山经 · 鹊山之首'], scene: 'nan', lines: [
    ['boyi', '山海图散了。各山的异兽没了约束，下山扰人。'],
    ['boyi', '这叠契符给你。南山第一座，是招摇之山，从那里往东走。'],
    ['qizhu', '立了契，它们就肯跟我走？'],
    ['boyi', '打得过，就肯。打不过，就先在山里住下，等自己长进了再来。'],
  ] },
  before0: { scene: 'boss', right: 'boss:huahuai', lines: [
    ['boyi', '尧光之山有兽，其状如人而彘鬣，名曰猾褢。它一出来，县里就有大徭役。'],
    ['boss:huahuai', '……（洞里传来斫木一样的声音）'],
    ['boyi', '它冷了就钻进洞里，躲一回合，还会回血。等它出来再打，或者让火和毒在洞里替你咬它。'],
  ] },
  after0: { scene: 'nan', lines: [
    ['boyi', '南山的图，收回来一角了。'],
    ['boyi', '青丘的九尾狐一直远远看着你。它说，愿意跟你走。'],
    ['qizhu', '往西？'],
    ['boyi', '往西。'],
  ] },
  ch1: { chap: ['第二章', '西山经 · 华山之首'], scene: 'xi', lines: [
    ['boyi', '往西，是华山一脉。山高，兽也凶。'],
    ['qizhu', '听说章莪之山有只一只脚的鸟，烧了好几个村子。'],
    ['boyi', '毕方。见则其邑有讹火。和它同一座山的，还有五条尾巴的狰。'],
  ] },
  before1: { scene: 'boss', right: 'boss:gu', lines: [
    ['boyi', '钟山之神的儿子，叫鼓。人面龙身。当年它和钦䲹杀了葆江，被天帝杀在钟山之东。'],
    ['boyi', '它死了也不安分，化成了鵕鸟，见则其邑大旱。'],
    ['boyi', '打掉它一半的血，它就会化鸟。化了鸟又快又会放火，带上能回血、能清火的。'],
  ] },
  after1: { scene: 'xi', lines: [
    ['boyi', '西山的图也回来了。'],
    ['boyi', '狰在章莪之山等你。它说打过一场，服了。'],
  ] },
  ch2: { chap: ['第三章', '北山经 · 单狐之山'], scene: 'bei', lines: [
    ['boyi', '北边冷，水多。发鸠之山上，有只小鸟，天天衔西山的木石去填东海。'],
    ['qizhu', '精卫。'],
    ['boyi', '它打不过谁，可它不肯停。这样的兽，最值得立契。'],
  ] },
  before2: { scene: 'boss', right: 'boss:paoxiao', lines: [
    ['boyi', '钩吾之山的狍鸮，羊身人面，眼睛长在腋下，虎齿人爪，是吃人的。'],
    ['boyi', '它隔一会儿就要吞一个，吞完自己还回血。别让谁的血掉得太少，护盾和回血要备好。'],
  ] },
  after2: { scene: 'bei', lines: [
    ['boyi', '三经的图都收回来了。东山、中山，还有海外、大荒……还远。'],
    ['boyi', '先去不周山看看吧。那根撑天的柱子，有人撞过一次。'],
  ] },
  tower: { scene: 'tower', lines: [
    ['boyi', '不周山，是撑天的柱子。共工与颛顼争为帝，怒而触之，天柱折，地维绝。'],
    ['boyi', '山上的妖物一层比一层凶。每十层有一个镇山的。爬上去，奖赏也多。'],
  ] },
  tower_top: { scene: 'tower', right: 'boss:gonggong', lines: [
    ['boss:gonggong', '……'],
    ['boyi', '共工也服了。山顶的风，吹得到大荒。'],
    ['qizhu', '更高的地方呢？'],
    ['boyi', '以后再去。'],
  ] },
};
const STORY = (() => {
  let cur = null, i = 0, cb = null, raf = 0;
  const NAME = { boyi: '伯益', qizhu: '契主' };
  function nameOf(w) { return w.startsWith('boss:') ? BOSS[w.slice(5)].n : NAME[w]; }
  function play(key, done) {
    const st = STORIES[key]; if (!st || S.story[key]) { if (done) done(); return; }
    cur = st; i = 0; cb = done; S.story[key] = 1; save();
    const el = $('#story'); el.classList.add('on');
    el.innerHTML = `<canvas class="bg"></canvas><div class="por l"><canvas></canvas></div><div class="por r"><canvas></canvas></div>${st.chap ? `<div class="chap">${st.chap[0]}<small>${st.chap[1]}</small></div>` : ''}<div class="box"><span class="nm"></span><div class="tx"></div><span class="go">点一下继续</span></div><button class="btn sm skip" data-s="skip">跳过</button>`;
    paint(); show(); raf = requestAnimationFrame(loop);
  }
  function paint() {
    const bg = $('#story canvas.bg'), r = bg.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); bg.width = r.width * dpr; bg.height = r.height * dpr;
    const g = bg.getContext('2d'); g.scale(dpr, dpr); g.drawImage(sceneCanvas(cur.scene || 'nan', 360, 640), 0, 0, r.width, r.height); g.fillStyle = 'rgba(28,25,21,.25)'; g.fillRect(0, 0, r.width, r.height);
  }
  function drawPor(cv, who, t, mirror) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(r.width * dpr)) { cv.width = r.width * dpr; cv.height = r.height * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, r.width, r.height);
    const oc = c; c = g; g.save();
    if (who.startsWith('boss:')) { g.translate(r.width / 2, r.height * .78); const sc = Math.min(r.width, r.height) / 130; g.scale(-sc, sc); ARTB[who.slice(5)]({}, t); }
    else { g.translate(r.width / 2, r.height * .55); const sc = Math.min(r.width, r.height) / 130; g.scale(mirror ? -sc : sc, sc); ARTP[who](t); }
    g.restore(); c = oc;
  }
  function loop(ts) {
    if (!cur) return; const t = ts / 1000, [who] = cur.lines[i] || ['boyi'];
    const left = 'boyi', right = cur.right || 'qizhu';
    drawPor($('#story .por.l canvas'), left, t, false); drawPor($('#story .por.r canvas'), right, t, true);
    $('#story .por.l').classList.toggle('dim', who !== left); $('#story .por.r').classList.toggle('dim', who !== right);
    raf = requestAnimationFrame(loop);
  }
  function show() {
    const [who, txt] = cur.lines[i], nm = $('#story .box .nm');
    nm.textContent = nameOf(who); nm.classList.toggle('r', who !== 'boyi');
    $('#story .box .tx').textContent = txt; SND.play('flip');
  }
  function next() { i++; if (i >= cur.lines.length) end(); else show(); }
  function end() { cancelAnimationFrame(raf); raf = 0; cur = null; $('#story').classList.remove('on'); $('#story').innerHTML = ''; const f = cb; cb = null; if (f) f(); }
  return { play, next, end, get on() { return !!cur; } };
})();
