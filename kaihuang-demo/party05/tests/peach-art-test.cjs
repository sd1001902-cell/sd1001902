'use strict'
// 使用正式索引的资源指纹在本地解码，不访问用户存档或网络。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {Image,createCanvas,Path2D}=require('@napi-rs/canvas')
const root=path.dirname(path.resolve(process.argv[2]||'index.html'))
const urls=new Set()
function Picture(){
  const img=new Image(),set=Object.getOwnPropertyDescriptor(Image.prototype,'src').set
  Object.defineProperty(img,'src',{set(url){
    const [f,v]=url.split('?v=')
    assert(/^art\/peach\/(peach-moon|cast|run)\.webp$/.test(f))
    const data=fs.readFileSync(path.join(root,f))
    assert.equal(v,createHash('sha256').update(data).digest('hex').slice(0,12))
    urls.add(f);set.call(this,data)
  }})
  return img
}
require('./world-sandbox.cjs')(async function({Picture,createCanvas,Path2D,urls,hash}){
  globalThis.Image=Picture;globalThis.Path2D=Path2D
  document.createElement=()=>createCanvas(1,1)
  assert.equal(urls.size,0)
  const c=createCanvas(450,450).getContext('2d')
  const paint=(o={})=>khPeach.draw(c,235,380,5,{t:.5,dir:1,...o})
  assert.equal(paint(),false)
  assert(await khPeach.load());assert(khPeach.ready());assert.equal(urls.size,3)
  const poses=new Set()
  for(const o of [{},...Array.from({length:8},(_,i)=>({mv:1,ph:(i+.5)*Math.PI/4})),
      ...[.11,.3,.46,.59,.7,.9].map(p=>({act:{k:'cast',p}}))]){
    c.clearRect(0,0,450,450);assert(paint(o))
    const data=c.getImageData(0,0,450,450).data
    let count=0
    for(let k=3;k<data.length;k+=4)if(data[k]>70)count++
    assert(count>2000);poses.add(hash(data))
  }
  assert.equal(poses.size,15)
  assert(!paint({riding:{}}));assert(!paint({qsw:true}))
  console.log('通过 · 桃夭图集按需加载、三张指纹、十五个姿态及骑乘游泳回退')
},{Picture,createCanvas,Path2D,urls,hash:d=>createHash('sha256').update(d).digest('hex')}).catch(e=>{console.error(e);process.exitCode=1})
