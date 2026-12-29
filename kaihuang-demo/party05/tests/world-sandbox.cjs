'use strict';
// 复用跨章测试的横屏、网络隔离、内存档和画布。每个用例可建立独立的正式构建运行环境。
const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
const stop=source.indexOf('async function run(){');
if(stop<0)throw Error('未找到模拟环境');
module.exports=async function sandbox(suite,args={},preview=process.argv[2]){
 const {src,env,vm}=new Function('require','__dirname','process',source.slice(0,stop)+'\nreturn {src,env,vm}')(require,__dirname,{argv:[process.execPath,__filename,preview]});
 const marker='/* party05-end */';
 if(!src.includes(marker))throw Error('未找到游戏入口');
 const program=src.replace(marker,()=>';globalThis.testWorld=('+suite.toString()+');'+marker);
 vm.runInNewContext(program,env,{timeout:35000,filename:'world-sandbox'});
 await env.testWorld(args);
};
