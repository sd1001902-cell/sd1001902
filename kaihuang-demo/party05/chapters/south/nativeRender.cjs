'use strict';
// 所有新增入口只在松风村启用。离村后不改变其它野外、主城、副本和团本的画法。
module.exports=({once,before,after})=>{
  once('function objects(c,d,f,x,y,w,h){','function objects(c,d,f,x,y,w,h,depth){');
  once('if(a===1)prop(c,o,d);else translucent(c,o,d,a)',
       'if(depth)depth.push([o,a]);else paint(c,o,d,a)');
  before('function wade(c,d,a){','function paint(c,o,d,a){if(a===1)prop(c,o,d);else translucent(c,o,d,a)}');
  once('return {prime,percent,ready,land,runWater,objects,wade,covers,clear}',
       'return {prime,percent,ready,land,runWater,objects,paint,wade,covers,clear}');
  before('d.person(c,a.x,a.y,a.cls,a.race,a.moving?a.face:p.x>a.x?1:-1,a.moving,z===\'pine\'?PineLayout.personScale:a.path ? .81 : .93);',
    `if(d.nativeArt){
        PineRender.resident(d,a,a.name&&!battle&&dist(p,a)<99&&(!fauna||i>0||a.name===leader||d.t>1.6),a.name===leader&&i===0&&z===home);
        continue
      }`);
  after('function drawGround(c, hw, hh) {','  if(G?.pine)return PineRender.terrain(c,G);');
  before('khCamera(dt);',`  // 地图边缘读档时第一帧也限制在延展地块内。相机跟随和震屏保持原版。
  if(G.pine){
    CAM.x=clamp(CAM.x,lm.x0+hw,lm.x1-hw);
    CAM.y=clamp(CAM.y,lm.y0+hh,lm.y1-hh)
  }`);
  before('if(G.dgId===\'night\')ntDistrictCast(G,list,vis);','  if(G.pine)PineRender.actors(c,G,list,vis);');
  before('if(k===41){rqProp(c,G,o,Z);continue}','    if(k===42&&G.pine){PineRender.prop(c,G,o);continue}');
  before('khSuCanvas.front(c,G,Z);','  if(G.pine?.zone==="pine")PineRender.woodNotes(c,G);');
  after('drawUnit(c, G, o, al, t, dt, o===P?selfMark:null);','      if(G.pine)PineRender.water(c,G,o,al);');
  once('if (G.npcs) for (const n of G.npcs) if (vis(n.x, n.y, 120))','if (!G.pine && G.npcs) for (const n of G.npcs) if (vis(n.x, n.y, 120))');
  once('s: Z, a: o.face, walk: 0, mv: 0, t: t + o.ph','s: Z, a: o.face, walk: o.pineWalk?t*13:0, mv: o.pineWalk?1:0, t: t + o.ph');
  once('mateNames.push({id:u.id,name:u.name,x:X+sx,y:Y-sy})',
       `if(!G.pine||(!u.pineActor?.rival&&(!u.pineActor?.villager||u.pineActor.travel?.alpha!==0))){
        const npc=G.pine&&u.pineActor?.villager?u.pineActor:null;
        const work=npc&&!npc.ally&&npc.travel?.wait>1.5&&!npc.focus&&!G.pine.weak&&dDist(npc,G.pine.p)<100?G.pine.friends?.status?.(npc):'';
        mateNames.push({id:u.id,name:npc?(npc.ally?'◆ ':'')+npc.name+' · AI'+(work?' · '+work:''):u.name,x:X+sx,y:Y-sy})
      }`);
  before('if(pilot&&khPilotNumbers.size)khPilotTrim();','  if(G.pine)PineRender.marks(c,G);');
};
