'use strict'
// 独立内存档和测试公钥，确认获赠资格、界面切换、写盘和重入。
const {readFileSync}=require('node:fs')
const {Script}=require('node:vm')
const check=require('node:assert/strict')
const {webcrypto}=require('node:crypto')
async function verify(){
  loadGame();SND_ON=false;toTitle=()=>{CH=G=null;uiShow('title')}
  const mage=newChar('seal','human','mage','测试甲')
  const other=newChar('seal','human','mage','测试乙')
  mage.sex=other.sex='female'
  check(addChar(mage));check(addChar(other));pickChar(0)
  check(saveGame());SCREEN='pop'
  const spec={name:'ECDSA',namedCurve:'P-256'}
  const keys=await crypto.subtle.generateKey(spec,false,['sign','verify'])
  KH_WARRIOR_VOUCHER.publicKey=await crypto.subtle.exportKey('jwk',keys.publicKey)
  async function ticket(id){
    const payload=khBytes('kh05/peach-moon/v1/'+id)
    const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},keys.privateKey,payload)
    return 'TY1-'+kh64(new Uint8Array(sig))
  }
  const code=await ticket(mage.id)
  const claim=(s=code,open=()=>true)=>khRedeemGift(s,open)
  async function reject(s,open){
    const old=JSON.stringify(SAVE), disk=khReadDisk()
    check((await claim(s,open)).error)
    check.equal(JSON.stringify(SAVE),old);check.equal(khReadDisk(),disk)
  }
  check(!khDressOwned(4))
  await reject(code.slice(0,-1))
  await reject(await ticket(other.id))
  await reject(code,()=>false)
  let open=true;const delayed=reject(code,()=>open);open=false;await delayed
  mage.sex='male';await reject();mage.sex='female'
  const save=saveGame;saveGame=()=>false;await reject();saveGame=save
  check(!khDressOwned(4))
  const a=await Promise.all([claim(),claim()])
  check.equal(a.filter(x=>x.message).length,1);check.equal(a.filter(x=>x.error).length,1)
  check(khDressOwned(4));check.equal(khDressId(mage),0)
  check(!khReadDisk().includes(code))
  await reject()
  // 普通礼码：男法师、别的职业、错码、写盘失败都不动存档；领到后同档只此一次。
  delete SAVE.khDresses;check(saveGame());check(!khDressOwned(4))
  const plain='ZY'+'AB23CD45EF67GH89';KH_PEACH_GIFT.digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(plain))))
  await reject(plain.slice(0,-1)+'Z');await reject(plain.slice(0,-1));await reject(plain,()=>false)
  mage.sex='male';check.match((await claim(plain)).error,/女法师/);mage.sex='female'
  mage.cls='warrior';check.match((await claim(plain)).error,/女法师/);mage.cls='mage'
  saveGame=()=>false;await reject(plain);saveGame=save
  const b=await Promise.all([claim('zy-ab23 cd45-ef67gh89'),claim(plain)])
  check.equal(b.filter(x=>x.message).length,1);check(khDressOwned(4));check(!khReadDisk().includes(plain))
  await reject(plain)
  check(khDressWear(other,4));check.equal(khDressId(other),4);check.equal(khDressId(mage),0)
  check(khDressWear(other,0));check.equal(khDressId(other),0)
}
const file=process.argv[2]||'index.html'
const src=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]
const disk=new Map(),ctx={check,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
 window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
 document:{head:{insertAdjacentHTML(){}},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null},
 localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}}
new Script(src.replace('/* party05-end */',()=> 'globalThis.done=('+verify.toString()+')();'),{filename:'peach-voucher'}).runInNewContext(ctx,{timeout:20000})
ctx.done.then(()=>console.log('通过 · 桃夭定向领取、错角色、关窗、保存失败、重复兑换、普通礼码和同档穿戴')).catch(e=>{console.error(e);process.exitCode=1})
