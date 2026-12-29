'use strict';
// 按当前战场分派水线、遮挡和输入，其他地图仍使用原渲染器。
module.exports=swap=>{
  swap('if (best) { I.target','if(!best&&khAtlas(G)?.ground(e,p,left))return;\nif (best) { khAtlas(G)?.target(best); I.target');
  for(const evt of ['pointerup','pointercancel','lostpointercapture']){
    const a="CV.addEventListener('"+evt+"', onUp)";
    swap(a,a.replace('onUp','e=>onUp(e)'))
  }
  swap('if(G.ql)QSwim.unit(', 'if(G.ql||khAtlas(G)?.depth)QSwim.unit(');
  swap('const dep=sub?3:g.ql?QGeo.water(wx,wy):0;', 'const dep=sub?3:g.ql?QGeo.water(wx,wy):khAtlas(g)?.depth?.(g,u,wx,wy)||0;');
  swap('function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):0;',
       'function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):khAtlas(g)?.petdepth?.(g,u,x,y)||0;');
  swap('const h=mob?(u.mob===', 'const h=khAtlas(g)?.draft?khAtlas(g).draft(u,dep,wx,wy):mob?(u.mob===');
  swap('if(o.raidPose&&khRaidBrush(', 'if(!o.qsw&&o.raidPose&&khRaidBrush(');
  swap('c.moveTo(x-169*z,surf-207*z);c.lineTo(x-169*z,surf);','c.moveTo(x-420*z,surf-420*z);c.lineTo(x-420*z,surf);');
  swap('c.lineTo(x+169*z,surf);c.lineTo(x+169*z,surf-207*z);','c.lineTo(x+420*z,surf);c.lineTo(x+420*z,surf-420*z);');
  swap('foam(c,x,surf,s,z,r,mob);','c.save();khAtlas(G)?.clipfoam?.(c,x,y,z);foam(c,x,surf,s,z,r,mob);c.restore();');
  swap('c.translate(x,surf);c.scale(z,z);','khAtlas(G)?.clipfoam?.(c,x,y,z);c.translate(x,surf);c.scale(z,z);');
  swap('continue; const [X, Y] = W2S(ux, uy),', 'continue; if(khAtlas(G)?.depth?.(G,u,ux,uy))continue; const [X, Y] = W2S(ux, uy),');
  swap('khDrawRider(c, X, Y, heroLook(P),', 'if(khAtlas(G)?.depth?.(G,P,pxw,pyw))QSwim.unit(c,G,P,al,t,0,selfMark);else khDrawRider(c, X, Y, heroLook(P),');
  swap('anList(list);','khAtlas(G)?.front?.queue(list);\nanList(list);');
  const mark='if(k===41){rqProp(c,G,o,Z);continue}';
  swap(mark,'if(k===48&&khAtlas(G)){khAtlas(G).front.paint(c,G,o,Z,al,list);continue}\nif(k===58&&khAtlas(G)){khAtlas(G).front.draw(c,G,o,Z,t);continue}\n'+mark);
  swap('const metal=(top)=>poly([[left+2,top]', 'c.save();if(khAtlas(g)?.rivets)c.transform(-w.ny,w.nx*KY,0,1,...pt(0,-11,0));const metal=(top)=>poly([[left+2,top]');
  swap('metal(-39);metal(-14);','metal(-39);metal(-14);khAtlas(g)?.rivets?.(c,u,w.open);');
  const gem="poly([[-3,0],[0,-5],[3,0],[0,5]],'#62d6e8','#2f6066',1.1);";
  swap(gem,"if(khAtlas(g)?.rivets)poly([[-4,0],[0,-6],[4,0],[0,6]],w.open?'#58efd5':'#e1a1ff','#47334b',1.1);else "+gem+"c.restore();");
  const tip="txt(c,msg,0,-72,'700 14px '+FONTS,'#ffe2aa','center',3)";
  swap(tip,"if(!khAtlas(g))"+tip);
  swap("Math.floor(K.sup / 100)) + '%' : '开怪或出区计时'",
    "Math.floor(K.sup / 100)) + '%' + (G.tw?.runLog?'  首领 '+G.tw.runLog.length+'/3':'') : khAtlas(G)?(['tiangui','ruins'].includes(G.dgId)?'首战开始计时':'开怪或出区计时'):'开怪或出区计时'");
};
