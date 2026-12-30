'use strict';
// node tests/leveling-sim.cjs index.html all 5019 seal --check
// 1 级新角色照据点任务一路升到 40 级，每段读入上一段的真实存档。自动战斗、自动寻路、正常掉落与换装，副本真打，不调攻击力，不注入经验。
// 目标（2026-12-30 减半以后）：全程 3–4.2 小时，第一章不超过 45 分钟。--check 不达标就报错。--fake 只记账，不当实测。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const args=process.argv.slice(2),flags=args.filter(s=>s.startsWith('--'));
const [html='index.html',job='all',seed='5019',fac='seal']=args.filter(s=>!s.startsWith('--'));
assert(['seal','star'].includes(fac)&&Number.isSafeInteger(+seed)&&+seed>0);
const WHOLE=[3*3600,4.2*3600],FIRST=45*60;
const names=job==='all'?['hunter','mage','warrior']:[job];
function simulate(cls){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'kh-journey-'));
 try{
  let identity,segments=[],input=null;
  for(const [map,goal] of [['south',10],['qing',20],['ridge',40]]){
   const out=path.join(folder,goal+'.json');
   const inputs=input?[input,out]:[cls,out,seed,fac];
   execFileSync(process.execPath,[path.join(__dirname,'level-'+map+'.cjs'),html,...inputs,...flags.filter(f=>f!=='--check')],{stdio:'inherit'});
   const data=JSON.parse(fs.readFileSync(out,'utf8'));
   assert.equal(data.cls,cls);assert.equal(data.fac,fac);assert.equal(data.seed,+seed);
   const c=data.ch;
   assert(c.id&&c.cls===cls&&c.fac===fac&&c.lv===goal);
   if(!identity)identity=c.id;
   assert.equal(c.id,identity,'必须连续使用同一角色');
   assert.equal(c.khRestXp||0,0,'基础路线不带休息经验');
   assert.deepEqual(data.segments.slice(0,segments.length),segments);
   input=out;segments=data.segments;
  }
  assert.deepEqual(segments.map(x=>[x.chap,x.from,x.to]),[['south',1,10],['qing',10,20],['youshan',20,30],['zhuolu',30,40]]);
  for(const x of segments)for(const key of ['seconds','kills','deaths']){
   assert(Number.isSafeInteger(x[key])&&(key==='deaths'?x[key]>=0:x[key]>0),key);
  }
  const sum=k=>segments.reduce((n,row)=>n+row[k],0);
  const seconds=sum('seconds'),within=seconds>=WHOLE[0]&&seconds<=WHOLE[1]&&segments[0].seconds<=FIRST;
  const result={cls,seed:+seed,fac,seconds,kills:sum('kills'),deaths:sum('deaths'),within,
   stages:segments.map(({chap,from,to,seconds,dungeonSeconds,dungeons,kills,deaths,beforeDungeon,early})=>({chap,from,to,seconds,dungeonSeconds,runs:dungeons.length,kills,deaths,beforeDungeon,early}))};
  console.log('RESULT',JSON.stringify(result));
  return result;
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
const reports=names.map(simulate),m=s=>+(s/60).toFixed(1);
console.log('每章分钟数（括号里是其中打副本的）');
console.table(reports.map(({cls,seconds,kills,deaths,within,stages})=>({职业:cls,...Object.fromEntries(stages.map(s=>[s.chap,m(s.seconds)+'（'+m(s.dungeonSeconds)+'）'])),全程:m(seconds),小时:+(seconds/3600).toFixed(2),打怪:kills,倒下:deaths,达标:within})));
if(flags.includes('--check'))for(const r of reports){
 assert(r.stages[0].seconds<=FIRST,r.cls+' 第一章用了 '+m(r.stages[0].seconds)+' 分钟，超过 45');
 assert(r.within,r.cls+' 全程 '+m(r.seconds)+' 分钟，不在 3–4.2 小时内')
}
