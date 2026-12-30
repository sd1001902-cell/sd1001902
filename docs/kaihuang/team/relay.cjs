'use strict'
// 同一台电脑的备用信箱。只在已绑定的共享登记处使用，目录在所有工作树之外。
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const check=(ok,why)=>{if(!ok)throw Error(why)}
const iso=()=>new Date().toISOString()
const goodKey=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{1,23}$/.test(s)
const goodID=s=>typeof s==='string'&&/^[a-z][a-z0-9-]{3,57}$/.test(s)
function home(){
 const dir=cp.execFileSync('git',['config','--local','--get','kaihuang.controlRoot'],{encoding:'utf8',windowsHide:true}).trim()
 check(path.isAbsolute(dir),'请在已绑定的项目工作树中使用')
 const root=fs.realpathSync(dir)
 check(fs.existsSync(path.join(root,'docs/kaihuang/team/tasks.json')),'缺少共享登记')
 return path.join(path.dirname(root),'kh-channel')
}
function put(file,data){
 const tmp=file+'.'+process.pid+'.'+require('node:crypto').randomUUID()+'.tmp'
 fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600})
 try{fs.linkSync(tmp,file);return true}
 catch(e){if(e.code==='EEXIST')return false;throw e}
 finally{fs.unlinkSync(tmp)}
}
function queue(thread,text){
 const result=cp.spawnSync('codex',['queue','--thread',thread,'--message',text,'--resume'],{
   encoding:'utf8',timeout:20000,windowsHide:true,stdio:['ignore','pipe','pipe'],shell:false
 })
 const match=(result.stdout||'').match(/Queued message ([\da-f-]+) for thread ([\da-f-]+)/i)
 return {queued:result.status===0&&!!match&&match[2]===thread,
   unconfirmed:!['ENOENT','EACCES','EPERM'].includes(result.error?.code),
   resumeWarning:/could not resume/i.test(result.stderr||''),queueId:match?.[1]||null}
}
function mailbox(base,dispatch=queue){
 const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
 const routes=read(path.join(base,'routes.json'))
 const address=key=>{
   check(goodKey(key)&&Object.hasOwn(routes,key)&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(routes[key]),'对话没有登记')
   return routes[key]
 }
 check(new Set(Object.values(routes)).size===Object.keys(routes).length,'重复的对话地址')
 const room=path.join(base,'tickets')
 const file=(id,suffix='')=>{check(goodID(id),'编号用 4 至 58 位小写字母、数字和短横线');return path.join(room,id+suffix+'.json')}
 const load=id=>{let t=read(file(id));check(t.id===id,'消息编号不一致');return t}
 // 只允许明确未启动的队列调用开启下一次。进程中断、超时或回执格式变化都保留原件，不猜测结果。
 const attempt=id=>{let n=0;while(fs.existsSync(file(id,'.miss'+n)))n++;return n}
 const status=id=>{
   const t=load(id),ack=file(id,'.ack'),sent=file(id,'.queue')
   const receipt=fs.existsSync(ack)?read(ack):null,delivery=fs.existsSync(sent)?read(sent):null
   const n=attempt(id),uncertain=fs.existsSync(file(id,'.try'+n))
   const state=receipt?'已签收':t.localOnly?'本机留档，待查收':delivery?.queued?'已入队，待签收':t.quiet?'信箱待签收':uncertain?'已保存，入队结果待核':'已保存，尚未入队'
   return {...t,state,delivery,receipt,overdue:!receipt&&Date.now()-Date.parse(t.at)>600000}
 }
 function notify(t,n=0){
   check(t.from==='hub'&&t.to!=='hub'&&!t.localOnly&&!t.quiet,'仅总控明确要求唤起专项时可入队')
   const id=t.id
   if(!put(file(id,'.try'+n),{at:iso()}))return status(id)
   const current=status(id)
   if(current.receipt||current.delivery)return current
   const text='【开荒内部协作】请用共享登记处 relay.cjs 查收 '+t.id+' 并在核对后签收。已签收请略过。仅限项目既有授权。'
   const result=dispatch(address(t.to),text)
   if(result.queued)put(file(t.id,'.queue'),{at:iso(),...result})
   else if(!result.unconfirmed)put(file(t.id,'.miss'+n),{at:iso()})
   return status(t.id)
 }
 function write(from,to,id,body,localOnly,quiet=true){
   address(from);address(to)
   check((from==='hub')!==(to==='hub'),'只允许总控与专项组双向联络')
   check(typeof body==='string'&&body.trim()&&body.length<=480&&!/[\x00-\x1f]|[a-z]:[\\/]|\\\\|\/Users\/|\/home\/|https?:|(?:token|secret|password)\s*[=:]/i.test(body),'请用单行短报，不含私有路径、网址、存档或凭据')
   const t={id,from,to,body,at:iso(),localOnly,quiet}
   if(put(file(id),t))return localOnly||quiet?status(id):notify(t)
   const prev=status(id)
   check(prev.from===from&&prev.to===to&&prev.body===body&&!!prev.localOnly===localOnly,'编号已用于其他内容，请换编号')
   return prev
 }
 // 本地登记模式绝不调用消息工具，亦不可通过 retry 转发。
 function record(from,to,id,body){return write(from,to,id,body,true)}
 function post(from,to,id,body){return write(from,to,id,body,false)}
 // 普通发信和回传都静默。仅总控对专项的显式唤起会使用对话队列。
 function wake(from,to,id,body){
   check(from==='hub'&&to!=='hub','只允许总控唤起专项')
   return write(from,to,id,body,false,false)
 }
 function ack(who,id){
   const t=load(id);address(who);check(t.to===who,'收件组不匹配')
   put(file(id,'.ack'),{by:who,at:iso()});return status(id)
 }
 function retry(id){
   const t=status(id)
   check(!t.localOnly&&!t.quiet&&t.from==='hub'&&t.to!=='hub','本地登记、静默消息与回传均不发队列通知')
   check(!t.receipt&&!t.delivery,'已入队或已签收，请勿重复发送')
   const n=attempt(id)
   check(!fs.existsSync(file(id,'.try'+n)),'入队结果尚未确认。请先核实接收方，不自动重发')
   return notify(t,n)
 }
 function list(key){
   if(key)address(key)
   return fs.readdirSync(room).filter(s=>s.endsWith('.json')&&goodID(s.slice(0,-5)))
     .map(s=>status(s.slice(0,-5))).filter(t=>(!key||key===t.to)&&!t.receipt).map(({id,from,to,state,at,overdue})=>({id,from,to,state,at,overdue}))
 }
 return {post,record,wake,ack,read:status,retry,list}
}
module.exports={mailbox,home}
if(require.main===module)try{
 const [op,...a]=process.argv.slice(2),api=mailbox(home())
 check(Object.hasOwn(api,op)&&(op==='list'?a.length<=1:api[op].length===a.length),'用法见 CHANNEL.md')
 console.log(JSON.stringify(api[op](...a),null,2))
}catch(e){console.error('信箱未完成操作。',e.message);process.exitCode=1}
