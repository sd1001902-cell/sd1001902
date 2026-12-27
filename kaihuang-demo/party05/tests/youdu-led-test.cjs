// 独立的指挥联测。按屏幕可见的预警与状态出令，走正常冷却，不修改四档自主场结果。
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'youdu-audit.cjs'),origin=fs.readFileSync(file,'utf8');
const insertion=`
const commands=[],sent=new WeakSet(),casts=new WeakSet();
function observeLead(){
 const s=g.bp;
 if(g.state!=='play'||!s||!s.boss.alive||!p.alive)return;
 const b=s.boss,q=s.landPlan?.cadence?.job;
 const send=(key,id)=>{
   const ok=khRaidOrder(g,key,id);commands.push([s.id,rnd(g.t),key,ok?1:0,g.khOrder?.note?.msg||''])
 };
 if(!sent.has(s)){
    sent.add(s);
    if(s.id==='t_hundun'||s.id==='t_taotie')send('hold');
    if(s.id==='t_fei')send('spread');
    if(s.id==='t_qiongqi')send('gather',{x:p.x,y:p.y});
 }
 if(q&&q.at-g.t<=2.3&&q.at>g.t&&!sent.has(q)){sent.add(q);send('guard')}
 if(s.id==='t_tuo'&&s.brood&&!sent.has(s.brood)){
    const v=s.brood.team.find(o=>o.alive);
    if(v){sent.add(s.brood);send('focus',v.id)}
 }
 if((s.id==='t_hundun'||s.id==='t_taotie')&&b.vulnT>0&&!casts.has(s)){
   casts.add(s);send('burst')
 }
 const a=g.khOrder?.guard;
 if(a?.cast&&!casts.has(a)){casts.add(a);commands.push([s.id,rnd(g.t),'cast',1,a.skill])}
}
`;
const src=origin.replace('  const studyTeam=',insertion+'  const studyTeam=')
 .replace('record(active);','record(active);observeLead();')
 .replace("function dump(){ console.log", "function dump(){console.log(\"COMMANDS\",JSON.stringify(commands)); console.log");
assert(src.includes('observeLead();')&&src.includes('COMMANDS'));
new Function('require','__dirname',src)(require('node:module').createRequire(file),__dirname);
