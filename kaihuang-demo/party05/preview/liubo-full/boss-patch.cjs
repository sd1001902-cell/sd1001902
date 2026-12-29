'use strict';
// 仅用于流波全境的离线构建和同一份测试引擎，锚点由构建器校验唯一性。
module.exports=swap=>{
  // 三块地标均按首领出生点摆放，原版二号场地的局部坐标不叠加。
  swap('if(zone===12){P.x+=stage.mobs[j][1];P.y+=stage.mobs[j][2]}','');
  swap('if(twRoom(p)===g.tw.where&&test(p))return p','if(test(p))return p');

  // 横行在量到第一道障碍之前选定最远可见目标，冲锋和直线预警沿用同一方向、长度。
  swap("const angle=datan2(tg.y-e.y,tg.x-e.x);",
    `if(a.pick==='far'){
         for(const p of G.party)if(p.alive&&jadeSight(G,e,p)&&dist(e,p)>dist(e,tg))tg=p;
         a={...a,pick:null}
       }
       const angle=datan2(tg.y-e.y,tg.x-e.x);`);
  swap('clampB(G, b); b.px = b.x; b.py = b.y; b.hx = e.hx;',
       'b.px=e.x;b.py=e.y;clampB(G, b); b.px = b.x; b.py = b.y; b.hx = e.hx;');
  swap('if (d <= b.r + v.r + 2) { f.trap = 1;',
       'if (d <= b.r + v.r + 2 && jadeSight(G,b,v)) { f.trap = 1;');
  swap('const st = Math.min(d, a.spd * dt); b.x += dx / d * st; b.y += dy / d * st; b.face = datan2(dy, dx); clampB(G, b);',
       'seaFoamStep(G,b,v,a.spd,dt);');
  swap('p !== G.tank && !(B.numb[p.id] > G.t)', 'p !== G.tank && !(B.numb[p.id] > G.t) && jadeSight(G,h,p)');

  // 雷骨起手需要视线。传递、被困和脚下的潮墙、潮印按实际所在位置结算，
  // 首领随后退到掩体后不能消掉已落在队员身上的效果。
  swap("const v = pickMarks(G, e, 1, 'boneN')[0];",
       "const v = pickMarks(G, e, 1, 'boneN').find(p=>jadeSight(G,e,p))||G.party.find(p=>p.alive&&p!==G.tank&&jadeSight(G,e,p));");
  for(const hit of ['B.a.ramp * Math.floor(B.hold)) * e.dmgK','B.a.boom * e.dmgK','B.a.splash * e.dmgK',
    'v.hpMax * a.drown * (src ? src.dmgK : 1)','v.hpMax * a.burst * (src ? src.dmgK : 1)','u.hpMax * p * e.dmgK']){
    swap(hit+', { raw: 1 })',hit+', {raw:1,jadeImpact:1})')
  }
  swap('len2(p.x - M.cx, p.y - M.cy) > R + 2','seaOutside(M,p,R)');
  swap("p.hpMax * a.pct * (src ? src.dmgK : 1), { raw: 1 }); if (p.alive) addBuff(p, 'slow', a.tick + .2)",
       "p.hpMax * a.pct * (src ? src.dmgK : 1), {raw:1,jadeImpact:1}); if(p.alive)addBuff(p,'slow',a.tick+.2,{by:src.id})");
  swap('Math.hypot(p.x-g.m5.cx,p.y-g.m5.cy)>r','seaOutside(g.m5,p,r)');
  swap("len2(P.x - M.cx, P.y - M.cy) > W) mark(P, '你在水里 · 进圈！', '#8fd0ff'",
       "seaOutside(M,P,W)) mark(P, '潮墙外，回圈！', '#ffcca2'");
  // 绿色虚线预告最终位置，外侧白浪加暖色边，让危险潮墙与海面普通浪花分明。
  swap('if (W || (T && T.ph === 0))', 'if (W || (T && T.ph <= 1))');
  swap("c.strokeStyle = 'rgba(230,250,255,' + (.75 + .2 * pu) + ')'; c.lineWidth = 3;",
       `c.strokeStyle='rgba(170,54,29,.86)';c.lineWidth=6;
        c.beginPath();c.ellipse(CX,CY,R,R*KY,0,0,TAU);c.stroke();
        c.strokeStyle='rgba(255,228,164,'+(.78+.2*pu)+')';c.lineWidth=3;`);
  swap('要涨潮了 · 站进这一圈 ', '潮墙将至 · 站进绿圈 ');
  swap('涨潮 · 站进圈里','潮墙收拢 · 站进绿圈');
  swap('涨潮了——海水从四边往里涨，站进正中的绿圈','鲲唤来潮墙，快进绿圈！');
  swap('你泡在海水里——进圈！','潮墙外，回圈！');
  swap("toast('潮退了', 'tide5e')","toast(G.m5?.base?'潮墙退至外圈':'潮墙已退','tide5e')");
  swap('归墟——海水再也不退了，只剩正中一圈','归墟 · 潮墙不再消散，留在圈内！');
  swap('PEND = { t: 1.6, fn: showWipe }; break;', 'if(!seaAutoWipe(G,e))PEND = { t: 1.6, fn: showWipe }; break;');
  swap('function tickG(G) {',"function tickG(G) {\n  if(G.state==='wipe')seaRetryTick(G);");
};
