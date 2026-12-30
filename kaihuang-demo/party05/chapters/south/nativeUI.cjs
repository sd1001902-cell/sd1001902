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
  after('khTrackDraw(c,R);',
    'if(G.pine)G.pine.ui?.guidance(c);');
  before('if(khHasAtlas(G))return ntAtlasOpen(G); HUD.mapBig = true;',
    'if(G.kind==="field"){sfx("open");return Journey.localMap()}');
  before("if (hit(HUD.menu, 10)) { sfx('click'); openMenu(hasDot()", 'if(G.pine?.ui?.taskTap(p))return;');
  before('if (KEYS[k]) return; KEYS[k] = 1;', 'if(G?.pine?.ui?.key(k)){e.preventDefault();return}');
  before("['mark', '任务', '找头上有「！」的人'", "G?.pine ? ['mark','任务','点小地图下方的任务','头顶有「！」的人发任务，「？」是可以交了。点右上角任务自动带路，拖动左侧即可接手。'] : ");
  // 区域图的手势由 RegionAtlas 管理。任务页是四章共用的据点页，下面一排放路边小事、下井和同伴。
  before("} else if (MENU_TAB === 'quest') {",
    "} else if (MENU_TAB === 'quest' && G?.ql) {h=QL.questHTML();} else if (MENU_TAB === 'quest' && G?.pine) {h=G.pine.ui.questHTML();");
  after("on('#khFaultCopy',khCopyFaults);on('#sback',khAskExit);",
    "if(G?.pine?.ui)G.pine.ui.bindMenu(B,MENU_TAB);if(G?.ql&&MENU_TAB==='quest')QL.bindQuest(B);");
};
