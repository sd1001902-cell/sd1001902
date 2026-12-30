/* ================= 图标：装备和技能都画成一张张小图（不再是一笔线条的记号） =================
   画法跟人物、妖物一样：墨线勾边、平涂、两三层明暗，点一点金和朱红。都画在 ±12.5 的小方格里，由 drawItemIcon / drawIcon 摆到位、放大。
   ICO.item(c, it)        一件装备：部位看形状，布 / 皮 / 板看材质，白 / 绿 / 蓝（紫）看做工——白的旧、素；绿的齐整，高档次的绿装加一道边；蓝的镶金、嵌星骸，背后有光。
   ICO.skill(c, ic, col, dim) 一个技能：圆牌，底色按招式的属性配，中间是画；col 是这一招的颜色，用在圈边上；dim = 灰着（没学会、冷却中）。
   ICO.has(ic)            这个代号有没有画。新技能的 ic 没有对应的画时，退到一张通用的星纹牌，不会报错。
   技能面板、战斗圆盘、战报和状态栏共用 SK[id].ic。保留旧状态图使用的别名，赋予曾共用图标的招式专属画。 */
const SK_ART = {
  w_shout:'shout', w_reflect:'reflect', w_cleave:'cleave', w_rage:'rage', w_army:'army', w_mount:'w_mount',
  pl_hammer:'throwham', pl_bless:'bless', pl_shield:'aegis', pl_dawn:'dawn', pl_judge:'judge',
  pl_light:'pl_light', pl_taunt:'pl_taunt', pl_ward:'pl_ward', pl_corona:'pl_corona', pl_ray:'pl_ray',
  p_pray:'pray', p_bloom:'bloom', p_bell:'bell', p_drain:'drain', p_soulburn:'p_soulburn',
  m_wit:'wit', m_pyro:'pyro', m_freeze:'freeze', m_abyss:'abyss', m_chain:'chain', m_phoenix:'m_phoenix', m_storm:'m_storm',
  h_conc:'conc', h_horn:'horn', h_pierce:'pierce', h_bite:'bite', h_bomb:'bomb', h_locust:'h_locust',
  r_cut:'rend', r_kick:'kick', r_step:'shadow', r_oil:'oil', r_stab:'stab', r_cloud:'cloud', r_flurry:'flurry', r_phantom:'r_phantom',
};
for (const id in SK) {
  if (SK[id].burst) SK_ART[id] = id;
  if (SK_ART[id]) SK[id].ic = SK_ART[id];
}
const ICO = (() => {
/* @include art/icons/common.js */
/* @include art/icons/skills.js */
/* @include art/icons/skills-wild.js */
/* @include art/icons/warlock.js */
/* @include art/icons/talent-skills.js */
/* @include art/icons/warlock-talents.js */
/* @include art/icons/rare.js */
/* @include art/icons/field.js */
/* @include art/icons/highlands.js */
/* @include art/icons/suits.js */
/* @include art/icons/warlock-gear.js */
/* @include art/icons/relics.js */
  return { skill, item, ui, hasUi: k => !!UIP[k], has: ic => !!SKP[ic], art: ITEM_ART, list: () => Object.keys(SKP), uiList: () => Object.keys(UIP) };
})();
/* 灰着画的颜色（没学会、冷却中）：调用的地方传这几种灰色进来时，整张图去色 */
const ICON_DIM = { '#6a645a': 1, '#b8b0a0': 1, '#8a8272': 1 }, ICON_SPR = new Map();
/* 一张技能圆牌：按屏幕上的大小烤成小图存着，战斗界面每帧画六七张，不用每帧重描 */
function drawSkillTile(c, ic, x, y, s, col) {
  const m = c.getTransform(), k = Math.hypot(m.a, m.b) * s, px = Math.max(8, Math.min(240, Math.ceil(k * 27))), key = ic + '|' + col + '|' + px; let sp = ICON_SPR.get(key);
  if (!sp) { if (ICON_SPR.size > 400) ICON_SPR.clear(); sp = document.createElement('canvas'); sp.width = sp.height = px; const g = sp.getContext('2d'); g.translate(px / 2, px / 2); g.scale(px / 27, px / 27); ICO.skill(g, ic, col, !!ICON_DIM[col]); ICON_SPR.set(key, sp) }
  c.drawImage(sp, x - 13.5 * s, y - 13.5 * s, 27 * s, 27 * s);
}
/* 界面小图标（不带圆牌）：战斗界面每帧画的（菜单、换目标）也按屏幕像素烤成小图存着 */
function drawUiTile(c, k, x, y, s, col) {
  const m = c.getTransform(), kk = Math.hypot(m.a, m.b) * s, px = Math.max(8, Math.min(240, Math.ceil(kk * 27))), key = 'ui|' + k + '|' + col + '|' + px; let sp = ICON_SPR.get(key);
  if (!sp) { if (ICON_SPR.size > 400) ICON_SPR.clear(); sp = document.createElement('canvas'); sp.width = sp.height = px; const g = sp.getContext('2d'); g.translate(px / 2, px / 2); g.scale(px / 27, px / 27); ICO.ui(g, k, col, !!ICON_DIM[col]); ICON_SPR.set(key, sp) }
  c.drawImage(sp, x - 13.5 * s, y - 13.5 * s, 27 * s, 27 * s);
}

