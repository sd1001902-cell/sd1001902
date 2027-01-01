'use strict'
// 在仓库任意目录运行。--list 只列用例。默认串行，可用 --jobs=2 控制并发。
// --shard=1/8 --out=目录 按全局序号记录第一片。目录仅接收 1.jsonl，详细日志仍在临时目录。
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {spawn}=require('node:child_process'),{createHash}=require('node:crypto')
const game=path.resolve(__dirname,'../../../kaihuang-demo/party05')
function current(){
  const html=fs.readFileSync(path.join(game,'index.html'))
  const version=fs.readFileSync(path.join(game,'ver.txt'),'utf8').trim()
  if(!/^[a-f0-9]{12}$/.test(version)||!html.subarray(0,2048).toString().includes('<meta name="kh-ver" content="'+version+'">'))
    throw Error('ver.txt 与正式入口版本不一致')
  return {version,sha:createHash('sha256').update(html).digest('hex')}
}
const jobs=[]
function add(test,args=['index.html'],xp='0'){
  const entry='tests/'+test
  if(!fs.existsSync(path.join(game,entry)))throw Error('缺少 '+entry)
  jobs.push({args:[entry,...args],XP:xp})
}
for(const t of fs.readdirSync(path.join(game,'tests')).filter(f=>f.endsWith('-test.cjs')).sort()){
  if(t==='youdu-role-test.cjs')add(t,[])
  else if(t==='crown-breach-test.cjs'){add(t);add(t,['index.html','--heroic','--real-kit'])}
  else if(t==='youdu-release-test.cjs')continue
  else add(t)
}
// 2026-12-31 旧主线支线换成据点任务，ridge-quests、zhuolu-journey 随之删除，由 posts-* 接替。
for(const f of ['world-journey','hollow-boundaries','south-surface-quality','zhuolu-ride','zhuolu-seams','zhuolu-terrain',
  'posts-budget','posts-ridge-ui','posts-ridge-trips','posts-beast'])add(f+'.cjs')
add('posts-south.cjs',['index.html','map'])
// 幽都狱两份整场模拟很慢，已改名为不带 -test，只在这份完整清单里跑。
add('youdu-led.cjs',['index.html','--heroic'])
add('youdu-learning.cjs',['index.html','--heroic'])
add('youdu-learning.cjs',['index.html','--heroic'],'5')
add('crown-breach-test.cjs',['index.html','--real-kit'])
for(const mode of ['resume','normal','heroic','wipe','heroic-wipe','route','heroic-route'])add('youdu-release-test.cjs',['index.html',mode])
// 权重取两轮 265 项实测的约数，仅供排程。长场次先分给负荷最低的机器，
// 同权按原序号、同负荷按片号。新增用例自动纳入，保持非分片运行次序及旧日志格式。
const parts=8
function weight({args,XP}){
  const test=path.basename(args[0],'.cjs').replace(/-test$/,'')
  if(test==='youdu-release')return {normal:162,heroic:232,wipe:113,'heroic-wipe':116,route:102,'heroic-route':99}[args[2]]||5
  if(test==='youdu-learning')return XP==='5'?368:333
  return ({
    'land-bosses':527,build:372,'court-separation':314,'youdu-led':314,'zhuolu-ride':104,
    landscape:97,'gear-parity':91,'core-states':87,'keystone-affix':86,cloud:84,
    'boss-ui':61,'crown-runs':56,'auto-proc':50,'spire-paths':49,
    'keystone-flow':47,'live-atlas':47,leveling:45,'dragon-tank-swap':35,'keystone-save':35,
    'south-surface-quality':35,'night-districts':34,'visual-score':31
  })[test]||5
}
function suite(shard=0){
  const rows=jobs.map((row,i)=>({key:String(i+1).padStart(3,'0'),...row}))
  if(!shard)return rows
  const loads=Array(parts).fill(0),selected=[]
  for(const row of rows.sort((a,b)=>weight(b)-weight(a))){
    const i=loads.indexOf(Math.min(...loads))
    loads[i]+=weight(row)
    if(i+1===shard)selected.push(row)
  }
  return selected
}
async function run(parallel,shard,out){
  const {sha,version}=current(),batch=suite(shard)
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'kaihuang-regression-'))
  console.log('05',version,shard?'分片 '+shard+'/'+parts:'·',batch.length,'项。临时日志',folder)
  let cursor=0,failures=0
  async function worker(){
    while(cursor<batch.length){
      const {key,...row}=batch[cursor++]
      const tmp=fs.mkdtempSync(path.join(folder,key+'-'))
      const fd=fs.openSync(path.join(folder,key+'.log'),'wx')
      const env={...process.env,TZ:'UTC',TEMP:tmp,TMP:tmp,TMPDIR:tmp,PREFIX:path.join(tmp,'job-'),UV_THREADPOOL_SIZE:'2',XP:row.XP}
      for(const k of ['SEED','KIT','BOSS','KH_QING_NO_SWAP','RIDGE_MATE','VERBOSE','QA_PARTS','QA_HTML','RAID','PLAN','GRADE','PACE','SINGLE','QA_PILOT'])delete env[k]
      const start=Date.now()
      const child=spawn(process.execPath,row.args,{cwd:game,env,windowsHide:true,stdio:['ignore',fd,fd]})
      let launchError=false
      child.once('error',()=>{launchError=true})
      const code=await new Promise(done=>child.once('close',done))
      fs.closeSync(fd)
      const pass=code===0&&!launchError
      if(!pass){
        failures++
        if(process.env.GITHUB_ACTIONS==='true'){
          // 仅保留断言或异常与堆栈，避免把游戏源码、图片或临时角色整段写到公共日志。
          const trace=fs.readFileSync(path.join(folder,key+'.log'),'utf8').split(/\r?\n/)
            .filter(line=>line.length<240 && /^(?:[A-Za-z]*Error\b|[A-Za-z]*Error:|\s+at |\s+code: )/.test(line))
          for(const line of trace.slice(0,10))console.error(key,line)
        }
      }
      fs.appendFileSync(path.join(folder,'results.jsonl'),JSON.stringify({version,sha,key,...row,code,pass,ms:Date.now()-start})+'\n')
      console.log(pass?'通过':'失败',key,row.args.join(' '),'XP',row.XP)
    }
  }
  await Promise.all(Array.from({length:parallel},worker))
  if(current().sha!==sha)throw Error('测试期间入口已改变，结果不能验收')
  if(out){
    fs.mkdirSync(out,{recursive:true})
    fs.copyFileSync(path.join(folder,'results.jsonl'),path.join(out,shard+'.jsonl'),fs.constants.COPYFILE_EXCL)
  }
  console.log('共',batch.length,'失败',failures)
  if(failures)process.exitCode=1
}
async function main(opts){
  const usage='可用 --list 或 --jobs=1 至 --jobs=8，可选 --shard=1/8 至 --shard=8/8，分片运行时可加 --out=目录'
  let parallel,shard,out,list=false
  for(const arg of opts){
    if(arg==='--list'&&!list)list=true
    else if(/^--jobs=[1-8]$/.test(arg)&&!parallel)parallel=Number(arg.slice(7))
    else if(/^--shard=[1-8]\/8$/.test(arg)&&!shard)shard=Number(arg[8])
    else if(arg.startsWith('--out=')&&arg.slice(6).trim()&&!out)out=arg.slice(6)
    else throw Error(usage)
  }
  if(list&&(parallel||out)||out&&!shard)throw Error(usage)
  if(list)return console.log(JSON.stringify(suite(shard).map(({args,XP})=>({args,XP}))))
  await run(parallel||1,shard,out)
}
module.exports={parts,suite,current}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
