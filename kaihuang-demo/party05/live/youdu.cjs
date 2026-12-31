'use strict';
// 将雪山地面、居民和云上支线接入正式 05。同一角色槽、四章调度、战斗和奖励依旧由正式入口管理。
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.resolve(root,f),'utf8').replace(/\r\n/g,'\n');
const ridge=f=>read('chapters/ridge/'+f+'.js'),mail=f=>read('preview/youdu/'+f+'.js');
function replace(src,k,v){
 const i=src.indexOf(k);
 if(i<0||i!==src.lastIndexOf(k))throw Error('复核云上回信挂接点 '+k.slice(0,64));
 return src.slice(0,i)+v+src.slice(i+k.length)
}
function cloud(art){
 const core=ridge('core');
 function part(a,b){
   const start=core.indexOf(a),end=core.indexOf(b,start+a.length);
   if(start<0||end<=start||start!==core.lastIndexOf(a))throw Error('复核云上回信共用片段 '+a);
   return core.slice(start,end)
 }
 // 两个场景采用相同坐标系与真实队伍。云上脚点单独落盘，不把分区名写到主线。
 const parts={
   quest:ridge('sky'),
   storage:[ridge('letters'),part(' const heroNames=', ' const near='),part(' function person(', ' function smooth('),
     part(' function party(', ' function enemy('),part(' function follow(', ' function down('),
     part(' function idle(g,e){',' function follow(').replace('function idle(','function roam(')].join('\n'),
   arrival:'owner=CH; const g=setup(at.id,at,field);g.player.face=PI;QLand.frame(g);status();return g',
   transfer:'sync,follow,leave,questHTML,bindQuest,position,',
   exit:"{t:'返回雪山',fn:()=>{resume();cross()}}",
   passage:mail('passage'),
   setup:replace(replace(part(' function setup(id,at){',' function travel('),'setup(id,at)','setup(id,at,field)'),
     'g.ridge={id,','scenes.set(g,field);g.ridge={cloud:true,id,'),
   clip:part(' function clip(g,u){',' function idle('),
   walk:part(' function walk(g){',' function tick(g){'),
   floor:replace(replace(part(' function floor(c){',' function mini('),
     "const q=current(),v=Posts.view(),pt=q.dest||(v.phase==='work'&&v.at.k==='look'?active():null);",'const q=current(),pt=q.dest;'),'Posts.floor(c);','')
 };
 // 对话框和两个按键在 letters.js 里另有一份，不跟雪山的据点任务混用。
 let run=mail('run').replace(' /* 05:buttons */\n /* 05:talk */\n','').replace(/\/\* 05:(\w+) \*\//g,(_,k)=>{
   if(!parts[k])throw Error('未知云上片段 '+k);
   return parts[k]
 });
 // 主线派来的飞禽和雪山的野怪同一套巡逻、追击和脱战走法，只换成云上的地形。
 const wild=ridge('wild'),from=wild.indexOf(' // 追击、脱战回窝'),to=wild.indexOf('  return {spawn,begin');
 if(from<0||to<from)throw Error('复核云上飞禽共用片段');
 const birds='const QWild=(()=>{const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),visible=(a,b)=>QGeo.clear(a.x,a.y,b.x,b.y),stock=g=>QL.quest.stock(g);\n'+wild.slice(from,to)+'return {idle,tick,hush,steer,label,gait}})();';
 run=replace(run,'return {QL,QLand,Flight,Beast,QGeo,QPts,CloudRun};','return {QL,QWild,QLand,Flight,Beast,QGeo,QPts,CloudRun};');
 // 背包、装备和城镇仍从正式菜单进入。
 run=replace(run,'inside(logBtn())||near(p,HUD.menu)<HUD.menu.r+8','inside(logBtn())');
 run=replace(run,"else if(k==='escape'||k==='b')panel();",'');
 return ['const IMAGES={},SOURCES='+JSON.stringify(art)+',Zhuolu=Summit.Zhuolu,Posts=Summit.Posts;',
   mail('geo'),birds,ridge('airfx'),require('../preview/youdu/flight.js')(ridge('flight')),mail('land'),mail('map'),run].join('\n;\n')
}
module.exports=function youdu(html){
 const swap=(a,b)=>{html=replace(html,a,b)};
 const art={};
 for(const k of ['ice','base','pass','air','snow','props','wheel','hut','massif','street','forge','wharf']){
   art[k]='preview/youdu/art/'+k+'.webp';
   if(!fs.existsSync(path.join(root,art[k])))throw Error('缺少山街原画 '+k)
 }
 const manifest=JSON.parse(read('chapters/ridge/assets.json'));
 art.glider=manifest.glider;
 const shared={...manifest};
 for(const k of ['snow','ice','props','massif','hut','wheel','forge','street','pass'])shared['q'+k]=art[k];
 swap('const Ridge=((World)=>{','let Ridge;\nconst Summit=((World)=>{');
 swap('const IMAGES={},FILES='+JSON.stringify(manifest),'const IMAGES={},FILES='+JSON.stringify(shared));
 swap("id==='grove'||id==='surveyS'", "id[0]==='q'||id==='grove'||id==='surveyS'");
 swap(ridge('ground'),require('../preview/youdu/mountain.cjs')(ridge('ground')));
 const end='return {QL,Posts,QWild,Flight,Beast,QLand,QPts,QXY,QFerry,Zhuolu,get QGeo(){return QGeo}}})(Journey);';
 swap(end,[mail('mountain-life'),
   'const draw=QLand.draw; QLand.draw=(c,g,region)=>{draw(c,g,region);if(!region)MountainLife.draw(c,g)};',
   end.replace('{QL,Posts','{life:MountainLife,QL,Posts'),
   replace(ridge('cloud-bridge'),'/* mail:factory */',cloud(art))].join('\n'));
 swap('list.sort((a, b) => a[0] - b[0]);',
   'if(G.ridge?.cloud)Ridge.QLand.add(list);else if(G.ridge)Summit.life.add(list);\n  list.sort((a, b) => a[0] - b[0]);');
 swap('if(k===42&&G.pine)','if(k===54&&G.ridge){(G.ridge.cloud?Ridge.QLand:Summit.life).prop(c,o);continue}\nif(k===42&&G.pine)');
 swap('khCamera(dt);','khCamera(dt);if(G.ridge?.cloud)Ridge.QLand.frame(G);');
 swap('function khBrush4(c,x,y,L,o){','function khBrush4(c,x,y,L,o){if(L.youduResident)return false;');
 const guide='khSampleGuide(c,G,tag.mode,slope,x,y);';
 swap(guide,guide+'if(G.ridge?.cloud)Ridge.QLand.clipRing(c,G);');
 const arrow='c.translate(hx-x,Math.max(16,hy)-y);';
 swap(arrow,'if(G.ridge?.cloud&&Ridge.QLand.nearFace(G,hx,hy)){c.restore();return}'+arrow);
 return require('../preview/youdu/villagers.cjs')(require('../preview/youdu/pilot.cjs')(html))
};
