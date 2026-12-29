'use strict';
// 只替换独立包内的原版接点。世界层已画六巫像，保留招式层的药光、光束和红圈。
module.exports=swap=>{
  swap('if (S.wu) S.wu.forEach((q, i) => {','if (!jadeSightOn(G)&&S.wu) S.wu.forEach((q, i) => {');
  // 新巫像双手在胸前托玉，保留原判定脚点，只校正药光的视觉起点。
  swap('sx = SX + (q[0] > 0 ? -14 : 14) * Z * 1.15, sy = SY - 37 * Z * 1.15','sx = SX, sy = SY - 58 * Z');
  swap('if(twRoom(p)===g.tw.where&&test(p))return p','if(test(p))return p');
  // 脱战点怪只给主人指路。上次射击的动作还在，也不能让猎人或队友的契兽提前冲出去。
  swap("(tg.combat || ((u.cast || u.act === 'shoot') && !(u === G.player && khManualPve(G))))", "tg.combat");
  // 掠食不能隔开墙抓人，后跳必须沿可走的线段，角羽也不能从墙背发出。
  swap("const v = pickMarks(G, e, 1, 'snN')[0];", "const v = pickMarks(G, e, 1, 'snN').find(p=>jadeSight(G,e,p))||G.party.find(p=>p.alive&&p!==G.tank&&jadeSight(G,e,p));");
  swap('r: e.r + 30 }; clampB(G, q); let sc = len2(q.x - e.x, q.y - e.y)', 'r: e.r + 30, px:e.x, py:e.y }; clampB(G, q); let sc = len2(q.x - e.x, q.y - e.y)');
  swap('if(field && twFind(G,x+SX,y*KY+SY)<0)return false;', 'if(field&&!jadeSight(G,e,{x,y}))return false;');
  swap('len2(u.x - z.x, u.y - z.y) <= z.r + u.r * .35)', 'inZone(z,u.x,u.y,u.r*.35))');
  swap('const P = G.player, all = G.party.filter(p => p.alive && p !== G.tank); if (!all.length) return null; e.chN', 'const P = G.player, all = G.party.filter(p => p.alive && p !== G.tank && jadeSight(G,e,p)); if (!all.length) return null; e.chN');
  swap('len2(p.x - v.x, p.y - v.y) <= 46) { held = true;', 'len2(p.x - v.x, p.y - v.y) <= 46 && jadeSight(G,p,v)) { held = true;');
  // 猰貐被拉到药坛外时，从仍可见的巫像中选药源。挡药时不让药线穿墙。
  swap('if (len2(q[0] - e.x, q[1] - e.y) > 320) ok.push(i)', 'if (len2(q[0] - e.x, q[1] - e.y) > 320 && jadeSight(G,e,{x:q[0],y:q[1]})) ok.push(i)');
  swap('if (!e || !e.alive || e.down > 0) { M.beam = null;', 'if (!e || !e.alive || e.down > 0 || !jadeSight(G,e,b)) { M.beam = null;');
  swap('p !== G.tank && p.id !== by); if (pool.length < 2)', 'p !== G.tank && p.id !== by && jadeSight(G,e,p)); if (pool.length < 2)');
  swap("const v = pickMarks(G, e, 1, 'dvN')[0];", "const v = pickMarks(G, e, 1, 'dvN').find(p=>jadeSight(G,e,p))||G.party.find(p=>p.alive&&p!==G.tank&&jadeSight(G,e,p));");
  swap('PEND = { t: 1.6, fn: showWipe }; break;', 'if(!palaceAutoWipe(G,e))PEND = { t: 1.6, fn: showWipe }; break;');
  swap('function tickG(G) {',"function tickG(G) {\n  if(G.state==='wipe')palaceRetryTick(G);");
};
