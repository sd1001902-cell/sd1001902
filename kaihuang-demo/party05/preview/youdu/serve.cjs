'use strict';
// 仅向回环地址提供当前构建出的单个离线页面。
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const game=path.join(__dirname,'dist','youdu.html');
fs.accessSync(game,fs.constants.R_OK);
const server=http.createServer((req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(!['GET','HEAD'].includes(req.method)||!['/','/youdu.html'].includes(req.url)){
   res.writeHead(404);res.end();return
 }
 fs.stat(game,(error,stat)=>{
   if(error){res.writeHead(503);res.end();return}
   res.writeHead(200,{'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8',
     'Content-Length':stat.size,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});
   if(req.method==='HEAD'){res.end();return}
   fs.createReadStream(game).on('error',()=>res.destroy()).pipe(res)
 })
});
server.listen(Number(process.argv[2]||41713),'127.0.0.1',()=>console.log('云上回信试玩 http://127.0.0.1:'+server.address().port+'/'));
