'use strict';
// node tests/boss-accept.cjs 快照路径 [首领编号…]。快照取自同批离线养号，绝不连接玩家存档。
// 队伍与战斗种子按序号匹配，同一编号只改变指定的操作。每场写一行，末尾在标准错误流打印各项未过的原因。
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const target={
 t_tuo:[81,95],t_lei:[44,84],t_fei:[99,66],t_taowu:[86,86],t_qiongqi:[61,90],t_yong:[98,100],t_hundun:[56,91],t_taotie:[82,94],
 tq_xiqu:[90,46],tq_gonggong:[42,95],tq_xiangliu:[100,100],tq_chen:[96,75],tq_zhurong:[61,94],tq_ge:[99,91],tq_chiyou:[92,74],tq_kunpeng:[55,40],
 nt_siren:[65,92],nt_rider:[56,21],nt_gargoyle:[44,74],nt_count:[30,70],nt_king:[76,63],nt_wolf:[71,90],nt_witch:[28,62]
};
const picks={t_taowu:['early','late'],t_qiongqi:['0','1','2','3'],t_hundun:['eye','ear','nose','mouth'],tq_xiangliu:['farm','seal'],tq_chen:['tq_chao','tq_xing','tq_chen'],tq_chiyou:['spear','axe','yue','hook'],tq_gonggong:['block','pair','hold']};
function plan(boss){
 const jobs=[],add=o=>jobs.push({boss,trim:true,...o});
 for(let i=0;i<32;i++)for(const play of ['bot','follow'])add({i,play});
 for(let i=0;i<40;i++)for(const heroic of [false,true])add({i,heroic,snap:true});
 for(const master of [0,6,12])for(const [cls,ti] of [['warrior',0],['paladin',0],['priest',0],['rogue',1],['mage',1]])add({i:7+master,master,cls,ti,sub:cls==='paladin'});
 for(let i=12;i<18;i++)for(const v of [{dead:true},{behind:true},{play:'none'}])add({i,...v});
 for(let i=0;i<60;i++)for(const policy of picks[boss]||[])add({i,policy});
 return jobs;
}
function check(boss,jobs,data){
 const errors=[],wins=rows=>rows.filter(r=>r.win).length,get=f=>data.filter((r,i)=>f(jobs[i],r));
 if(jobs.length!==data.length||data.some(r=>r.id!==boss||r.err||r.reason==='没打完'||!Number.isFinite(r.t)))return ['报错、卡住或场次缺失'];
 const active=get(j=>j.play==='bot'),still=get(j=>j.play==='follow');
 if(!wins(active)||2*wins(still)>wins(active))errors.push('站桩 '+wins(still)+'，主动 '+wins(active));
 if(boss==='tq_chiyou'&&![2,3].includes(wins(active.slice(0,9))))errors.push('前九场英雄蚩尤 '+wins(active.slice(0,9)));
 for(const h of [false,true]){
  const xs=get(j=>j.snap&&j.heroic===h),rate=wins(xs)*100/xs.length;
  if(Math.abs(rate-target[boss][+h])>10)errors.push((h?'英雄':'普通')+'胜率 '+rate+'%');
  if(!h&&xs.some(r=>r.win&&(r.rounds<3||r.first==null||r.first>(boss==='nt_king'?25:20)+.11)))errors.push('普通机制轮数或首次时间');
 }
 for(const name of ['dead','behind','none']){
  if(!wins(get((j,r)=>r.scenario===name)))errors.push(name+' 全败');
 }
 const a=[],t=[];
 for(const k of picks[boss]||[]){
  const r=get(j=>j.policy===k),s=r.filter(x=>x.win);
  if(!s.length||r.length<60)errors.push(k+' 无胜场或场数不足');
  else{a.push(s.length/r.length);t.push(s.reduce((q,x)=>q+x.t,0)/s.length)}
 }
 if(a.length&&(Math.max(...a)-Math.min(...a)>.150001||Math.max(...t)>Math.min(...t)*1.10))errors.push('打法差距过大');
 return errors;
}
module.exports={target,picks,plan,check};
if(require.main===module){
 const [data,...ids]=process.argv.slice(2);
 if(!data||!fs.existsSync(data))throw Error('请提供本地离线养号快照');
 for(const boss of ids.length?ids:Object.keys(target)){
  if(!Object.hasOwn(target,boss))throw Error('未知首领 '+boss);
  const jobs=plan(boss);
  const p=spawnSync(process.execPath,[path.join(__dirname,'boss-run.cjs'),'--arg='+JSON.stringify({data,jobs})],{encoding:'utf8',maxBuffer:4*1024*1024});
  if(p.error||p.status)throw p.error||Error(p.stderr||'模拟中断');
  process.stdout.write(p.stdout);
  const errors=check(boss,jobs,p.stdout.trim().split('\n').map(x=>JSON.parse(x)));
  console.error(boss,jobs.length,errors.length?errors.join('、'):'通过');
  if(errors.length)process.exitCode=1;
 }
}
