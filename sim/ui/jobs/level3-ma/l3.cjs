'use strict';
// node l3.cjs '{"cls":"mage","fac":"star",…}'  无画面从新号玩到满级，结果一行 JSON（开头 RESULT）
// 网页和 DOM 替身取自游戏自带测试 world-journey.cjs；玩家脑子在 brain.js
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.env.KH_ROOT,A=JSON.parse(process.argv[2]||'{}');
const js=fs.readFileSync(root+'/tests/world-journey.cjs','utf8').replace("'#mport'","'#mport','#rg-you'");
const {src,env}=new Function('require','__dirname','process',js.slice(0,js.indexOf('async function run(){'))+'\nreturn {src,env}')(require,root+'/tests',{argv:['node','x',root+'/index.html']});
env.Math=Object.create(Math);env.Date=class extends Date{};
const brain=fs.readFileSync(path.join(__dirname,'brain.js'),'utf8'),mark='/* party05-end */';
vm.compileFunction(src.replace(mark,()=>';boot();'+brain+';'+mark),Object.keys(env),{filename:'game.js'})(...Object.values(env));
const t=Date.now(),ch=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):null;if(ch)A.ch=1;
env.window.BR.play(A,ch&&(ch.ch||ch)).then(r=>{r.cpu=Math.round((Date.now()-t)/1000);if(process.env.OUTF)fs.writeFileSync(process.env.OUTF,JSON.stringify(r));else fs.writeSync(1,'RESULT '+JSON.stringify(r)+'\n');if(r.fail)console.log('没跑完 '+r.fail)}).catch(e=>{console.error(e.stack);process.exitCode=1});
