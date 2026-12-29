'use strict';
// 从校验过的 05 入口离线构建。主游戏不加载本目录，试玩也不加载任何站点资源。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8').replace(/\r\n/g,'\n');
const encoded=name=>fs.readFileSync(file('dist/land/'+name+'.webp')).toString('base64');
function make(extra=''){
  let html=read('../../index.html');
  function swap(from,to){
    const i=html.indexOf(from);
    if(i<0||i!==html.lastIndexOf(from))throw Error('请复核新版 05 入口 '+from.slice(0,60));
    html=html.replace(from,()=>to)
  }
  swap('<head>', '<head>\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">');
  swap('<title>开荒 · 山海行 | 副本 05</title>','<title>北极天柜 · 双王试行 | 开荒 · 山海行</title>');
  swap("window.addEventListener('load', khOfflineInit);","");
  swap("try{kcInit()}","try{KC.active=false}");
  swap("if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);","");
  swap('const KH_DETAIL =',read('isolation.js')+'\nconst KH_DETAIL =');
  swap('if (best) { I.target','if (!best && tgGroundDown(e,p,left))return;\n  if (best) { tgTarget(best); I.target');
  swap('全自动 · 自动掷点，满包转待领取','全自动 · 自主寻怪，摇杆随时接手');
  swap('开怪或出区计时','首战开始计时');
  const files=['habitat','terrain','geometry','land','encounters','movement','details','view','play'];
  const src=files.map(f=>read(f+'.js')).join('\n');
  swap('/* party05-end */',src+'\n'+extra+'\n/* party05-end */');
  swap('@@TG_MAP@@',encoded('flat'));
  swap('@@TG_SKY@@',fs.readFileSync(file('art/gorge.webp')).toString('base64'));
  swap('@@TG_TILES@@',JSON.stringify(Array.from({length:54},(_,i)=>encoded(i%9+'-'+Math.floor(i/9)))));
  html=html.replace(/<link rel="apple-touch-icon"[^>]*>/,'');
  new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'tiangui.js'});
  return html
}
module.exports=make;
if(require.main===module){
  const page=make(),dest=file('dist/tiangui.html');
  fs.writeFileSync(dest,page);
  console.log('北极天柜 · 双王试行',Buffer.byteLength(page),'字节',dest)
}
