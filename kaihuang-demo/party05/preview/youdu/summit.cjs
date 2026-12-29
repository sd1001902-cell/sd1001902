'use strict';
// 只把雪山的地图和资源嵌入内存版。行记、寻路、怪物、碰撞与战斗沿用 05 同一份实现。
const fs=require('node:fs');
module.exports=function summit({origin,read,file,plates}){
 const manifest=JSON.parse(read('../../chapters/ridge/assets.json')),files={};
 for(const [id,src] of Object.entries(manifest)){
   if(/^s\d\d$/.test(id)||id==='grove'||id==='surveyS')
     files[id]='data:image/webp;base64,'+fs.readFileSync(file('../../'+src)).toString('base64');
 }
 if(Object.keys(files).length!==20)throw Error('复核雪山资源清单');
 const aliases=['snow','ice','props','massif','hut','wheel','forge','street','pass','glider'];
 const shared=aliases.map(k=>{
   if(!plates[k])throw Error('缺少云上图层 '+k);
   return (k==='glider'?k:'q'+k)+':MailArt.'+k
 }).join(',');
 function change(s,a,b){
   if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('复核幽都山挂接点 '+a);
   return s.replace(a,()=>b)
 }
 let core=origin('core');
 core=change(core,"const gates={s09:'xuangong',g12:'liubo',g16:'tiangui'};","const gates={};");
 core=change(core,"id==='grove'||","id[0]==='q'||id==='grove'||");
 core=change(core,"ChapterArt.request(im,FILES[id],op,valid=>valid?ok(im):no(Error('缺少地图 '+id)))",
   "im.onload=()=>ok(im);im.onerror=()=>no(Error('缺少地图 '+id));im.src=FILES[id]");
 core=change(core,"if(action==='next'){close();return World.warp(v)}","if(action==='next'){close();return Expedition.cross()}");
 core=change(core,"if(action==='home'){close();return World.home()}","if(action==='home'){close();return panel('map')}");
 core=change(core,"CH.lv<30?'30级去草原 · 围猎或副本':'打开行记前往草原'","'可继续围猎、走访山民或上云送信'");
 let panel=origin('panel');
 panel=change(panel,panel.slice(panel.indexOf('    const snow=z==='),panel.indexOf('  function inventory()')),
   "    return B('next','','云上回信','wet',locked);\n  }\n");
 panel=change(panel,"B('home','','回城','',locked)+",'');
 const ground=require('./mountain.cjs')(origin('ground'));
 const life=read('mountain-life.js');
 return [
   'const {PLANS,BOOK}='+read('../../chapters/ridge/maps.json')+';const IMAGES={},FILES={...'+JSON.stringify(files)+','+shared+'};',
   ground,change(origin('terrain-map'),"for(const n of g.npcs)dot(n,2.15,", "for(const n of g.npcs)if(MountainLife.visible(n,g))dot(n,2.15,"),
   ...['wild','journey','beast','airfx','flight'].map(origin),panel,core,life,
   'Object.assign(QLand,{add:list=>MountainLife.add(list),prop:(c,o)=>MountainLife.prop(c,o),frame(){},clipRing(){},nearFace(){return false}});',
   'const terrain=QLand.draw;QLand.draw=(c,g)=>{terrain(c,g);MountainLife.draw(c,g)};',
   'return {QL,Journey,QWild,Flight,Beast,QLand,QPts,QXY,QFerry,life:MountainLife,get QGeo(){return QGeo}}'
 ].join('\n;\n')
};
