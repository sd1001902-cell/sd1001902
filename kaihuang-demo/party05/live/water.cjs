'use strict';
// 两张水域秘境共用视线、预警和重整逻辑。普通五人本和秘境走同一张图，
// 接入处必须检查本局确已绑定新版地形，不能仅按副本名判断。
const sightPatch=require('../preview/jade/sight-patch.cjs');
const common=['jadeSight','jadeAllowed','jadeFlight','jadeDamage','jadeRead',
  'jadeCovering','jadeHolding','jadeGuardable','jadePatient','jadeLine','xiongCanPull','jadeWarnClip'];
const exportsFor=id=>id==='xuangong'?[...common,'palaceAutoWipe','palaceRetryTick']:
  id==='liubo'?[...common,'seaAutoWipe','seaRetryTick','seaFoamStep','seaOutside']:[];

function patch(html){
  function swap(before,after){
    const pos=html.indexOf(before);
    if(pos<0||pos!==html.lastIndexOf(before))throw Error('请复核玄宫或海墟接入点 '+before.slice(0,70));
    html=html.slice(0,pos)+after+html.slice(pos+before.length)
  }
  const hook='/* party05-end */';
  swap(hook,`
function khWaterMap(g){
  if(g?.tk&&g.tw?.jade&&(g.dgId==='xuangong'||g.dgId==='liubo'))return khAtlas(g)
}
function khSeaMap(g){return g?.dgId==='liubo'&&khWaterMap(g)}
function khPalaceMap(g){return g?.dgId==='xuangong'&&khWaterMap(g)}
function khAtlasWipe(g,e){
  const map=khWaterMap(g);
  // 玄宫和海墟先登记战果，再决定是否自动重整。
  if(map)return g.dgId==='liubo'?map.seaAutoWipe(g,e):map.palaceAutoWipe(g,e);
  // 其他三图的末击可能在本帧 twTick 之前触发团灭。先发出正常 clear，
  // 再打开重整或放弃面板。仅清整组，存活的火茧和同命鸟仍需击败。
  const q=g.tw;
  if(g.tk&&q?.onWipePack&&khAtlas(g)){
    for(const i of q.loaded)if(!q.beaten[i]&&!q.packs[i].some(u=>u.alive))q.onWipePack(g,i)
  }
  return false
}
function khWaterRetry(g){
  const map=khWaterMap(g);
  if(map)return g.dgId==='liubo'?map.seaRetryTick(g):map.palaceRetryTick(g)
}
function khWaterMark(g,e,key){
  const chosen=pickMarks(g,e,1,key),map=khWaterMap(g);
  if(!map)return chosen[0];
  return chosen.find(p=>map.jadeSight(g,e,p))||g.party.find(p=>p.alive&&p!==g.tank&&map.jadeSight(g,e,p))
}
// 无水域遮挡的场景，保持原战斗行为。
const khOpenField={
  jadeAllowed:()=>true,jadeSight:()=>true,jadeFlight:()=>true,jadeDamage:()=>true,
  jadeRead:()=>true,jadeCovering:()=>false,jadeHolding:()=>false
};
function khWaterRules(g){return khWaterMap(g)||khOpenField}
`+hook);

  // 正式入口和地形专项共用起手、读条、近战、治疗、飞弹、首发及红圈判定。
  // 这里仅路由到本局的私有实现，禁止另一张图覆盖同名函数。
  const route=new RegExp('\\b('+common.join('|')+')\\(','g');
  sightPatch((before,after)=>swap(before,after.replaceAll('jadeSightOn(G)','khWaterMap(G)')
    .replace(route,'khWaterRules(G).$1(')));
  const warn='if (P.alive && inZone(z, pxw, pyw, 0)) inDanger = true;';
  swap(warn,warn+'\nconst mask=z.jadeMask&&khWaterMap(G);if(mask)mask.jadeWarnClip(c,G,z);');
  const rings='\n}\nfor (let i = FX.rings.length - 1; i >= 0; i--)';
  swap(rings,'\nif(mask)c.restore();'+rings);
  swap('if(twRoom(p)===g.tw.where&&test(p))return p',
       'if((khWaterMap(g)||twRoom(p)===g.tw.where)&&test(p))return p');
  const wipe='PEND = { t: 1.6, fn: showWipe }; break;';
  swap(wipe,'if(!khAtlasWipe(G,e))'+wipe);
  swap('function tickG(G) {',"function tickG(G) {\nif(G.state==='wipe')khWaterRetry(G);");

  // 流波与玄宫。脱战残留的射击动作不代表开怪命令，接战后契兽再追击。
  const pet="(tg.combat || ((u.cast || u.act === 'shoot') && !(u === G.player && khManualPve(G))))";
  swap(pet,'(khWaterMap(G)?tg.combat:'+pet+')');
  for(const key of ['snN','dvN','boneN']){
    swap("const v = pickMarks(G, e, 1, '"+key+"')[0];","const v = khWaterMark(G,e,'"+key+"');")
  }
  swap('r: e.r + 30 }; clampB(G, q); let sc = len2(q.x - e.x, q.y - e.y)',
       'r: e.r + 30 }; if(khPalaceMap(G)){q.px=e.x;q.py=e.y} clampB(G, q); let sc = len2(q.x - e.x, q.y - e.y)');
  swap('if(field && twFind(G,x+SX,y*KY+SY)<0)return false;',
       'if(field&&(khPalaceMap(G)?!khWaterMap(G).jadeSight(G,e,{x,y}):twFind(G,x+SX,y*KY+SY)<0))return false;');
  swap('len2(u.x - z.x, u.y - z.y) <= z.r + u.r * .35)','inZone(z,u.x,u.y,u.r*.35))');
  swap('const P = G.player, all = G.party.filter(p => p.alive && p !== G.tank); if (!all.length) return null; e.chN',
       'const P = G.player, all = G.party.filter(p => p.alive && p !== G.tank && khWaterRules(G).jadeSight(G,e,p)); if (!all.length) return null; e.chN');
  swap('len2(p.x - v.x, p.y - v.y) <= 46) { held = true;',
       'len2(p.x - v.x, p.y - v.y) <= 46 && khWaterRules(G).jadeSight(G,p,v)) { held = true;');
  swap('if (len2(q[0] - e.x, q[1] - e.y) > 320) ok.push(i)',
       'if (len2(q[0] - e.x, q[1] - e.y) > 320 && khWaterRules(G).jadeSight(G,e,{x:q[0],y:q[1]})) ok.push(i)');
  swap('if (!e || !e.alive || e.down > 0) { M.beam = null;',
       'if (!e || !e.alive || e.down > 0 || !khWaterRules(G).jadeSight(G,e,b)) { M.beam = null;');
  swap('p !== G.tank && p.id !== by); if (pool.length < 2)',
       'p !== G.tank && p.id !== by && khWaterRules(G).jadeSight(G,e,p)); if (pool.length < 2)');
  swap('if (S.wu) S.wu.forEach((q, i) => {','if (!khPalaceMap(G)&&S.wu) S.wu.forEach((q, i) => {');
  swap('sx = SX + (q[0] > 0 ? -14 : 14) * Z * 1.15, sy = SY - 37 * Z * 1.15',
       'sx = khPalaceMap(G)?SX:SX + (q[0] > 0 ? -14 : 14) * Z * 1.15, sy = khPalaceMap(G)?SY-58*Z:SY-37*Z*1.15');

  // 流波。地标就是出生点。横行先选最远可见目标再截取直线，泡沫绕礁。
  swap('if(zone===12){P.x+=stage.mobs[j][1];P.y+=stage.mobs[j][2]}',
       'if(zone===12&&!khSeaMap(g)){P.x+=stage.mobs[j][1];P.y+=stage.mobs[j][2]}');
  const angle='const angle=datan2(tg.y-e.y,tg.x-e.x);';
  swap(angle,`if(khSeaMap(G)&&a.pick==='far'){
    for(const p of G.party)if(p.alive&&khWaterMap(G).jadeSight(G,e,p)&&dist(e,p)>dist(e,tg))tg=p;
    a={...a,pick:null}
  }
  `+angle);
  const bubble='clampB(G, b); b.px = b.x; b.py = b.y; b.hx = e.hx;';
  swap(bubble,'if(khSeaMap(G)){b.px=e.x;b.py=e.y}'+bubble);
  swap('if (d <= b.r + v.r + 2) { f.trap = 1;',
       'if (d <= b.r + v.r + 2 && khWaterRules(G).jadeSight(G,b,v)) { f.trap = 1;');
  const foam='const st = Math.min(d, a.spd * dt); b.x += dx / d * st; b.y += dy / d * st; b.face = datan2(dy, dx); clampB(G, b);';
  swap(foam,'if(khSeaMap(G))khWaterMap(G).seaFoamStep(G,b,v,a.spd,dt);else{'+foam+'}');
  swap('p !== G.tank && !(B.numb[p.id] > G.t)',
       'p !== G.tank && !(B.numb[p.id] > G.t) && khWaterRules(G).jadeSight(G,h,p)');

  // 已命中的传递、被困、潮印与潮墙不受首领后续失视影响。
  for(const hit of ['B.a.ramp * Math.floor(B.hold)) * e.dmgK','B.a.boom * e.dmgK','B.a.splash * e.dmgK',
    'v.hpMax * a.drown * (src ? src.dmgK : 1)','v.hpMax * a.burst * (src ? src.dmgK : 1)','u.hpMax * p * e.dmgK']){
    swap(hit+', { raw: 1 })',hit+', khSeaMap(G)?{raw:1,jadeImpact:1}:{raw:1})')
  }
  const tide="p.hpMax * a.pct * (src ? src.dmgK : 1), { raw: 1 }); if (p.alive) addBuff(p, 'slow', a.tick + .2)";
  swap(tide,"p.hpMax * a.pct * (src ? src.dmgK : 1), khSeaMap(G)?{raw:1,jadeImpact:1}:{raw:1}); if(p.alive)addBuff(p,'slow',a.tick+.2,khSeaMap(G)&&src?{by:src.id}:undefined)");
  // 潮墙提示和伤害共用两码容差。普通流波的场景与提示保持原样。
  const outside='len2(p.x - M.cx, p.y - M.cy) > R + 2';
  swap(outside,'(khSeaMap(G)?khWaterMap(G).seaOutside(M,p,R):'+outside+')');
  const guide='Math.hypot(p.x-g.m5.cx,p.y-g.m5.cy)>r';
  swap(guide,'(khSeaMap(g)?khWaterMap(g).seaOutside(g.m5,p,r):'+guide+')');
  swap("len2(P.x - M.cx, P.y - M.cy) > W) mark(P, '你在水里 · 进圈！', '#8fd0ff'",
       "(khSeaMap(G)?khWaterMap(G).seaOutside(M,P,W):len2(P.x-M.cx,P.y-M.cy)>W)) mark(P,khSeaMap(G)?'潮墙外，回圈！':'你在水里 · 进圈！',khSeaMap(G)?'#ffcca2':'#8fd0ff'");
  swap('if (W || (T && T.ph === 0))','if (W || (T && (T.ph===0 || khSeaMap(G)&&T.ph===1)))');
  const edge="c.strokeStyle = 'rgba(230,250,255,' + (.75 + .2 * pu) + ')'; c.lineWidth = 3;";
  swap(edge,`if(khSeaMap(G)){
    c.strokeStyle='rgba(170,54,29,.86)';c.lineWidth=6;
    c.beginPath();c.ellipse(CX,CY,R,R*KY,0,0,TAU);c.stroke();
    c.strokeStyle='rgba(255,228,164,'+(.78+.2*pu)+')';c.lineWidth=3;
  }else{`+edge+'}');
  for(const [from,to] of [
    ['要涨潮了 · 站进这一圈 ','潮墙将至 · 站进绿圈 '],['涨潮 · 站进圈里','潮墙收拢 · 站进绿圈'],
    ['涨潮了——海水从四边往里涨，站进正中的绿圈','鲲唤来潮墙，快进绿圈！'],
    ['你泡在海水里——进圈！','潮墙外，回圈！'],['归墟——海水再也不退了，只剩正中一圈','归墟 · 潮墙不再消散，留在圈内！']
  ])swap("'"+from+"'","(khSeaMap(G)?'"+to+"':'"+from+"')");
  swap("toast('潮退了', 'tide5e')","toast(khSeaMap(G)?G.m5?.base?'潮墙退至外圈':'潮墙已退':'潮退了','tide5e')");
  return html
}
module.exports=patch;
module.exports.exportsFor=exportsFor;
