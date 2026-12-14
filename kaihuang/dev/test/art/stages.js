// 副本场景样板（帮手「丙」）：每个场景一格，是游戏里真实的一帧（不带战斗界面），手机横屏的取景，镜头放在它能走到的最北边（看得见北边的立面）；最后两格是野外的东土营地。
// 用法：python3 test/art.py test/art/stages.js out/样板-副本场景.png 1740 1470 <网址>
const CW = 576, CH = Math.round(CW * 390 / 844), COLS = 3, PAD = 4, TOP = 26;
const cells = [
  ['凶水泽 · 一 焦林', () => dg('xiong', 0), 0, -240],
  ['凶水泽 · 二 火巢（四根石柱没动）', () => dg('xiong', 1), 0, -230],
  ['凶水泽 · 三 断崖', () => dg('xiong', 2), -120, -260],
  ['凶水泽 · 四 双禽崖', () => dg('xiong', 3), -40, -260],
  ['凶水泽 · 五 凶水潭（十字石堤 = 两条可能的分界线）', () => dg('xiong', 4), 0, -200],
  ['星陨遗迹 · 一 前厅', () => dg('ruins', 0), -60, -260],
  ['星陨遗迹 · 二 凶猿的巢', () => dg('ruins', 1), 0, -250],
  ['团本 · 祭坛大殿 jitan（1600×1100）', () => raid('jitan'), 0, -430],
  ['团本 · 熔岩地窟 rongyan', () => raid('rongyan'), 300, -430],
  ['团本 · 星骸穹顶 xinghai（圆场 r=600）', () => raid('xinghai', 1), 0, -470],
  ['团本 · 古木根洞 gumu', () => raid('gumu'), -420, -400],
  ['野外 · 东土营地（陨星荒原）', () => camp('wastes'), -100, 0],
  ['野外 · 东土营地（青岚泽）', () => camp('marsh'), 0, -20],
];
const rows = Math.ceil(cells.length / COLS), W = COLS * CW + (COLS + 1) * PAD, Hh = rows * (CH + TOP) + PAD * 2;
function dg(id, i) { enterDungeon(id); PAUSED = true; if (i) __dbg.stage(i) }
function raid(n, rnd) { enterDungeon('ruins'); PAUSED = true; G.stage = Object.assign({}, G.stage, { scene: n }); G.bounds = rnd ? { t: 'c', r: 600 } : { t: 'r', w: 1600, h: 1100 }; afterStage() }
function camp(z) { enterField(null, z); PAUSED = true; for (const u of G.units) if (u.team === 1 && Math.hypot(u.x - G.camp[0], u.y - G.camp[1]) < 700) { u.x = u.px = 99999 } }
__dbg.mkLv('mage', 'human', 'star', 20);
const shots = [];
cells.forEach(([name, setup, cx, cy]) => {
  setup(); LW = 865.6; LH = 400; PXS = 2; CV.width = Math.round(LW * PXS); CV.height = Math.round(LH * PXS);
  const P = G.player; if (G.kind === 'field') { cx += G.camp[0]; cy += G.camp[1] } CAM.x = cx; CAM.y = cy; CAM.sx = CAM.sy = 0; FDT = 0; P.target = 0; FX.parts.length = 0;
  for (let i = 0; i < 3; i++) { NOW += .4; render(G, 1) }
  const cv = document.createElement('canvas'); cv.width = CV.width; cv.height = CV.height; cv.getContext('2d').drawImage(CV, 0, 0); shots.push([name, cv]);
});
const c = ART_CV(W, Hh, '#100e0c');
shots.forEach(([name, cv], i) => { const x = PAD + (i % COLS) * (CW + PAD), y = PAD + Math.floor(i / COLS) * (CH + TOP); c.drawImage(cv, x, y + TOP, CW, CH); c.fillStyle = '#f0e4c4'; c.font = '600 15px sans-serif'; c.fillText(name, x + 4, y + 18) });
return shots.length;
