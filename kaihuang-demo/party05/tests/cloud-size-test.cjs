'use strict';
// 居民账本进存档以后，云端包超过 60 万字就再也传不上去（用户 2027-01-01 21:35 截图）。
// 核对新包够小、读回逐字相同、旧云档照样能读、没有压缩能力的浏览器仍走原来的写法。
// 用法：node tests/cloud-size-test.cjs index.html [旧版 index.html，用来核对旧页面读到新云档时的提示]
const path=require('node:path'),sandbox=require('./world-sandbox.cjs');
const host={TextEncoder,TextDecoder,CompressionStream,DecompressionStream,Blob,Response,crypto:globalThis.crypto||require('node:crypto').webcrypto,
  Uint8Array,atob,btoa};
async function make(a){
  Object.assign(globalThis,a.host);
  let now=new Date(2027,0,1,21,35).getTime();
  Date.now=()=>now;Math.random=MRND=mkRng(60101);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  for(const [c,n] of [['warlock','甲甲'],['mage','乙乙'],['priest','丙丙'],['hunter','丁丁']]){
    const ch=Object.assign(newChar('seal','human',c,n),{lv:40,gold:20000});
    eachSkillBar(ch,lvLearn);assert(addChar(ch));
  }
  const m=khEco.get('market');
  for(let d=0;d<4;d++){
    pickChar(d);enterCity();for(let i=0;i<50;i++)await Promise.resolve();
    assert(await m.prepare());now+=86400000
  }
  assert(saveGame());
  const keys=await kcKeys('ABCDEFGHJKLMNPQR'),op='ABCDEFGHJKLMNPQ2',parents=Array.from({length:400},(_,i)=>90000-i*7);
  const before=async s=>KC_TAG+await khSealSave(JSON.stringify({op,parents,pack:await khPackSave(s)}),keys);
  const read=(data,v=op,ver='')=>{kcRpc=async()=>data;return kcRead(keys,{id:90001,op:v,parents,ver})};
  const seal=async s=>KC_TAG+await kcSeal(s,op,parents,keys);
  const json=s=>JSON.stringify(s);

  // 账本、角色、世界逐字相同，连字段次序也一样。
  const plain=JSON.parse(khPackText(SAVE)),want=json(khCheckImport(JSON.parse(json(plain)),true));
  const thin=khShrink(json(plain));
  assert(!thin.startsWith('-'));assert.equal(khExpand(thin),json(plain));
  assert(thin.includes('\u0003'),'重复的实物编号应只记一次');
  const old=await before(SAVE),now1=await seal(SAVE);
  assert(now1.startsWith('JY2.KH05.'));
  assert(now1.length<old.length*.62,'新包没有明显变小 '+now1.length+'/'+old.length);
  assert.equal(json(await read(now1)),want);
  // 旧云档照读。
  assert.equal(json(await read(old)),want);
  // 改一个字、换一份编号都要拒绝。
  await assert.rejects(read(now1.slice(0,-6)+'AAAAAA'));
  await assert.rejects(read(now1,'ABCDEFGHJKLMNPQ3'));

  // 难折叠的杂字段，空数组、缺字段、次序不同、中文和嵌套。
  const odd={list:Array.from({length:12},(_,i)=>i%3?{b:i,a:['甲',null]}:{a:{x:i},c:'',10:1}),e:[],n:null,z:[[{}],[1]],
    deep:Array.from({length:9},(_,i)=>({r:Array.from({length:9},(_,k)=>({k,v:i*k}))}))};
  assert.equal(json(khUnfold(JSON.parse(json(khFold(odd))))),json(odd));
  // 存档里真出现折叠标记时不折叠，照样读得回。
  const clash={...plain,zz:{[KH_FOLD]:0}};
  assert.equal(khExpand(khShrink(json(clash))),json(clash));
  // 核对不过时按原文放。
  {const real=khExpand;let n=0;khExpand=s=>n++?real(s):'';
    try{const safe=await seal(SAVE);assert.equal(n,1);assert.equal(json(await read(safe)),want)}finally{khExpand=real}}
  const fake={a:'\u0002',b:'\u00030\u0003',c:'g-00000000-0000-0000-0000-000000000000',d:'g-00000000-0000-0000-0000-000000000000x',e:'甲\n乙'};
  assert.equal(khExpand(khShrink(json(fake))),json(fake));

  // 比用户那份更大的存档：旧写法超限，新写法能传。填充用随机字，是最难压的情况。
  const big=JSON.parse(json(plain)),rnd=mkRng(9),A=KC_ALPH;
  for(let n=0;(await before(big)).length<=640000&&n<40;n++){
    let s='';for(let k=0;k<300;k++){s='';for(let i=0;i<60;i++)s+=A[Math.floor(rnd()*32)];(big.zzPad??=[]).push(s)}
  }
  const wasBig=(await before(big)).length,isBig=(await seal(big)).length;
  assert(wasBig>600000);assert(isBig<600000,'仍然超限 '+isBig);
  // 压完还放不下一份时自动拆开。假服务器按正式规则：一份最多 60 万字，每个码每台留 3 份、合计 8 份。
  const pad=n=>Array.from({length:n},()=>{let s='';for(let i=0;i<60;i++)s+=A[Math.floor(rnd()*32)];return s});
  const db=new Map();let id=90000,drop='',puts=0;
  const serve=async(fn,b)=>{
    const rows=db.get(b.p_code)||[];
    if(fn==='cs_list')return rows.map(({data,...r})=>r).reverse();
    if(fn==='cs_get')return {data:rows.find(r=>r.id===b.p_id)?.data};
    assert(b.p_data.startsWith('JY2.')&&b.p_data.length<=600000,'服务器会拒收 '+b.p_data.length);
    if(drop&&b.p_meta[drop])throw Error('断线');
    puts++;rows.push({id:++id,dev:b.p_dev,t:b.p_meta.t,meta:b.p_meta,data:b.p_data});
    for(const dev of new Set(rows.map(r=>r.dev))){const own=rows.filter(r=>r.dev===dev);for(const r of own.slice(0,-3))rows.splice(rows.indexOf(r),1)}
    while(rows.length>8)rows.shift();
    db.set(b.p_code,rows);return {id}
  };
  const valid=kcValid;kcValid=()=>{};
  const send=async(s,o,dev='dA')=>{kcRpc=serve;const r=await kcSend(keys,await kcSeal(s,o,[],keys),o,[],dev);return r.id};
  const ops=Array.from({length:14},(_,i)=>'ABCDEFGHJKLMNP'+KC_ALPH[i]+'2');
  const wide={...big,zzPad:pad(30000)},wideJson=json(khCheckImport(JSON.parse(khPackText(wide)),true));
  const n0=puts;await send(wide,ops[0]);
  const count=puts-n0;assert(count>=2&&count<=4,'应拆成几份 '+count);
  let heads=await kcList(keys);
  assert.equal(heads.rows.length,1);assert.equal(heads.rows[0].parts,count-1);
  assert.equal(json(await kcRead(keys,heads.rows[0])),wideJson);
  // 后面各份没传完时不写主份，云端仍是上一份完整进度。
  for(const k of ['part','parts']){
    drop=k;await assert.rejects(send({...wide,zzMark:1},ops[1]),/断线/);drop='';
    heads=await kcList(keys);assert.equal(heads.rows.length,1);assert.equal(json(await kcRead(keys,heads.rows[0])),wideJson)
  }
  // 两台设备轮流传，大小交替。主份还在的，各份都还在。
  for(let i=2;i<13;i++)await send(i%3?{...wide,zzMark:i}:{...plain,zzMark:i},ops[i],i%2?'dA':'dB');
  heads=await kcList(keys);assert(heads.rows.length>=5);
  for(const r of heads.rows)assert.equal((await kcRead(keys,r)).zzMark,ops.indexOf(r.op));
  // 缺一份就停下，不改本机。
  const big0=heads.rows.find(r=>r.parts);db.delete(await keys.part(1));
  await assert.rejects(kcRead(keys,big0),/还缺一部分/);
  // 普通大小仍只传一份。离谱的大小照旧拒绝。
  const one=puts;await send(plain,ops[13]);assert.equal(puts-one,1);
  const still=puts;await assert.rejects(kcSend(keys,'A'.repeat(600000*7),ops[13],[],'dA'),/存档过大/);assert.equal(puts,still);
  kcValid=valid;

  // 本机存盘只含单字节字符，内容不变。按苹果的算法，同样的空间能多放一倍，主档和保护副本都放得下。
  {
    const text=khDiskText(SAVE),disk=new Map(),cost=v=>v.length*(/[^\x00-\xff]/.test(v)?2:1),limit=5.2e6;
    assert(!/[^\x00-\xff]/.test(text));assert(/[^\x00-\xff]/.test(khSerialize(SAVE)));
    assert.equal(json(JSON.parse(text)),khSerialize(SAVE));
    const store=localStorage,half={...SAVE,zzPad:pad(Math.ceil((2e6-text.length)/63))};
    assert(khSerialize(half).length*2*2>limit&&khDiskText(half).length*2<limit);
    globalThis.localStorage={getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem(k,v){
      let n=cost(k)+cost(v);for(const [a,b] of disk)if(a!==k)n+=cost(a)+cost(b);
      if(n>limit)throw Error('QuotaExceeded');disk.set(k,v)}};
    try{
      khStoreMain(khDiskText(half),true);assert.equal(disk.size,2);
      assert.equal(json(JSON.parse(khReadDisk())),khSerialize(half));
      disk.clear();khStoreMain(khSerialize(half),true);assert.equal(disk.size,1,'原写法应放不下保护副本')
    }finally{globalThis.localStorage=store}
  }

  // 没有压缩能力的旧浏览器仍用原格式，且能读回。
  const zip=CompressionStream;CompressionStream=undefined;
  // 没压缩的原文太长，借一份只有角色的小存档核对写法。
  const small=newGame=>{const s=JSON.parse(json(newGame));for(const k of ['khMarket','khAid'])delete s[k];
    for(const c of s.chars){delete c.khEco;delete c.khGearMarket}delete s.soc;return s},raw=small(plain);
  try{assert.equal(json(await read(await seal(raw))),json(khCheckImport(JSON.parse(khPackText(raw)),true)))}
  finally{CompressionStream=zip}
  Object.assign(a,{packet:now1,op,parents,count,line:'同一份 '+old.length+' → '+now1.length+' 字，超限样本 '+wasBig+' → '+isBig+' 字，再大自动拆成 '+count+' 份'});
}
// 另一台还停在旧版页面：读不懂新云档，要提示换上新版，不动本机。
async function stale(a){
  Object.assign(globalThis,a.host);
  Date.now=()=>new Date(2027,0,1,21,40).getTime();
  boot();
  kcRpc=async()=>a.packet;khVer=()=>'1c0df81ef9e9';
  const before=JSON.stringify(SAVE);
  await assert.rejects(kcRead(await kcKeys('ABCDEFGHJKLMNPQR'),{id:90001,op:a.op,parents:a.parents,ver:'ffffffffffff'}),/换上新版/);
  assert.equal(JSON.stringify(SAVE),before)
}
async function main(){
  const a={host};
  await sandbox(make,a);
  if(process.argv[3])await sandbox(stale,a,path.resolve(process.argv[3]));
  console.log('ok 云端包体积',a.line+(process.argv[3]?'，旧页面会提示换上新版':''))
}
main().catch(e=>{console.error(String(e.stack||e).slice(0,900));process.exitCode=1});
