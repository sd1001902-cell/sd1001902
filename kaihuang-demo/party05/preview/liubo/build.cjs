'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=name=>path.join(__dirname,name);
function make(extra='',testing=false){
 const files=['habitat.js','terrain.js','../xiong/geometry.js','../jade/sight.js','../jade/encounters.js','encounters.js','../jade/movement.js','../jade/party.js'];
 return require('../jade/build.cjs')(extra,testing,{
   title:'残帆滩试玩',realm:'流波海墟',timer:'开怪计时 · 潮滩',dir:__dirname,files,swim:'swim.js',
   adapt:(file,src)=>file.startsWith('../jade/')?src.replaceAll("'xuangong'","'liubo'"):src,
   land:src=>{
     const get=k=>fs.readFileSync(here('dist/land-high/'+k+'.webp')).toString('base64');
     const high=Array.from({length:24},(_,k)=>{
       const data=get(k);
       return fs.readFileSync(here('dist/land/'+k+'.webp')).toString('base64')===data?null:data
     });
     const rim=Array.from({length:48},(_,k)=>k<8||k>=40||k%8===0||k%8===7
       ?fs.readFileSync(here('dist/land-rim/'+k+'.webp')).toString('base64'):null);
     return fs.readFileSync(here('waves.js'),'utf8')+'\n'+src.replace('@@RIM@@',()=>JSON.stringify(rim))
       .replace('@@HIGH@@',()=>JSON.stringify(high)).replace('@@HIGHMAP@@',()=>get('flat'))
       .replace('@@WRECK@@',()=>fs.readFileSync(here('art/wreck.png')).toString('base64'))
   }
 })
}
module.exports=make;
if(require.main===module){
 const html=make(),dst=here('dist/liubo.html');
 if(/@@[A-Z]+@@/.test(html))throw Error('存在未填入的试玩素材');
 fs.writeFileSync(dst,html);console.log('流波海墟 · 单文件试玩',Buffer.byteLength(html),'字节')
}
