'use strict';
const fs=require('node:fs'),path=require('node:path');
const here=name=>path.join(__dirname,name);
function make(extra='',testing=false){
 const files=['habitat.js','terrain.js','../xiong/geometry.js','../jade/sight.js','boss.js','encounters.js','../jade/movement.js','movement.js','../jade/party.js'];
 return require('../jade/build.cjs')(extra,testing,{
   title:'全境三王试玩',count:70,realm:'流波海墟',timer:'开怪或离滩计时',dir:__dirname,files,swim:'../liubo/swim.js',
   adapt:(file,src)=>file.startsWith('../jade/')?src.replaceAll("'xuangong'","'liubo'"):src,
   patch(swap){
     require('./boss-patch.cjs')(swap);
     swap("Math.floor(K.sup / 100)) + '%' : '开怪或离滩计时'",
          "Math.floor(K.sup / 100)) + '%  首领 ' + (G.tw.runLog?.length||0) + '/3' : '开怪或离滩计时'")
   },
   land:src=>{
     const get=k=>fs.readFileSync(here('dist/land-high/'+k+'.webp')).toString('base64');
     const high=Array.from({length:70},(_,k)=>{
       const data=get(k);
       return fs.readFileSync(here('dist/land/'+k+'.webp')).toString('base64')===data?null:data
     });
     const rim=Array.from({length:108},(_,k)=>k<12||k>=96||k%12===0||k%12===11
       ?fs.readFileSync(here('dist/land-rim/'+k+'.webp')).toString('base64'):null);
     return fs.readFileSync(here('../liubo/waves.js'),'utf8')+'\n'+src+'\n'+fs.readFileSync(here('../liubo/land.js'),'utf8').replace('@@RIM@@',()=>JSON.stringify(rim))
       .replace('@@HIGH@@',()=>JSON.stringify(high)).replace('@@HIGHMAP@@',()=>get('flat'))
       .replace('@@WRECK@@',()=>fs.readFileSync(here('../liubo/art/wreck.png')).toString('base64'))
   }
 })
}
module.exports=make;
if(require.main===module){
 const html=make(),dst=here('dist/liubo.html');
 if(/@@[A-Z]+@@/.test(html))throw Error('存在未填入的试玩素材');
 fs.writeFileSync(dst,html);console.log('流波海墟 · 全境三王',Buffer.byteLength(html),'字节')
}
