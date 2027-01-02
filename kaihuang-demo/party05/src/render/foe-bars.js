// 怪物头顶的小血条。小怪、精英、首领、竞技场和战场的对手都有，没开打也画，淡一点。
// 挤在一起时按编号一条条往上错开。先守住上一帧的位置，让得开才落回来，怪互相穿过时不来回跳。
const KH_FOE_BAR = { gap: 8, rows: 5 };
const khFoeSeen = new Map(); let khFoeGame = null, khFoeLast = new Map();
// 王庭有几位开打前蹲在雕像座上、藏在镜子里，身子不画在自己站的地方，血条也先不画
function khFoeAway(g, u) {
  if (g.night?.cast?.unlit && u.mob === 'nt_witch') return true;      // 三个女巫里找真身，头顶血条都收起来
  return !!g.crown && (u.mob === 'nt_witch' ? crownCustom(g, u) : !u.combat && (crownCustom(g, u) || crownOuterShadow(g, u)));
}
function khFoeBarLayout(g, list, al, z, faces=null) {
  if (khFoeGame !== g) { khFoeGame = g; khFoeSeen.clear() }
  const row = [], out = new Map(), put = [];
  for (const [, k, u] of list) {
    if (k !== 1 || u.team !== 1 || !u.alive || u.swal > 0 || u.def?.sunk || u.fly || u.m7down || khFoeAway(g, u)) continue;
    const boss = u.kind === 'boss', [x, y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al));
    if (y < (boss ? 46 : 8) || x < -16 || x > LW + 16) continue;            // 人在屏幕外面，不留一条孤零零的血
    row.push({ u, boss, x, y: y - ((boss ? khBossHeight(u) : utop(u)) + 8) * z, w: boss ? clamp(khBossWidth(u, z) * .5, 60, 92) : u.elite ? 46 : 36, h: boss ? 6.5 : 5 });
  }
  row.sort((a, b) => b.boss - a.boss || a.u.id - b.u.id);
  for (const q of row) {
    // 大个头站在屏幕上沿时往下让：开打以后上方有大血条和状态图标，没开打只要不出屏幕
    if (q.boss) q.y = Math.max(q.y, q.u.combat ? 64 : 14);
    const s = khFoeSeen.get(q.u.id) || { row: 0, lift: 0, hp: 1, first: 1 };
    const free = (n, pad) => put.every(p => Math.abs(p.x - q.x) >= (p.w + q.w) / 2 + 2 + pad || Math.abs(p.at - (q.y - n * KH_FOE_BAR.gap)) >= KH_FOE_BAR.gap - .5 + pad * .4);
    let n = 0; while (n < s.row && !free(n, 5)) n++;
    if (n === s.row) while (n < KH_FOE_BAR.rows && !free(n, 0)) n++;
    s.row = n; const to = n * KH_FOE_BAR.gap; s.lift = s.first ? to : s.lift + (to - s.lift) * .22; s.first = 0;
    khFoeSeen.set(q.u.id, s); q.s = s; q.at = q.y - to; q.top = q.y - s.lift;
    if(faces){
      const top=khArtRead.bar(q,put,faces);
      if(top!==q.top)q.at=q.top=top
    }
    put.push(q); out.set(q.u.id, q);
  }
  return khFoeLast = out;
}
function khFoeBar(c, q, P) {
  const { u, x, top, w, h, s, boss } = q, k = clamp(u.hp / u.hpMax, 0, 1), L = x - w / 2, mine = u.id === (khAim?.show && khAim.pick || P.target), hot = u.combat || k < 1 || mine;
  s.hp = s.hp > k ? Math.max(k, s.hp - FDT * .8) : k;                      // 掉血时留一截浅色慢慢缩
  c.globalAlpha = hot ? 1 : .74;
  c.fillStyle = 'rgba(10,8,7,.88)'; c.fillRect(L - 1.5, top - 1.5, w + 3, h + 3);
  if (s.hp > k + .003) { c.fillStyle = '#ffe3b8'; c.fillRect(L, top, w * s.hp, h) }
  c.fillStyle = boss ? '#e0382a' : u.elite ? '#e2a02e' : '#d9432f'; c.fillRect(L, top, w * k, h);
  c.fillStyle = 'rgba(255,255,255,.24)'; c.fillRect(L, top, w * k, h * .34);
  if (mine || boss || u.elite) { c.strokeStyle = mine ? '#ffe9a8' : '#b98a3c'; c.lineWidth = mine ? 1.4 : 1; c.strokeRect(L - 1.5, top - 1.5, w + 3, h + 3) }
  c.globalAlpha = 1;
}
// 怪名存成小条，字和颜色不变就直接贴。镜头带倾斜、字体还没到时照旧现写。
const khFoeNames = new Map();
function khFoeNameDrop() { for (const q of khFoeNames.values()) khPilotFree(q.cv); khFoeNames.clear() }
function khFoeName(c, s, x, y, font, fill, width, ink, alpha = 1) {
  const write = (g, X, Y) => { g.font = font; g.textAlign = 'center'; g.lineWidth = width; g.strokeStyle = ink; g.strokeText(s, X, Y); g.fillStyle = fill; g.globalAlpha = alpha; g.fillText(s, X, Y); g.globalAlpha = 1 };
  const d = c === CX ? khPilotHudScale(c, G) : 0; if (!d) return write(c, x, y);
  const key = [s, fill, font, width, d].join('|'); let q = khFoeNames.get(key);
  if (!q) {
    if (khFoeNames.size >= 48) { const old = khFoeNames.keys().next().value; khPilotFree(khFoeNames.get(old).cv); khFoeNames.delete(old) }
    c.font = font; const half = Math.ceil((c.measureText(s).width / 2 + 3) * d), top = Math.ceil(13 * d), cv = mkCv(half * 2, top + Math.ceil(5 * d)), g = cv.getContext('2d');
    if (!g) { khPilotFree(cv); return write(c, x, y) }
    g.setTransform(d, 0, 0, d, half, top); g.lineJoin = c.lineJoin; g.lineCap = c.lineCap; g.textBaseline = c.textBaseline; write(g, 0, 0);
    q = { cv, half, top }; khFoeNames.set(key, q)
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q.cv, Math.round(x * d) - q.half, Math.round(y * d) - q.top); c.restore()
}
