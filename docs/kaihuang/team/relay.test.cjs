'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),crypto=require('node:crypto')
const {mailbox}=require('./relay.cjs')
function sandbox(t){
 const base=fs.mkdtempSync(path.join(os.tmpdir(),'kh-relay-联测 '))
 t.after(()=>fs.rmSync(base,{recursive:true,force:true}))
 const routes={hub:crypto.randomUUID(),art:crypto.randomUUID(),sea:crypto.randomUUID()}
 fs.mkdirSync(path.join(base,'tickets'));fs.writeFileSync(path.join(base,'routes.json'),JSON.stringify(routes))
 const calls=[]
 const box=mailbox(base,(target,text)=>{calls.push({target,text});return {queued:true,queueId:crypto.randomUUID(),resumeWarning:true}})
 return {base,box,calls,routes}
}
test('出站和回传分开，排队成功不能当签收',t=>{
 const {box,calls,routes}=sandbox(t)
 const sent=box.wake('hub','art','job-01','边界复验')
 assert.equal(sent.receipt,null);assert(sent.delivery.queued)
 assert.equal(calls[0].target,routes.art);assert(!calls[0].text.includes('边界复验'))
 assert.equal(box.list('art').length,1);assert.equal(box.list('hub').length,0)
 assert.throws(()=>box.ack('sea','job-01'))
 const receipt=box.ack('art','job-01')
 assert.equal(receipt.receipt.by,'art');assert.equal(box.list().length,0);assert.equal(calls.length,1)
 box.post('art','hub','job-02','已复核')
 assert.equal(calls.length,1);assert.equal(box.list('hub')[0].id,'job-02')
 assert.equal(box.ack('hub','job-02').receipt.by,'hub');assert.equal(calls.length,1)
})
test('重启后相同编号不重复投递、覆盖和回执',t=>{
 const {box,calls,base}=sandbox(t)
 box.post('art','hub','job-11','测试完成')
 const second=mailbox(base,()=>{throw Error('意外投递')})
 assert.equal(second.post('art','hub','job-11','测试完成').receipt,null)
 assert.throws(()=>second.post('art','hub','job-11','不同内容'))
 assert.throws(()=>second.retry('job-11'))
 const ack=box.ack('hub','job-11')
 assert.deepEqual(second.ack('hub','job-11'),ack);assert.equal(calls.length,0)
})
test('无法入队时先保留原信，显式重试或离线读取',t=>{
 const {base,box,calls}=sandbox(t)
 const broken=mailbox(base,()=>({queued:false}))
 assert.equal(broken.wake('hub','art','job-21','原文').delivery,null)
 assert.equal(box.read('job-21').body,'原文')
 assert.equal(box.retry('job-21').delivery.queued,true)
 broken.wake('hub','art','job-22','离线交接')
 assert.equal(box.list('art').length,2)
 box.ack('art','job-22')
 assert.throws(()=>box.retry('job-22'));assert.equal(calls.length,1)
})
test('拒绝未登记对话、组间转投、越界编号和敏感字段',t=>{
 const {box,calls}=sandbox(t)
 for(const row of [['art','sea','job-01','错误'],['hub','other','job-03','错误'],['hub','hub','job-04','重复'],
 ['art','hub','../x','越界'],['sea','hub','job-06','多行\n说明'],['sea','hub','job-07','token=example']]){
   assert.throws(()=>box.post(...row))
 }
 assert.equal(calls.length,0);assert.equal(box.list().length,0)
})
test('队列超时或回执格式未知不自动重复，仍可离线签收',t=>{
 const {base,box,calls}=sandbox(t)
 let attempts=0
 const slow=mailbox(base,()=>{
   attempts++
   assert.throws(()=>box.retry('job-31'))
   return {queued:false,unconfirmed:true}
 })
 const r=slow.wake('hub','sea','job-31','跨组请求')
 assert.equal(r.state,'已保存，入队结果待核')
 assert.throws(()=>box.retry('job-31'));assert.equal(attempts,1)
 assert.equal(box.ack('sea','job-31').receipt.by,'sea')
 assert.equal(calls.length,0)
})
test('积压超过十分钟提示核对，不自动投递',t=>{
 const {box,base,calls}=sandbox(t)
 const f=path.join(base,'tickets','job-41.json')
 fs.writeFileSync(f,JSON.stringify({id:'job-41',from:'hub',to:'sea',body:'待收',at:new Date(Date.now()-610000).toISOString()}))
 assert(box.list('sea')[0].overdue)
 assert.equal(box.ack('sea','job-41').overdue,false)
 assert.equal(calls.length,0)
})
test('仅本机留档不会启动队列，不能重试转发，签收可回查',t=>{
 const {box,calls}=sandbox(t)
 const r=box.record('sea','hub','local-01','本机测试证据')
 assert(r.localOnly);assert.equal(r.delivery,null)
 assert.throws(()=>box.retry('local-01'))
 assert.throws(()=>box.post('sea','hub','local-01','本机测试证据'))
 assert.equal(box.list('hub')[0].from,'sea')
 box.ack('hub','local-01')
 assert.equal(box.read('local-01').receipt.by,'hub')
 assert.equal(calls.length,0)
})
test('常规双向收发与确认不触发任何对话，重试也不唤起',t=>{
 const {box,calls,base}=sandbox(t)
 for(const [from,to,id] of [['hub','art','mail-01'],['art','hub','mail-02']]){
   const m=box.post(from,to,id,'静默交接')
   assert.equal(m.state,'信箱待签收');assert.equal(m.delivery,null)
   assert.throws(()=>box.retry(id))
   assert.equal(box.list(to)[0].id,id)
   assert.equal(box.read(id).body,'静默交接')
   assert.equal(box.ack(to,id).receipt.by,to)
 }
 assert.throws(()=>box.wake('art','hub','badwake','不许入队'))
 fs.writeFileSync(path.join(base,'tickets','oldhub.json'),JSON.stringify({from:'art',to:'hub',id:'oldhub',at:new Date().toISOString()}))
 assert.throws(()=>box.retry('oldhub'))
 assert.equal(calls.length,0)
})
