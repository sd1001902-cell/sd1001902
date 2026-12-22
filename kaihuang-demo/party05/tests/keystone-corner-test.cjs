'use strict';
// 牧师带队，北极天柜 3 层毕方周，7059。第三厅西南角猎人跟随点在墙内，旧版直至 1080 秒也无法带队继续。
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const text=execFileSync(process.execPath,[require.resolve('./keystone-scale-sim.cjs'),process.argv[2]||'index.html','G:A','3','1','tiangui','heal'],
  {encoding:'utf8',env:{...process.env,KS_TUNE:'',KS_DIAG:'1',KS_TANK:'warrior'}});
assert.match(text,/tiangui 3 bifang \d+ win/);
const [row]=JSON.parse(text.split('\n').find(x=>x.startsWith('JSON ')).slice(5));
assert.equal(row.win,1);assert.equal(row.inTime,1);
console.log('通过 · 北极天柜三层治疗带队，西南墙角绕行，限时通关', Math.round(row.time));
