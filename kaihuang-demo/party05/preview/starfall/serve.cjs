'use strict';
// 只在当前电脑提供一个离线文件，启动时不读也不写游戏存档。
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'dist','starfall-full.html');
fs.accessSync(file,fs.constants.R_OK);
const port=Number(process.argv[2]||41709);
const server=http.createServer((request,response)=>{
  if(!['GET','HEAD'].includes(request.method)||!['/','/starfall-full.html'].includes(request.url)){
    response.writeHead(404);response.end();return
  }
  fs.stat(file,(err,info)=>{
    if(err){response.writeHead(503);response.end();return}
    response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'Content-Length':info.size,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});
    if(request.method==='HEAD'){response.end();return}
    fs.createReadStream(file).on('error',()=>response.destroy()).pipe(response)
  })
});
server.listen(port,'127.0.0.1',()=>console.log('星陨遗迹五区试玩 http://127.0.0.1:'+server.address().port+'/'));
