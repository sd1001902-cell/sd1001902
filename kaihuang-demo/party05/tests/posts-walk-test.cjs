'use strict';
// node tests/posts-walk-test.cjs [index.html]。四章据点任务各找一个职业真跑一遍：真寻路、真打怪、真窗口，从本章起始等级做到副本门口。
// 走法写在 posts-south.cjs、posts-qing.cjs、posts-ridge.cjs、posts-ridge-ui.cjs，单跑它们可以换职业和阵营。
const {execFile}=require('node:child_process'),path=require('node:path'),{availableParallelism}=require('node:os');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const jobs=[['posts-south.cjs','seal','warrior'],['posts-ridge.cjs','zhuolu','warrior'],['posts-ridge.cjs','youshan','hunter'],['posts-qing.cjs','hunter'],
  ['posts-south.cjs','map'],['posts-south.cjs','old'],['posts-south.cjs','well'],['posts-ridge-ui.cjs']];
const run=([name,...args])=>new Promise(resolve=>execFile(process.execPath,[path.join(__dirname,name),file,...args],{timeout:600000,maxBuffer:1<<26},(e,out,err)=>{
  console.log((e?'没过':'通过')+' · '+[name,...args].join(' '));
  if(e){console.error((out+err).split('\n').slice(-25).join('\n'));process.exitCode=1}
  resolve()
}));
(async()=>{const next=async()=>{while(jobs.length)await run(jobs.shift())};await Promise.all(Array.from({length:Math.max(1,Math.min(4,availableParallelism()))},next))})();
