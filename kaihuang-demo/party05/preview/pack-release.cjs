'use strict';
// 老书签兼容页。只指向正式 05，不复制单图调试文件，不传角色或查询参数。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const check=process.argv.includes('--check');
const names=['youdu','xiong','tiangui','starfall','palace','liubo-full'];
function write(name,content){
  const f=path.join(__dirname,name);
  if(check)assert.equal(fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'),content,name+' 应指向正式入口');
  else fs.writeFileSync(f,content)
}
function page(to){
  return '<!doctype html>\n<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>开荒 · 山海行</title><meta http-equiv="refresh" content="0;url='+to+'"></head>\n<body><p>六张地图已加入正式游戏。<a href="'+to+'">进入开荒 · 山海行</a></p></body></html>\n'
}
write('index.html',page('../'));
for(const n of names)write('play/'+n+'.html',page('../../'));
write('play/manifest.json',JSON.stringify({entry:'../../',redirects:names.map(n=>n+'.html')},null,2)+'\n');
console.log('旧书签 7 条均转入正式 05')
