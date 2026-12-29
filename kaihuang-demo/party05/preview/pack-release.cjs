'use strict'
// 在 05 目录先按各试玩 README 烘图和构建。只复制本轮发行的六份独立成品。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const targets={youdu:'youdu',xiong:'xiong',tiangui:'tiangui-full',starfall:'starfall-full',palace:'palace','liubo-full':'liubo'}
const root=path.join(__dirname,'play')
const ver=fs.readFileSync(path.join(__dirname,'../ver.txt'),'utf8').trim()
const check=process.argv.includes('--check')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
function inspect(name){
  const f=path.join(__dirname,name,'dist',targets[name]+'.html')
  const dest=path.join(root,name+'.html')
  const data=fs.readFileSync(check?dest:f)
  const text=data.toString('utf8')
  assert(text.slice(0,4500).includes('name="kh-ver" content="'+ver+'"'),name+' 入口版本不一致')
  assert(text.includes('Content-Security-Policy')&&text.includes("connect-src 'none'"),name+' 缺失网络隔离')
  assert(/const localStorage=\w+Storage\(\),sessionStorage=/.test(text),name+' 缺失临时存储')
  assert(!/C:[\\/]Users[\\/]|chatgpt\.com\/c\/|\.codex[\\/]/i.test(text),name+' 出现本地路径')
  if(check&&fs.existsSync(f))assert.equal(hash(fs.readFileSync(f)),hash(data),name+' 与 dist 不一致')
  const info={name,bytes:data.length,sha256:hash(data)}
  console.log(name,ver,info.bytes,info.sha256.slice(0,12))
  return info
}
const files=Object.keys(targets).map(inspect)
const manifest=JSON.stringify({version:ver,files},null,2)+'\n',index=path.join(root,'manifest.json')
if(check)assert.equal(fs.readFileSync(index,'utf8').replace(/\r\n/g,'\n'),manifest)
else{
  fs.mkdirSync(root,{recursive:true})
  for(const [m,file] of Object.entries(targets))fs.copyFileSync(path.join(__dirname,m,'dist',file+'.html'),path.join(root,m+'.html'))
  fs.writeFileSync(index,manifest)
}
