'use strict';
// node tests/level-qing.cjs index.html INPUT.json OUTPUT.json [--fake]
// 接着第一章的同一个角色，照据点任务从 10 级升到 20 级。单独跑这一章用 level-posts.cjs index.html qing。
const fs=require('node:fs'),{chapter,fail}=require('./level-posts.cjs');
const [html,input,out]=process.argv.slice(2).filter(s=>!s.startsWith('--'));
chapter(html,'qing',input,{fake:process.argv.includes('--fake')}).then(d=>fs.writeFileSync(out,JSON.stringify(d))).catch(fail);
