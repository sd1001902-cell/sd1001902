'use strict';
// node tests/leveling-sim.cjs index.html all 5019 seal --check
// 每段读入上一段的真实存档。游戏内自动模式、自动寻路、正常掉落与换装，不调攻击力，不注入经验。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const args=process.argv.slice(2);
const [html='index.html',job='all',seed='5019',fac='seal']=args.filter(s=>!s.startsWith('--'));
assert(['seal','star'].includes(fac)&&Number.isSafeInteger(+seed)&&+seed>0);
const names=job==='all'?['hunter','mage','warrior']:[job];
function simulate(cls){
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'kh-journey-'));
 try{
  let identity,segments=[],input=null;
  for(const [map,goal] of [['south',10],['qing',20],['ridge',40]]){
   const out=path.join(folder,goal+'.json');
   const inputs=input?[input,out]:[cls,out,seed,fac];
   execFileSync(process.execPath,[path.join(__dirname,'level-'+map+'.cjs'),html,...inputs],{stdio:'inherit'});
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
  assert.deepEqual(segments.map(x=>[x.from,x.to]),[[1,10],[10,20],[20,30],[30,40]]);
  for(const x of segments)for(const key of ['seconds','kills','deaths']){
   assert(Number.isSafeInteger(x[key])&&(key==='deaths'?x[key]>=0:x[key]>0),key);
  }
  const sum=k=>segments.reduce((n,row)=>n+row[k],0);
  const seconds=sum('seconds'),within=seconds>=21600&&seconds<=28800;
  const result={cls,seed:+seed,fac,seconds,kills:sum('kills'),deaths:sum('deaths'),within,
   stages:segments.map(({from,to,seconds,kills,deaths})=>({from,to,seconds,kills,deaths}))};
  console.log('RESULT',JSON.stringify(result));
  if(args.includes('--check'))assert(within,cls+' 基础路线用时不在 6–8 小时内');
  return result;
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
}
const reports=names.map(simulate);
console.table(reports.map(({cls,seconds,kills,deaths,within})=>({cls,minutes:(seconds/60).toFixed(1),kills,deaths,within})));
