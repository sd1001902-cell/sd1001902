'use strict';
// 将雪山地面和居民接入正式 05。同一角色槽、四章调度、战斗和奖励依旧由正式入口管理。
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.resolve(root,f),'utf8').replace(/\r\n/g,'\n');
const ridge=f=>read('chapters/ridge/'+f+'.js'),mail=f=>read('preview/youdu/'+f+'.js');
function replace(src,k,v){
 const i=src.indexOf(k);
 if(i<0||i!==src.lastIndexOf(k))throw Error('复核雪山挂接点 '+k.slice(0,64));
 return src.slice(0,i)+v+src.slice(i+k.length)
}
module.exports=function youdu(html){
 const swap=(a,b)=>{html=replace(html,a,b)};
 const art={};
 for(const k of ['snow','ice','props','massif','hut','wheel','forge','street','pass']){
   art[k]='preview/youdu/art/'+k+'.webp';
   if(!fs.existsSync(path.join(root,art[k])))throw Error('缺少山街原画 '+k)
 }
 const manifest=JSON.parse(read('chapters/ridge/assets.json'));
 const shared={...manifest};
 for(const k in art)shared['q'+k]=art[k];
 swap('const IMAGES={},FILES='+JSON.stringify(manifest),'const IMAGES={},FILES='+JSON.stringify(shared));
 swap("id==='grove'||id==='surveyS'", "id[0]==='q'||id==='grove'||id==='surveyS'");
 swap(ridge('ground'),require('../preview/youdu/mountain.cjs')(ridge('ground')));
 const end='return {QL,Posts,QWild,Flight,Beast,QLand,QPts,QXY,QFerry,Zhuolu,get QGeo(){return QGeo}}})(Journey);';
 swap(end,[mail('mountain-life'),
   'const draw=QLand.draw; QLand.draw=(c,g,region)=>{draw(c,g,region);if(!region)MountainLife.draw(c,g)};',
   end.replace('{QL,Posts','{life:MountainLife,QL,Posts'),'const Summit=Ridge;'].join('\n'));
 swap('list.sort((a, b) => a[0] - b[0]);',
   'if(G.ridge)Ridge.life.add(list);\n  list.sort((a, b) => a[0] - b[0]);');
 swap('if(k===42&&G.pine)','if(k===54&&G.ridge){Ridge.life.prop(c,o);continue}\nif(k===42&&G.pine)');
 swap('function khBrush4(c,x,y,L,o){','function khBrush4(c,x,y,L,o){if(L.youduResident)return false;');
 return require('../preview/youdu/villagers.cjs')(require('../preview/youdu/pilot.cjs')(html))
};
