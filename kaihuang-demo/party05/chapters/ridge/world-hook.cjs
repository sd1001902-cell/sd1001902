module.exports=function(raw){
 const patch=(a,b)=>{
  if(!raw.includes(a)||raw.indexOf(a)!==raw.lastIndexOf(a))throw Error('world hook '+a);
  raw=raw.replace(a,()=>b)
 };
 patch('z=khSampleZoom(G,P,b,z,x,y,dt,lens);','z=G.ridge&&Ridge.Flight.active?Ridge.Flight.zoom():khSampleZoom(G,P,b,z,x,y,dt,lens);');
 patch('const kf = 1 - Math.exp(-dt * 5); CAM.x', 'if(G.ridge&&Ridge.Flight.active)[fx,fy]=Ridge.Flight.focus(pxw,pyw);const kf = 1 - Math.exp(-dt * (G.ridge&&Ridge.Flight.active?10:5)); CAM.x');
 patch('const selfMark=khSampleMark(G,pxw,pyw,lens), pilot=!!selfMark;', 'const air=G.ridge&&Ridge.Flight.active,selfMark=air?null:khSampleMark(G,pxw,pyw,lens),pilot=!!selfMark;');
 patch('for (const u of G.units) { const ap = anPose(G, u, al), ux =', 'for (const u of G.units) { if(air&&u.team===0)continue;const ap = anPose(G, u, al), ux =');
 patch('if (P.alive&&!rqQuiet(G)) { const [X, Y] = W2S(pxw, pyw), rr','if (!air&&P.alive&&!rqQuiet(G)) { const [X, Y] = W2S(pxw, pyw), rr');
 patch('if (u.pet && u.alive && vis(u.pet.x,u.pet.y,110))','if (!air&&u.pet && u.alive && vis(u.pet.x,u.pet.y,110))');
 patch('if(G.crownTransfer)crownTransitDraw(c,G,al);','if(G.crownTransfer)crownTransitDraw(c,G,al);if(air)Ridge.Flight.draw(c,G,al);');
 patch('function drawHud(c, G) {',"function drawHud(c, G) {if(G.ridge&&Ridge.Flight.active){Ridge.Flight.overlay(c,G);return}if(G.ridge)Ridge.QL.over?.(c);");
 patch("else if (e.pk?.land && G.map.cragWays) { cragFollow(G,e,e.hx,e.hy,8);","else if(G.ridge&&e.wildPoint){Ridge.QWild.steer(G,e,e.wildPoint.home,1.7)}\nelse if (e.pk?.land && G.map.cragWays) { cragFollow(G,e,e.hx,e.hy,8);");
 patch("const rg = D.ranged || 0, reach = rg ? d - tg.r <= rg : d - tg.r <= e.r + (D.boss ? 38 : 22);",`const rg = D.ranged || 0, reach = rg ? d - tg.r <= rg : d - tg.r <= e.r + (D.boss ? 38 : 22);
if(G.ridge&&(e.wildPoint||Ridge.Zhuolu?.zones.has(e.zoneId))&&(!Ridge.QGeo.clear(e.x,e.y,tg.x,tg.y)||(!reach&&e.detour?.path?.length>1&&e.detour.until>G.t))){
 if(!hasBuff(e,'root'))Ridge.QWild.steer(G,e,tg,1);
 return;
}`);
 patch("return Math.min(window.devicePixelRatio||1,FX.low?1.5:s.mode?[2,1.65,1.35,1.35][s.step]:2.5);",`
if(!G?.ridge)return Math.min(window.devicePixelRatio||1,FX.low?1.5:s.mode?[2,1.65,1.35,1.35][s.step]:2.5);
const native=window.devicePixelRatio||1;
if(FX.low)return Math.min(native,1.5);
// 和其他地图同一档。原来手机先用 3 倍，像素是别处的 2.25 倍，快机器从不掉帧就一直烫（用户 2027-01-01 反馈）。
const cap=Math.sqrt(3400000/Math.max(1,CSSW*CSSH));
return Math.min(native,Math.max(1,cap),s.mode?[2,1.65,1.35,1.35][s.step]:2.5);`);
 patch("else if (G.kind === 'field' && Math.abs(X - LW / 2) < 300)", "else if (G.ridge&&u.wildPoint){if(!air)Ridge.QWild.label(c,u,X,top-5)}else if (G.kind === 'field' && Math.abs(X - LW / 2) < 300)");
 // 沿用游戏本身的画笔、物种变体、受击和攻击动作。只让脚步跟随实际落点。
 patch("anArg(an, { variant:u.mob, s: bodyZ", "anArg(an, { fieldStep:u.wildPoint?Ridge.QWild.gait(u,al,t):undefined, variant:u.mob, s: bodyZ");
 patch("const fr = o.hit ? S.fl : o.mv > .2 ?", "const fr = o.hit ? S.fl : o.fieldStep != null ? S.f[o.fieldStep] : o.mv > .2 ?");
 return raw
}
