'use strict'
// node docs/kaihuang/team/verify-shards.cjs <目录>
// 以当前工作副本的正式入口和完整清单为准，不从上传结果推断版本或应跑的用例。
const fs=require('node:fs'),path=require('node:path')
const {isDeepStrictEqual}=require('node:util')
const {parts,suite,current}=require('./regression.cjs')

function verify(dir){
  const {version,sha}=current(),expected=new Map(suite().map(row=>[row.key,row]))
  const total=expected.size,names=Array.from({length:parts},(_,i)=>(i+1)+'.jsonl')
  const files=fs.readdirSync(dir).filter(f=>f.endsWith('.jsonl')).sort()
  if(!isDeepStrictEqual(files,names))throw Error('需要完整的 1.jsonl 至 '+parts+'.jsonl，共收到 '+files.join('、'))
  for(const [i,name] of names.entries()){
    const keys=new Set(suite(i+1).map(row=>row.key))
    const lines=fs.readFileSync(path.join(dir,name),'utf8').trimEnd().split(/\r?\n/)
    for(const [j,line] of lines.entries()){
      const where=name+' 第 '+(j+1)+' 行'
      let row
      try{row=JSON.parse(line)}catch{throw Error(where+' 不是有效 JSON')}
      const ref=expected.get(row?.key)
      if(!ref)throw Error(where+' 用例编号重复或不在清单内')
      if(!keys.delete(ref.key))throw Error(where+' 用例 '+ref.key+' 不属于此分片')
      if(row.version!==version||row.sha!==sha)throw Error(where+' 版本或入口 SHA-256 不符')
      if(row.XP!==ref.XP||!isDeepStrictEqual(row.args,ref.args))throw Error(where+' 参数或 XP 不符')
      if(row.code!==0||row.pass!==true)throw Error(where+' 用例 '+ref.key+' 未通过')
      if(!Number.isSafeInteger(row.ms)||row.ms<0)throw Error(where+' 耗时无效')
      expected.delete(ref.key)
    }
    if(keys.size)throw Error(name+' 缺少用例 '+[...keys].join('、'))
    console.log('分片',i+1+'/'+parts,'通过',lines.length,'项')
  }
  if(expected.size)throw Error('未覆盖用例 '+[...expected.keys()].join('、'))
  if(current().sha!==sha)throw Error('核验期间正式入口已变化')
  console.log('05',version,'SHA-256',sha,'· 全部通过',total+'/'+total)
}
try{
  if(process.argv.length!==3)throw Error('用法 node docs/kaihuang/team/verify-shards.cjs <目录>')
  verify(process.argv[2])
}catch(e){console.error(e.message);process.exitCode=1}
