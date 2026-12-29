'use strict';
// 从校验过的 05 入口离线构建。主游戏不加载本目录，试玩也不加载任何站点资源。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8').replace(/\r\n/g,'\n');
const encoded=name=>fs.readFileSync(file('dist/full-land/'+name+'.webp')).toString('base64');
function make(extra=''){
  let html=require('../../build.cjs').reference();
  function swap(from,to){
    const i=html.indexOf(from);
    if(i<0||i!==html.lastIndexOf(from))throw Error('请复核新版 05 入口 '+from.slice(0,60));
    html=html.replace(from,()=>to)
  }
  swap('<head>', '<head>\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">');
  swap('<title>开荒 · 山海行 | 副本 05</title>','<title>北极天柜 · 五区三王试玩 | 开荒 · 山海行</title>');
  swap("window.addEventListener('load', khOfflineInit);","");
  swap("try{kcInit()}","try{KC.active=false}");
  swap("if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);","");
  swap('const KH_DETAIL =',read('isolation.js')+'\nconst KH_DETAIL =');
  swap('if (best) { I.target','if (!best && tgGroundDown(e,p,left))return;\n  if (best) { tgTarget(best); I.target');
  swap('全自动 · 自动掷点，满包转待领取','全自动 · 自主寻怪，摇杆随时接手');
  swap('开怪或出区计时','首战开始计时');
  // 只在试玩接通青岚泽的 QSwim。保留副本的关卡、AI、镜头、脚点与技能范围。
  swap('if(G.ql)QSwim.unit(', 'if(G.ql||G.tw)QSwim.unit(');
  swap('const dep=sub?3:g.ql?QGeo.water(wx,wy):0;', 'const dep=sub?3:g.ql?QGeo.water(wx,wy):tgDepth(g,u,wx,wy);');
  swap('function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):0;',
       'function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):tgPetDepth(g,u,x,y);');
  swap('const h=mob?(u.mob===', 'const h=g.tw?tgDraft(u,dep,wx,wy):mob?(u.mob===');
  // 副本队友的陆地姿势缓存会绕过入水骨骼和水线偏移，湿身时走原生骨骼。
  swap('if(o.raidPose&&khRaidBrush(', 'if(!o.qsw&&o.raidPose&&khRaidBrush(');
  swap('foam(c,x,surf,s,z,r,mob);','c.save();tgClipFoam(c,x,y,z);foam(c,x,surf,s,z,r,mob);c.restore();');
  swap('c.translate(x,surf);c.scale(z,z);','tgClipFoam(c,x,y,z);c.translate(x,surf);c.scale(z,z);');
  swap("continue; const [X, Y] = W2S(ux, uy), beast =", "continue; if(tgDepth(G,u,ux,uy))continue; const [X, Y] = W2S(ux, uy), beast =");
  swap('khDrawRider(c, X, Y, heroLook(P),', 'if(tgDepth(G,P,pxw,pyw))QSwim.unit(c,G,P,al,t,0,selfMark);else khDrawRider(c, X, Y, heroLook(P),');
  swap("if(G.dgId==='night')ntDistrictCast(G,list,vis);",
    "if(G.tw)tgScenery.queue(list);else if(G.dgId==='night')ntDistrictCast(G,list,vis);");
  swap('if(k===41){rqProp(c,G,o,Z);continue}',
    'if(k===58){tgScenery.draw(c,G,o,Z,t);continue}if(k===41){rqProp(c,G,o,Z);continue}');
  const files=['habitat','terrain','geometry','scenery','land','encounters','movement','focus','details','swim','view','play'];
  const src=files.map(f=>read(f+'.js')).join('\n');
  swap('/* party05-end */',src+'\n'+extra+'\n/* party05-end */');
  swap('@@TG_MAP@@',encoded('flat'));
  swap('@@TG_GROUND@@',encoded('ground'));
  swap("'@@TG_STANDS@@'",read('dist/full-land/stands.json'));
  swap('@@TG_SKY@@',fs.readFileSync(file('art/gorge.webp')).toString('base64'));
  swap('@@TG_SEA@@',fs.readFileSync(file('art/water.webp')).toString('base64'));
  swap('@@TG_TILES@@',JSON.stringify(Array.from({length:108},(_,i)=>encoded(i%9+'-'+Math.floor(i/9)))));
  html=html.replace(/<link rel="apple-touch-icon"[^>]*>/,'');
  new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'tiangui.js'});
  return html
}
module.exports=make;
if(require.main===module){
  const page=make(),dest=file('dist/tiangui-full.html');
  fs.writeFileSync(dest,page);
  console.log('北极天柜 · 五区三王试玩',Buffer.byteLength(page),'字节',dest)
}
