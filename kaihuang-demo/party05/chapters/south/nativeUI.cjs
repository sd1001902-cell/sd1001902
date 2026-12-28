'use strict';
// 只有带松风村对象的原版 field 接入南境任务。其余野外、主城、五人本和团本不改。
module.exports=({once,before,after})=>{
  // 右上小地图仍由 drawMap 画营地、方向和任务点。底图使用村庄原画，原点在左上。
  once('const P = G.player, Z = ZONE, kx = m.w / Z.w, ky = m.h / Z.h, mp = (x, y) =>',
    'const P = G.player, Z = G.pine?.ui?.zone || ZONE, kx = m.w / Z.w, ky = m.h / Z.h, mp = G.pine ? (x,y)=>[m.x+x*kx,m.y+y*ky] : (x, y) =>');
  once('c.drawImage(SCENE.tint, m.x, m.y, m.w, m.h);',
    'if(G.pine) G.pine.ui?.tint(c,m); else c.drawImage(SCENE.tint, m.x, m.y, m.w, m.h);');
  after('const here = Q => qZone(Q) === ZONE.id;', 'if(G.pine)return G.pine.ui?.tracker();');
  after('function slowTick() {','if(G.pine)return G.pine.ui?.slow();');
  after('function drawHud(c, G) {','if(G.pine)G.pine.ui?.layout();');
  after('let y = HUD.map.y + HUD.map.h + 18; for (const q of HUD.track) { txt(c, q.txt, R - 8, y, \'600 11px \' + FONT, q.done ? \'#7fe08a\' : \'#f0e2b8\', \'right\', 3); y += 15 }',
    'if(G.pine)G.pine.ui?.guidance(c);');
  before('if(khHasAtlas(G))return ntAtlasOpen(G); HUD.mapBig = true;',
    'if(G.kind==="field"){sfx("open");return G.pine&&!Capital.active()?G.pine.ui.map():WorldAtlas.open()}');
  before("if (hit(HUD.menu, 10)) { sfx('click'); openMenu(hasDot()", 'if(G.pine?.ui?.taskTap(p))return;');
  before('if (KEYS[k]) return; KEYS[k] = 1;', 'if(G?.pine?.ui?.key(k)){e.preventDefault();return}');
  before("['mark', '任务', '找头上有「！」的人'", "G?.pine ? ['mark','任务','点小地图下方的目标','点右上角任务文字自动带路，拖动左侧即可接手。靠近后点屏幕下方的交互按钮。在菜单的任务页可查看行记、地图或邀请冒险者。'] : ");
  // 地图、冒险者和村闻复用南境的内容与触控缩放手势，不挂载第二套操作层。
  // 任务页复用原版任务卡和底栏，选中后由本地任务线执行追踪。
  before("} else if (MENU_TAB === 'quest') {",
    "} else if (MENU_TAB === 'quest' && G?.ql) {h=QL.questHTML();} else if (MENU_TAB === 'quest' && G?.pine) {h=G.pine.ui.questHTML();");
  after("on('#khFaultCopy',khCopyFaults);on('#sback',khAskExit);",
    "if(G?.pine?.ui)G.pine.ui.bindMenu(B,MENU_TAB);if(G?.ql&&MENU_TAB==='quest')QL.bindQuest(B);");
};
