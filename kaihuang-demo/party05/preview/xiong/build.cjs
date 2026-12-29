'use strict';
// 从已经通过 build.cjs --check 的 05 入口生成独立、离线的体验页。正式入口不引用试玩模块。
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n');
function make(extra=''){
  let html=require('../../build.cjs').reference();
  function swap(needle,value){
    const at=html.indexOf(needle);
    if(at<0||at!==html.lastIndexOf(needle))throw Error('05 入口已变化，请核查试玩接入点 '+needle.slice(0,56));
    html=html.replace(needle,()=>value)
  }
  swap('<head>', '<head>\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">');
  swap('<title>开荒 · 山海行 | 副本 05</title>','<title>凶水泽 · 自由探索试玩 | 开荒 · 山海行</title>');
  swap("window.addEventListener('load', khOfflineInit);","");
  swap("try{kcInit()}","try{KC.active=false}");
  swap("if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);","");
  swap("const KH_DETAIL =",read('isolation.js')+'\nconst KH_DETAIL =');
  swap("if (best) { I.target", "if (!best && xiongGroundDown(e,p,left))return;\nif (best) { xiongTarget(best); I.target");
  // 只在试玩接通青岚泽的 QSwim。保留副本的关卡、AI、镜头、脚点与技能范围。
  swap('if(G.ql)QSwim.unit(', 'if(G.ql||G.tw)QSwim.unit(');
  swap('const dep=sub?3:g.ql?QGeo.water(wx,wy):0;', 'const dep=sub?3:g.ql?QGeo.water(wx,wy):xiongDepth(g,u,wx,wy);');
  swap('function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):0;',
       'function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):xiongPetDepth(g,u,x,y);');
  swap('const h=mob?(u.mob===', 'const h=g.tw?xiongDraft(u,dep,wx,wy):mob?(u.mob===');
  // 副本队友的陆地姿势缓存会绕过入水骨骼和水线偏移，湿身时走原生骨骼。
  swap('if(o.raidPose&&khRaidBrush(', 'if(!o.qsw&&o.raidPose&&khRaidBrush(');
  // 大体型九婴的头颈需要更大的上边界，水线仍从同一个脚点计算。
  const anchor=html.indexOf('function surface(c,x,y,z,s,r,h,mob,draw)');
  const end=html.indexOf('function unit(c,g,u,al,t,dt,selfMark)',anchor);
  if(anchor<0||end<0)throw Error('青岚泽裁剪入口已变更');
  const surface=html.slice(anchor,end);
  const wide=surface.replaceAll('169*z','420*z').replaceAll('207*z','420*z');
  if(wide===surface)throw Error('青岚泽裁剪范围已变更');
  swap(surface,wide);
  swap('foam(c,x,surf,s,z,r,mob);','c.save();xiongClipFoam(c,x,y,z);foam(c,x,surf,s,z,r,mob);c.restore();');
  swap('c.translate(x,surf);c.scale(z,z);','xiongClipFoam(c,x,y,z);c.translate(x,surf);c.scale(z,z);');
  swap("continue; const [X, Y] = W2S(ux, uy),", "continue; if(xiongDepth(G,u,ux,uy))continue; const [X, Y] = W2S(ux, uy),");
  swap('khDrawRider(c, X, Y, heroLook(P),', 'if(xiongDepth(G,P,pxw,pyw))QSwim.unit(c,G,P,al,t,0,selfMark);else khDrawRider(c, X, Y, heroLook(P),');
  swap('anList(list);','if(G.tw)xiongLand.cover.queue(list);\n  anList(list);');
  swap('if(k===41){rqProp(c,G,o,Z);continue}', 'if(k===48){xiongLand.cover.paint(c,G,o,Z,al,list);continue}\n    if(k===41){rqProp(c,G,o,Z);continue}');
  const encoded=file=>fs.readFileSync(path.join(__dirname,file)).toString('base64');
  const art=encoded('dist/land/flat.webp'),grove=encoded('../../art/land/grove.webp');
  const tiles=Array.from({length:54},(_,k)=>encoded('dist/land/'+k%9+'-'+Math.floor(k/9)+'.webp'));
  const files=['habitat.js','terrain.js','geometry.js','tiles.js','../jade/cover.js','land.js','encounters.js','movement.js','details.js','swim.js','view.js','play.js'];
  const source=files.map(read).join('\n').replace('@@XIONG_MAP@@',()=>art)
    .replace('@@FRINGE@@',()=>encoded('dist/land/fringe.webp'))
    .replace('@@XIONG_GROVE@@',()=>grove).replace('@@XIONG_TILES@@',()=>JSON.stringify(tiles));
  swap('/* party05-end */',source+'\n'+extra+'\n/* party05-end */');
  html=html.replace(/<link rel="apple-touch-icon"[^>]*>/,'');
  new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'xiong.js'});
  return html
}
module.exports=make;
if(require.main===module){
  const out=path.join(__dirname,'dist','xiong.html');
  const html=make();
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,html);
  console.log('凶水泽 · 独立试玩',Buffer.byteLength(html),'字节',out)
}
