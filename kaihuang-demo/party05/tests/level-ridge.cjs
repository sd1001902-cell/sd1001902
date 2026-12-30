'use strict';
// node tests/level-ridge.cjs index.html INPUT.json OUTPUT.json [--fake]
// 接着青岚泽的同一个角色，照据点任务走完幽都山（20–30）和涿鹿（30–40）。单独跑一章用 level-posts.cjs index.html youshan|zhuolu。
const fs=require('node:fs'),{chapter,fail}=require('./level-posts.cjs');
const [html,input,out]=process.argv.slice(2).filter(s=>!s.startsWith('--')),opt={fake:process.argv.includes('--fake')};
chapter(html,'youshan',input,opt).then(d=>chapter(html,'zhuolu',d,opt)).then(d=>fs.writeFileSync(out,JSON.stringify(d))).catch(fail);
