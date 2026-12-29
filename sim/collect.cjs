'use strict';
/* 把各台机器的结果按任务合成一份：node collect.cjs 分片目录 结果目录 */
const fs=require('node:fs'),path=require('node:path');const [src,dst]=process.argv.slice(2);fs.mkdirSync(dst,{recursive:true});
const files=[];for(const d of fs.existsSync(src)?fs.readdirSync(src):[])for(const f of fs.readdirSync(path.join(src,d)))if(f!=='img')files.push(path.join(src,d,f));
const T={},I=[];
for(const d of fs.existsSync(src)?fs.readdirSync(src):[]){const im=path.join(src,d,'img');if(!fs.existsSync(im))continue;for(const k of fs.readdirSync(im))fs.cpSync(path.join(im,k),path.join(dst,'img',k.replace(/\.\d+$/,'')),{recursive:true})}
for(const f of files){const b=path.basename(f);if(b.startsWith('info.')){I.push(JSON.parse(fs.readFileSync(f,'utf8')));continue}const m=/^(.*)\.(\d+)\.txt$/.exec(b);if(m)(T[m[1]]??=[]).push([+m[2],f])}
for(const k in T)fs.writeFileSync(path.join(dst,k+'.txt'),T[k].sort((a,b)=>a[0]-b[0]).map(x=>fs.readFileSync(x[1],'utf8')).join(''));
fs.writeFileSync(path.join(dst,'info.json'),JSON.stringify(I.sort((a,b)=>a.shard-b.shard),null,1));
console.log(Object.keys(T).length+' 项，'+I.length+' 台交了结果');
