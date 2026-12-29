'use strict'
// 在仓库任意目录运行。--list 只列用例。默认串行，可用 --jobs=2 控制并发。
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {spawn}=require('node:child_process'),{createHash}=require('node:crypto')
const game=path.resolve(__dirname,'../../../kaihuang-demo/party05')
const hash=()=>createHash('sha256').update(fs.readFileSync(path.join(game,'index.html'))).digest('hex')
const jobs=[]
function add(test,args=['index.html'],xp='0'){
  const entry='tests/'+test
  if(!fs.existsSync(path.join(game,entry)))throw Error('缺少 '+entry)
  jobs.push({args:[entry,...args],XP:xp})
}
for(const t of fs.readdirSync(path.join(game,'tests')).filter(f=>f.endsWith('-test.cjs')).sort()){
  if(t==='youdu-role-test.cjs')add(t,[])
  else if(t==='youdu-led-test.cjs'||t==='youdu-learning-test.cjs')add(t,['index.html','--heroic'])
  else if(t==='crown-breach-test.cjs'){add(t);add(t,['index.html','--heroic','--real-kit'])}
  else if(t==='youdu-release-test.cjs')continue
  else add(t)
}
for(const f of ['world-journey','ridge-quests','hollow-boundaries','south-surface-quality','zhuolu-journey','zhuolu-ride','zhuolu-seams','zhuolu-terrain'])add(f+'.cjs')
add('ridge-quests.cjs',['index.html','--alt'])
add('youdu-learning-test.cjs',['index.html','--heroic'],'5')
add('crown-breach-test.cjs',['index.html','--real-kit'])
for(const mode of ['resume','normal','heroic','wipe','heroic-wipe','route','heroic-route'])add('youdu-release-test.cjs',['index.html',mode])
async function run(parallel){
  const sha=hash(),version=fs.readFileSync(path.join(game,'ver.txt'),'utf8').trim()
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'kaihuang-regression-'))
  console.log('05',version,'·',jobs.length,'项。临时日志',folder)
  let cursor=0,failures=0
  async function worker(){
    while(cursor<jobs.length){
      const index=cursor++,row=jobs[index],key=String(index+1).padStart(3,'0')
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
      if(!pass)failures++
      fs.appendFileSync(path.join(folder,'results.jsonl'),JSON.stringify({version,sha,key,...row,code,pass,ms:Date.now()-start})+'\n')
      console.log(pass?'通过':'失败',key,row.args.join(' '),'XP',row.XP)
    }
  }
  await Promise.all(Array.from({length:parallel},worker))
  if(hash()!==sha)throw Error('测试期间入口已改变，结果不能验收')
  console.log('共',jobs.length,'失败',failures)
  if(failures)process.exitCode=1
}
const opts=process.argv.slice(2)
if(opts.length===1&&opts[0]==='--list')console.log(JSON.stringify(jobs))
else if(!opts.length||opts.length===1&&/^--jobs=[1-8]$/.test(opts[0]))run(Number(opts[0]?.slice(7)||1)).catch(e=>{console.error(e.message);process.exitCode=1})
else throw Error('可用参数 --list 或 --jobs=1 至 --jobs=8')
