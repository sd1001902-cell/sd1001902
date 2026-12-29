'use strict';
// 试玩在生成时接入 05，正式入口不会引用本目录或这些地形数据。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name),'utf8').replace(/\r\n/g,'\n');
const origin=name=>read('../../chapters/ridge/'+name+'.js');
function between(src,start,end){
 const i=src.indexOf(start),j=src.indexOf(end,i+start.length);
 if(i<0||j<=i||i!==src.lastIndexOf(start))throw Error('复查 05 片段 '+start);
 return src.slice(i,j);
}
function make(){
 let html=require('../../build.cjs').reference();
 function swap(from,to){
  const i=html.indexOf(from);
  if(i<0||i!==html.lastIndexOf(from))throw Error('复查 05 入口 '+from.slice(0,50));
  html=html.slice(0,i)+to+html.slice(i+from.length);
 }
 swap('<head>', '<head>\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:">');
 swap('<title>开荒 · 山海行 | 副本 05</title>','<title>幽都山 · 雪驿与云上回信 | 开荒 · 山海行</title>');
 html=html.replace(/<link rel="apple-touch-icon"[^>]*>/,'');
 swap("window.addEventListener('load', khOfflineInit);","");
 swap('try{kcInit()}','try{KC.active=false}');
 swap("if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);","");
 swap('const KH_DETAIL =',read('../tiangui/isolation.js')+'\nconst KH_DETAIL =');
 swap("window.addEventListener('storage', e=>{","window.addEventListener('storage', e=>{return;");
 // 点按松开才寻路，拖动立即交还原生虚拟摇杆。
 swap('if (best) { I.target','if (!best && G.ridge) { Ridge.QL.point(e,p); return }\nif (best) { I.target');
 swap("if(G?.ridge){if(Ridge.Flight.active)return;Ridge.QL.show(c)}","if(G?.ridge)return Ridge.QL.show(c);");
 swap('count=g.raid?2:3;', 'count=g.raid||g.ridge?2:3;');
 swap('list.sort((a, b) => a[0] - b[0]);','if(G.ridge)Ridge.QLand.add(list);\nlist.sort((a, b) => a[0] - b[0]);');
 swap('for (const n of G.npcs) if (vis(n.x, n.y, 120))','for (const n of G.npcs) if (vis(n.x, n.y, 120)&&(!G.ridge||Ridge!==Summit||Summit.life.visible(n,G)))');
 swap('if(k===42&&G.pine)','if(k===54&&G.ridge){Ridge.QLand.prop(c,o);continue}\nif(k===42&&G.pine)');
 swap("el.querySelector('.ra-world').onclick=()=>{if(valid()){close();WorldAtlas.open()}};",
      "el.querySelector('.ra-world').remove();");
 swap('khCamera(dt);', 'khCamera(dt);if(G.ridge)Ridge.QLand.frame(G);');
 // 街上至多四位山民，直接按当前视野绘制手和针线，避免放大小画布上的待机缓存。
 swap('function khBrush4(c,x,y,L,o){','function khBrush4(c,x,y,L,o){if(L.youduResident)return false;');
 const guide='khSampleGuide(c,G,tag.mode,slope,x,y);';
 swap(guide,guide+'if(G.ridge)Ridge.QLand.clipRing(c,G);');
 const arrow='c.translate(hx-x,Math.max(16,hy)-y);';
 swap(arrow,'if(G.ridge&&Ridge.QLand.nearFace(G,hx,hy)){c.restore();return}'+arrow);
 const paths=Object.fromEntries(['ice','base','pass','air','snow','props','wheel','hut','massif','street','forge','wharf'].map(k=>[k,'art/'+k+'.webp']));
 paths.glider='../../'+JSON.parse(read('../../chapters/ridge/assets.json')).glider;
 const plates=Object.fromEntries(Object.entries(paths).map(([k,f])=>[k,'data:image/webp;base64,'+fs.readFileSync(file(f)).toString('base64')]));
 const core=origin('core');
 // 直接沿用本章入场、位移、绕障、寻路与按钮。试玩只拥有自己的进度。
 const parts={
  storage:'const save=()=>true; function party(){}',
  arrival:'owner=CH;const g=setup("s10");g.player.face=PI;status()',
  transfer:'sync(){},follow:()=>false,leave(){},',
  exit:"{t:'重开',fn:()=>location.reload()}",
  passage:read('passage.js'),
  setup:between(core,' function setup(id,at){',' function travel('),
  clip:between(core,' function clip(g,u){',' function idle('),
  walk:between(core,' function walk(g){',' function tick(g){'),
  buttons:between(core,' function logBtn(){',' function detourBtn('),
  floor:between(core,' function floor(c){',' function mini('),
  talk:between(core,' function say(n,text,fn){',' function guide(')
 };
 const run=read('run.js').replace(/\/\* 05:(\w+) \*\//g,(_,k)=>{
  if(!parts[k])throw Error('未知片段 '+k);
  return parts[k];
 });
 const body=['const IMAGES={},SOURCES=MailArt;',read('geo.js'),origin('airfx'),require('./flight.js')(origin('flight')),read('land.js'),read('map.js'),run].join('\n;\n');
 const end='})(Journey);';
 const summit=require('./summit.cjs')({origin,read,file,plates});
 swap(between(html,'const Ridge=((World)=>{',end)+end,
   // 正式版两章共用兽群绘制、冲锋和场景释放。此处只保留雪山与云上路线，
   // 它们没有草原分区或待释放的草原资源，不能从试玩页请求涿鹿图块。
   'const MailArt='+JSON.stringify(plates)+';\nconst Zhuolu={zones:new Map(),release(){}};\nlet Ridge;\nconst Summit=((World)=>{\n'+summit+'\n'+end+
   '\nconst Letters=((World)=>{\n'+body+'\n'+end);
 html=require('./pilot.cjs')(html);
 html=require('./villagers.cjs')(html);
 swap('/* party05-end */',read('expedition.js')+'\n'+read('start.js')+'\n/* party05-end */');
 new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'youdu.js'});
 return html;
}
module.exports=make;
if(require.main===module){
 const page=make(),dest=file('dist/youdu.html');
 fs.mkdirSync(file('dist'),{recursive:true});
 if(process.argv.includes('--check')){
  if(page!==fs.readFileSync(dest,'utf8'))throw Error('请先生成本地试玩');
 }else fs.writeFileSync(dest,page);
 console.log('冰镜湖 · 云上回信',Buffer.byteLength(page),'bytes',dest);
}
