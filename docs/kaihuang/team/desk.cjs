'use strict'
// 单机共享登记。只读 Git，唯一写入对象是本目录 tasks.json 及其临时文件。
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const home = path.resolve(__dirname, '../../..')
const file = path.join(__dirname, 'tasks.json')
const lock = file + '.lock'
const requireThat = (value, msg) => { if (!value) throw new Error(msg) }
function git(...args) {
  try {
    return execFileSync('git',['--no-optional-locks', ...args], {
      encoding:'utf8', stdio:['ignore','pipe','pipe'], windowsHide:true,
      env:{...process.env, GIT_NO_LAZY_FETCH:'1', GIT_TERMINAL_PROMPT:'0'}
    }).trim()
  } catch {throw new Error('无法核实当前工作树或版本，请在对应仓库中执行。')}
}
function safe(s, n=220) {
  requireThat(typeof s==='string' && s.length<=n && s.trim() &&
    !/[\x00-\x1f]|[a-z]:[\\/]|\\\\|[\\/]Users[\\/]|\/home\/|https?:|@.*\.|token[=:]|secret[=:]/i.test(s),
    '请填写简短的公开说明，不要录入路径、链接、账户或凭据。')
  return s.trim()
}
function scopes(s) {
  const values=[...new Set((s||'').split(',').map(x=>x.trim().replace(/\/+$/,'')))]
  for(const x of values) {
    requireThat(/^(?:@[a-z0-9-]+|(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+)$/.test(x)
      && !x.split('/').some(v=>v.startsWith('.')||v.endsWith('.'))
      && !/^(?:kaihuang-demo|party05|index\.html|ver\.txt|sw\.js|maps|apple-touch-icon\.png)(?:\/|$)/i.test(x),
      '范围请写 05 相对源路径或 @模块，用英文逗号分开。不要登记生成物、通配符或上级目录。')
  }
  return values
}
function overlap(a,b) {
  a=a.toLowerCase(); b=b.toLowerCase()
  return a===b || a.startsWith(b+'/') || b.startsWith(a+'/')
}
const open = r => !['已合入','已撤回'].includes(r.status)
function conflicts(tasks,scope,skip) {
  return tasks.filter(t=>open(t)&&t!==skip&&scope.some(a=>t.scope.some(b=>overlap(a,b))))
}
function listing(db) {
  // 信箱只存放在绑定的本机登记处旁边，不从其他项目收信。
  if(fs.existsSync(path.join(__dirname,'relay.cjs'))&&fs.existsSync(path.resolve(home,'../kh-channel/routes.json'))){
    try{
      const relay=require('./relay.cjs'),box=relay.mailbox(relay.home()),pending=box.list()
      console.log('项目通信 · 直联中断时使用共享登记处 relay.cjs，见 CHANNEL.md。待签收',pending.length)
      for(const mail of pending)console.log('  ',mail.to,'待收',mail.id,'来自',mail.from,mail.state,mail.overdue?'超过十分钟，请核对':'')
    }catch{console.warn('备用信箱未能读取，请核对共享登记绑定和 CHANNEL.md。')}
  }
  console.log('登记基线',db.snapshot,'· 主线进度请另核 Git。待整合仍保留范围。')
  for(const t of db.tasks) console.log(t.id, t.owner, t.status, t.ref, t.title, '\n ', t.branch, t.scope.join(','), '\n ', t.tests||'', t.note)
  let n=0
  for(const [i,t] of db.tasks.entries()) if(open(t)){
    for(const other of conflicts(db.tasks.slice(i+1),t.scope)){
      const common=t.scope.flatMap(a=>other.scope.filter(b=>overlap(a,b)).map(b=>a.length>b.length?a:b))
      console.log('协调',t.id,'↔',other.id,common.join(','))
      n++
    }
  }
  console.log('需协调的任务对',n)
}
function mutate(db,cmd,args) {
  const [id,owner,v,w,x]=args
  requireThat(/^[a-z][a-z0-9-]{1,39}$/.test(id||''),'任务号用 2–40 个小写字母、数字或短横线。')
  safe(owner,30)
  const t=db.tasks.find(o=>o.id===id)
  const branch=git('branch','--show-current')
  const head=cmd==='close'?'':git('rev-parse','HEAD')
  if(cmd==='claim'||cmd==='extend'){
    const scope=scopes(v)
    if(cmd==='claim'){
      requireThat(!t,'任务号已登记，请接续原任务或使用新号。')
      safe(w,80)
      requireThat(branch.startsWith('codex/')&&branch.length>6,'请先准备独立 codex/ 分支。')
      safe(branch,100)
      requireThat(git('ls-tree','--name-only','HEAD','--','kaihuang-demo/party05')==='kaihuang-demo/party05','仓库不含开荒 05。')
      requireThat(!db.tasks.some(o=>open(o)&&o.branch===branch),'该分支已有任务，请用原任务号扩展范围。')
    } else requireThat(t&&t.owner===owner&&t.branch===branch&&t.status==='开发中','扩展需当前开发任务的负责人和分支。')
    const extra=scope.filter(s=>!t?.scope.includes(s))
    const others=conflicts(db.tasks,extra,t)
    requireThat(!others.length,'范围已登记，请先协调 '+others.map(o=>o.id+'（'+o.owner+'）').join('、'))
    if(t)t.scope.push(...extra)
    else db.tasks.push({id,owner,status:'开发中',title:w,branch,base:head,ref:head,scope,note:'等待交接'})
  } else if(cmd==='handoff'){
    requireThat(t&&open(t)&&t.owner===owner&&t.status!=='待整合','需当前任务负责人提交，已交接的版本不得覆盖。')
    requireThat(t.branch===branch,'请核对交接分支。历史独立副本先由总控绑定候选分支。')
    requireThat(/^[0-9a-f]{8,40}$/.test(v||'')&&head.startsWith(v),'交接版本须与当前 HEAD 一致。')
    const base=t.base||t.ref
    requireThat(git('rev-parse',base+'^{commit}')!==head,'尚无新提交。')
    git('merge-base','--is-ancestor',base,head)
    requireThat(!git('status','--porcelain=v1','-uall','--',':(top)kaihuang-demo/party05',':(top)kaihuang',':(top)docs/kaihuang',':(top)AGENTS.md',':(top)CLAUDE.md'),'工作树尚有未提交的开荒改动。')
    const changed=git('diff','--no-renames','--name-only',base,head,'--',':(top)kaihuang-demo/party05').split('\n')
    for(const full of changed){
      const name=full.replace(/^kaihuang-demo\/party05\//,'')
      if(!name||/^(?:index\.html|sw\.js|ver\.txt|maps\/|apple-touch-icon\.png)/.test(name))continue
      requireThat(t.scope.some(p=>name===p||name.startsWith(p+'/')),'发现未登记的 05 改动，请先核对并扩展范围。')
    }
    Object.assign(t,{base,ref:head,tests:safe(w),note:safe(x),status:'待整合'})
  } else {
    requireThat(t&&open(t)&&fs.realpathSync(process.cwd())===fs.realpathSync(home)&&owner==='总控','只在总控根目录核销在办任务。')
    requireThat(['已合入','已撤回'].includes(v),'核销只接受已合入或已撤回。')
    if(v==='已合入'){
      requireThat(t.status==='待整合'&&/^[0-9a-f]{8,40}$/.test(w||''),'需已交接及主线合入版本。')
      const sha=git('rev-parse',w+'^{commit}')
      git('merge-base','--is-ancestor',sha,'refs/remotes/origin/main')
      git('merge-base','--is-ancestor',t.ref,sha)
      t.merged=sha
    }
    t.status=v
    t.resolution=safe(v==='已撤回'?w:x)
  }
  ;(t||db.tasks.at(-1)).updated=new Date().toISOString()
}
function main([cmd='list',...args]){
  const read=()=>JSON.parse(fs.readFileSync(file,'utf8'))
  if(cmd==='list')return listing(read())
  requireThat(['claim','extend','handoff','close'].includes(cmd),'用法见 README.md。支持 list、claim、extend、handoff、close。')
  const registered=git('config','--local','--get','kaihuang.controlRoot')
  requireThat(fs.realpathSync(registered)===fs.realpathSync(home),'当前仓库未绑定到这份总控登记。')
  const tmp=file+'.'+process.pid+'.tmp'
  let fd
  try{fd=fs.openSync(lock,'wx')}catch{throw new Error('看板正在登记或目录不可写，请稍后重试。')}
  try{
    const db=read()
    mutate(db,cmd,args)
    fs.writeFileSync(tmp,JSON.stringify(db,null,2)+'\n',{flag:'wx'})
    fs.renameSync(tmp,file)
    console.log('已登记',args[0],db.tasks.find(t=>t.id===args[0]).status)
  }finally{
    fs.closeSync(fd)
    if(fs.existsSync(tmp))fs.unlinkSync(tmp)
    fs.unlinkSync(lock)
  }
}
try{main(process.argv.slice(2))}catch(e){console.error(e.code?'登记文件或绑定不可用，请联系总控核对。':e.message);process.exitCode=1}
