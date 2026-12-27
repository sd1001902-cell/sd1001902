'use strict';
// RAID=youdu|tianqing|night PLAN=skip|tap|second SEED=45119 node tests/tactic-route.cjs index.html [--heroic]
// 用全本通关测试的十人队和逐帧输入。自动驾驶仅用于模拟真人；发令等 0.43 秒，再走按钮同一校验入口。
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const raid=process.env.RAID,plan=process.env.PLAN||'tap';
assert(['youdu','tianqing','night'].includes(raid)&&['skip','tap','second'].includes(plan));
const src=fs.readFileSync(path.join(__dirname,raid==='night'?'court-route.cjs':'land-route.cjs'),'utf8');
const probe=`
  const battles=[],casts={};
  let tactSample=null,tactPick=null,tactDue=0,tactEncounter=null;
  function checkTactics(){
    const s=g.khTips;
    if(!s||s.duty!==g.khDuty)return;
    if(tactEncounter!==s){
      tactEncounter=s;tactPick=null;
      tactSample={boss:s.duty.mob,seen:[],used:[],pairs:0};
      battles.push(tactSample)
    }
    const options=khTacticChoices(g);
    assert(options.length<=2);
    if(options.length&&!options[0].ticket.logged){
      options[0].ticket.logged=true;
      tactSample.seen.push(options.map(o=>o.key).join('/'));
      if(options.length===2)tactSample.pairs++
    }
    if(!options.length||'${plan}'==='skip'){tactPick=null;return}
    const q=options['${plan}'==='second'?options.length-1:0];
    if(tactPick?.ticket!==q.ticket){tactPick=q;tactDue=g.t+.43;return}
    if(g.t<tactDue)return;
    tactPick=null;
    if(khTacticUse(g,q)){
      tactSample.used.push(q.key);casts[q.kind]=(casts[q.kind]||0)+1;
      assert(!khTacticUse(g,q),'同一指令重复提交');
    }
  }
`;
assert(src.includes('function step(){')&&src.includes(';tickG(g);'));
const code=src.replace('function step(){',probe+'\n  function step(){').replace(';tickG(g);',';tickG(g);checkTactics();')
  .replace('tries>=4','tries>=12').replace('++tries<=4','++tries<=12').replace('30*8500','30*16000')
  .replace('assert.equal(g.result,\'win\'', "console.log('TACTICS',JSON.stringify({seconds:Math.round(g.t),battles,casts}));assert.equal(g.result,'win'")
  .replace('vm.runInNewContext(body,env);',"vm.runInNewContext('(function(Math,Date,performance){'+body+String.fromCharCode(10)+'})(Math,Date,performance)',env);");
new Function('require','__dirname','process',code)(require,__dirname,process);
