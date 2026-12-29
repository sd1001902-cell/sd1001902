'use strict';
// 地图作者修改原画或地形后，先分别执行五张地图的 bake.cjs，再发布这些高清切片。
// 常规构建只使用随库提交的分片，无需画布依赖或诊断页。
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),src=process.argv[2]||path.join(root,'preview');
for(const [dir,id,w,h] of [['xiong','xiong',9,6],['tiangui','tiangui',9,12],['starfall','ruins',12,12],['palace','xuangong',12,8],['liubo-full','liubo',10,7]]){
  const base=path.join(src,dir,'dist'),out=path.join(root,'art/atlas',id);
  fs.mkdirSync(out,{recursive:true});
  const read=(n,sub=dir==='tiangui'?'full-land':'land')=>fs.readFileSync(path.join(base,sub,n+'.webp'));
  const put=(n,data)=>fs.writeFileSync(path.join(out,n+'.webp'),data);
  put('flat',read('flat'));
  for(let k=0;k<w*h;k++){
    const data=read(id==='liubo'||id==='xuangong'?k:k%w+'-'+Math.floor(k/w));
    put(k,data);
    if(id==='liubo'){
      const other=read(k,'land-high');
      if(!data.equals(other))put('high-'+k,other)
    }
  }
  if(id==='tiangui'||id==='ruins'){
    put('ground',read('ground'));
    const obj=JSON.parse(fs.readFileSync(path.join(base,dir==='tiangui'?'full-land':'land','stands.json')));
    let i=0;
    for(const row of Object.values(obj)){
      put('stand-'+i,Buffer.from(row[3],'base64'));
      row[3]='stand-'+i++;
    }
    fs.writeFileSync(path.join(out,'stands.json'),JSON.stringify(obj)+'\n');
  }else if(id==='liubo'){
    put('high',read('flat','land-high'));
    for(let k=0;k<108;k++)if(k<12||k>=96||k%12===0||k%12===11)put('rim-'+k,read(k,'land-rim'))
  }else put('fringe',read('fringe'));
  console.log(id,w*h,'块地表')
}
