'use strict';
const fs=require('node:fs'),path=require('node:path');
const compose=require('../jade/build.cjs');
const scene={
 dir:__dirname,title:'三王试玩',timer:'开怪或出宫门计时',count:96,
 flying:"const xiongFlying=new Set(['xg_yong','xg_youyan','gudiao']);",
 files:['habitat.js','terrain.js','../xiong/geometry.js','../jade/sight.js','boss.js','encounters.js',
   '../jade/movement.js','movement.js','../jade/party.js'],
 patch(swap){
   require('./boss-patch.cjs')(swap);
   // 与计时条共享一行，留出右侧词缀位置，不另压住战场。
   swap("Math.floor(K.sup / 100)) + '%' : '开怪或出宫门计时'",
        "Math.floor(K.sup / 100)) + '%  首领 ' + (G.tw.runLog?.length||0) + '/3' : '开怪或出宫门计时'")
 },
 render(view){
   const sheet=fs.readFileSync(path.join(__dirname,'art/relics.webp')).toString('base64');
   const scene=fs.readFileSync(path.join(__dirname,'relics.js'),'utf8').replace('@@RELICS@@',()=>sheet);
   return scene+'\n'+view
 }
};
function build(extra='',testing=false){return compose(extra,testing,scene)}
module.exports=build;
if(require.main===module){
 const html=build(),out=path.join(__dirname,'dist','palace.html');
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.writeFileSync(out,html);
 console.log('玄宫三王 · 独立试玩',Buffer.byteLength(html),'字节',out)
}
