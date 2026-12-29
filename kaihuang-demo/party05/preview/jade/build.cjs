'use strict';
// 从已经通过 build.cjs --check 的 05 入口生成独立、离线的体验页。正式入口不引用试玩模块。
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n');
// 单庭和全宫共用入口隔离、视线补丁与青岚泽水深适配。
function make(extra='',testing=false,scene={}){
  let html=require('../../build.cjs').reference();
  function swap(needle,value){
    const at=html.indexOf(needle);
    if(at<0||at!==html.lastIndexOf(needle))throw Error('05 入口已变化，请核查试玩接入点 '+needle.slice(0,56));
    html=html.replace(needle,()=>value)
  }
  swap('<head>', '<head>\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">');
  swap('<title>开荒 · 山海行 | 副本 05</title>','<title>'+(scene.realm||'黑水玄宫')+' · '+(scene.title||'漆玉石庭试玩')+' | 开荒 · 山海行</title>');
  swap("window.addEventListener('load', khOfflineInit);","");
  swap("try{kcInit()}","try{KC.active=false}");
  swap("if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);","");
  swap("const KH_DETAIL =",read('../xiong/isolation.js')+'\nconst KH_DETAIL =');
  swap("if (best) { I.target", "if (!best && xiongGroundDown(e,p,left))return;\nif (best) { xiongTarget(best); I.target");
  // 只在试玩接通青岚泽的 QSwim。保留副本的关卡、AI、镜头、脚点与技能范围。
  swap('if(G.ql)QSwim.unit(', 'if(G.ql||G.tw)QSwim.unit(');
  swap('const dep=sub?3:g.ql?QGeo.water(wx,wy):0;', 'const dep=sub?3:g.ql?QGeo.water(wx,wy):xiongDepth(g,u,wx,wy);');
  swap('function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):0;',
       'function pet(c,g,u,x,y,o){\n    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):xiongPetDepth(g,u,x,y);');
  swap('const h=mob?(u.mob===', 'const h=g.tw?xiongDraft(u,dep,wx,wy):mob?(u.mob===');
  // 副本队友的陆地姿势缓存会绕过入水骨骼和水线偏移，湿身时走原生骨骼。
  swap('if(o.raidPose&&khRaidBrush(', 'if(!o.qsw&&o.raidPose&&khRaidBrush(');
  // 给伏在水面的怪物和坐骑留足裁剪空间。
  const anchor=html.indexOf('function surface(c,x,y,z,s,r,h,mob,draw)');
  const end=html.indexOf('function unit(c,g,u,al,t,dt,selfMark)',anchor);
  if(anchor<0||end<0)throw Error('青岚泽裁剪入口已变更');
  const surface=html.slice(anchor,end);
  const wide=surface.replaceAll('169*z','420*z').replaceAll('207*z','420*z');
  if(wide===surface)throw Error('青岚泽裁剪范围已变更');
  swap(surface,wide);
  swap('foam(c,x,surf,s,z,r,mob);','c.save();xiongClipFoam(c,x,y,z);foam(c,x,surf,s,z,r,mob);c.restore();');
  swap('c.translate(x,surf);c.scale(z,z);','xiongClipFoam(c,x,y,z);c.translate(x,surf);c.scale(z,z);');
  // 同时适配原版和怪物新动作版的阴影半径计算。
  swap("continue; const [X, Y] = W2S(ux, uy),", "continue; if(xiongDepth(G,u,ux,uy))continue; const [X, Y] = W2S(ux, uy),");
  swap('khDrawRider(c, X, Y, heroLook(P),', 'if(xiongDepth(G,P,pxw,pyw))QSwim.unit(c,G,P,al,t,0,selfMark);else khDrawRider(c, X, Y, heroLook(P),');
  swap('开怪或出区计时',scene.timer||'开怪计时 · 5组');
  swap('全自动 · 自动掷点，满包转待领取','全自动 · 自行寻怪，摇杆可接手');
  const alert='if (P.alive && inZone(z, pxw, pyw, 0)) inDanger = true;';
  swap(alert,alert+'\n    jadeWarnClip(c,G,z);');
  const rings='\n}\nfor (let i = FX.rings.length - 1; i >= 0; i--)';
  swap(rings,'\n    if(z.jadeMask)c.restore();'+rings);
  require('./sight-patch.cjs')(swap);
  if(!testing){
    swap('anList(list);','if(G.tw)jadeOcclusion.queue(list);\n  anList(list);');
    swap('if(k===41){rqProp(c,G,o,Z);continue}', 'if(k===48){jadeOcclusion.paint(c,G,o,Z,al,list);continue}\n    if(k===41){rqProp(c,G,o,Z);continue}');
  }
  if(scene.patch)scene.patch(swap);
  const base=scene.dir||__dirname;
  const local=file=>fs.readFileSync(path.join(base,file),'utf8').replace(/\r\n/g,'\n');
  const files=scene.files||['habitat.js','terrain.js','../xiong/geometry.js','sight.js','encounters.js','movement.js','party.js'];
  let source=files.map(file=>scene.adapt?scene.adapt(file,local(file)):local(file)).join('\n');
  if(!testing){
    const encoded=file=>fs.readFileSync(path.join(__dirname,file)).toString('base64');
    const tiles=Array.from({length:scene.count||24},(_,i)=>fs.readFileSync(path.join(base,'dist/land/'+i+'.webp')).toString('base64'));
    const swim=scene.swim?local(scene.swim):read('../xiong/swim.js').replaceAll("'xiong'","'xuangong'")
      .replace(/const xiongFlying=.*;/,scene.flying||"const xiongFlying=new Set(['xg_yong','xg_youyan']);")
      .replace("if(u.mob==='jiuying')return 18;","").replace("'d_shuima'","'xg_tuo'");
    const land=(scene.land?scene.land(local('land.js')):local('land.js')).replace('@@MAP@@',()=>fs.readFileSync(path.join(base,'dist/land/flat.webp')).toString('base64'))
      .replace('@@TILES@@',()=>JSON.stringify(tiles))
      .replace('@@FRINGE@@',()=>fs.readFileSync(path.join(base,'dist/land/fringe.webp')).toString('base64'))
      .replace('@@RUINS@@',()=>encoded('art/ruins.webp')).replace('@@GARDEN@@',()=>encoded('art/garden.webp'));
    const view=[read('clip.js').trimEnd(),local('view.js'),local('play.js')].join('\n');
    source+='\n'+[swim,read('../xiong/tiles.js'),read('cover.js'),local('relief.js'),land,scene.render?scene.render(view):view].join('\n')
  }
  swap('/* party05-end */',source+'\n'+extra+'\n/* party05-end */');
  html=html.replace(/<link rel="apple-touch-icon"[^>]*>/,'');
  if(!testing)new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'jade.js'});
  return html
}
module.exports=make;
if(require.main===module){
  const html=make(),out=path.join(__dirname,'dist','jade.html');
  fs.mkdirSync(path.dirname(out),{recursive:true});
  fs.writeFileSync(out,html);console.log('漆玉石庭 · 独立试玩',Buffer.byteLength(html),'字节',out)
}
