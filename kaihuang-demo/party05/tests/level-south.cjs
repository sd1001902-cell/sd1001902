'use strict';
// node tests/level-south.cjs index.html [hunter] [结果.json] [5019] [seal|star] [--fake]
// 1 级新角色照据点任务升到 10 级。驱动在 level-posts.cjs，结果可以接着喂给 level-qing.cjs。
const fs=require('node:fs'),{chapter,fail}=require('./level-posts.cjs');
const [html,cls='hunter',out,seed='5019',fac='seal']=process.argv.slice(2).filter(s=>!s.startsWith('--'));
chapter(html,'south',{cls,seed:+seed,fac},{fake:process.argv.includes('--fake')}).then(d=>{if(out)fs.writeFileSync(out,JSON.stringify(d))}).catch(fail);
