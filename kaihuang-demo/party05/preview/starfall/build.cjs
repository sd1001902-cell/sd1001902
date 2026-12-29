'use strict';
// 从校验过的 05 入口离线构建。主游戏不加载本目录，试玩也不加载任何站点资源。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8').replace(/\r\n/g,'\n');
const encoded=name=>fs.readFileSync(file('dist/land/'+name+'.webp')).toString('base64');
function make(extra=''){
  let html=require('../../build.cjs').reference();
  function swap(from,to){
    const i=html.indexOf(from);
    if(i<0||i!==html.lastIndexOf(from))throw Error('请复核新版 05 入口 '+from.slice(0,60));
    html=html.replace(from,()=>to)
  }
  swap('<head>', '<head>\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">');
  swap('<title>开荒 · 山海行 | 副本 05</title>','<title>星陨遗迹 · 五区三王试玩 | 开荒 · 山海行</title>');
  swap("window.addEventListener('load', khOfflineInit);","");
  swap("try{kcInit()}","try{KC.active=false}");
  swap("if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);","");
  // 正式墙横放，试玩沿矿轨斜穿崖口。让门柱上的金属箍和嵌石也按柱面投影。
  swap('const metal=(top)=>poly([[left+2,top]',
    'c.save();c.transform(-w.ny,w.nx*KY,0,1,...pt(0,-11,0));const metal=(top)=>poly([[left+2,top]');
  swap('metal(-39);metal(-14);','metal(-39);metal(-14);tgRivets(c,u,w.open);');
  swap("poly([[-3,0],[0,-5],[3,0],[0,5]],'#62d6e8','#2f6066',1.1);",
    "poly([[-4,0],[0,-6],[4,0],[0,6]],w.open?'#58efd5':'#e1a1ff','#47334b',1.1);c.restore();");
  // 提示交给 view.js 的界面层，避开小地图及玩家箭头。
  swap("txt(c,msg,0,-72,'700 14px '+FONTS,'#ffe2aa','center',3)",'');
  swap('const KH_DETAIL =',read('isolation.js')+'\nconst KH_DETAIL =');
  swap('if (best) { I.target','if (!best && tgGroundDown(e,p,left))return;\n  if (best) { tgTarget(best); I.target');
  swap('全自动 · 自动掷点，满包转待领取','全自动 · 自主寻怪，摇杆随时接手');
  swap('开怪或出区计时','首战开始计时');
  swap('if(G.dgId===\'night\')ntDistrictCast(G,list,vis);',
    "if(G.tw)tgScenery.queue(list);else if(G.dgId==='night')ntDistrictCast(G,list,vis);");
  swap('if(k===41){rqProp(c,G,o,Z);continue}',
    'if(k===58){tgScenery.draw(c,G,o,Z,t);continue}if(k===41){rqProp(c,G,o,Z);continue}');
  const files=['habitat','terrain','geometry','scenery','land','encounters','movement','focus','details','view','play'];
  const src=files.map(f=>read(f+'.js')).join('\n');
  swap('/* party05-end */',src+'\n'+extra+'\n/* party05-end */');
  swap('@@TG_MAP@@',encoded('flat'));
  swap('@@TG_GROUND@@',encoded('ground'));
  swap("'@@TG_STANDS@@'",read('dist/land/stands.json'));
  swap('@@TG_SKY@@',fs.readFileSync(file('art/pit.webp')).toString('base64'));
  swap("'@@TG_TILES@@'",JSON.stringify(Array.from({length:144},(_,i)=>encoded(i%12+'-'+Math.floor(i/12)))));
  html=html.replace(/<link rel="apple-touch-icon"[^>]*>/,'');
  new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'starfall.js'});
  return html
}
module.exports=make;
if(require.main===module){
  const page=make(),dest=file('dist/starfall-full.html');
  fs.writeFileSync(dest,page);
  console.log('星陨遗迹 · 五区三王试玩',Buffer.byteLength(page),'字节',dest)
}
