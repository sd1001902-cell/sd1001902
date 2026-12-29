'use strict';
// 用同一份地形和通行算法在构建时扫描不可变栅格。星陨裂墙按本局状态修改副本。
const vm=require('node:vm');
module.exports=function bake(src,id){
  const [habitat,terrain,geometry]=src;
  const first=geometry.indexOf('\n {\n'),last=geometry.indexOf(id==='ruins'?' // 初次采样':' twFind=');
  if(first<0||last<=first)throw Error('复核导航栅格 '+id);
  const engine=geometry.slice(0,last)+'\nreturn mask\n}';
  const read=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'../src',f),'utf8');
  const projection=read('trails/route.js').match(/const SX=[^;]+;\s*const unproj=[^;]+;/);
  const ratio=read('data/classes.js').match(/const KY\s*=\s*([.0-9]+),/);
  if(!projection||!ratio)throw Error('复核地图投影');
  const prelude='const KY='+ratio[1]+';'+projection[0];
  const map=terrain.slice(0,terrain.indexOf('twRoom=function')).replace(/const (?:tg|xiong)Art=new Image\(\);\n[^\n]+/,'');
  const make=vm.compileFunction([prelude,habitat,map,engine,'return '+(id==='ruins'||id==='tiangui'?'tg':'xiong')+'InitNav()'].join('\n;\n'),[],{filename:id+'-geometry.js'});
  const mask=make(),spans=[];
  for(let i=0;i<mask.length;){
    if(!mask[i]){i++;continue}
    let j=i+1;
    while(mask[j])j++;
    spans.push(i,j);i=j;
  }
  if(!spans.length||spans.at(-1)>=mask.length)throw Error('空地图或边界破损 '+id);
  const code=' const open='+JSON.stringify(spans)+';\n for(let i=0;i<open.length;i+=2)mask.fill(1,open[i],open[i+1]);\n';
  src[2]=geometry.slice(0,first)+'\n'+code+geometry.slice(last);
}
