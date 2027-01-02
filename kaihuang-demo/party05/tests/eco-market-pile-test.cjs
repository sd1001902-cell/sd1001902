'use strict'
// node tests/eco-market-pile-test.cjs index.html。临时角色和内存存档，不开浏览器。
// 查四件事：合并行的最低价和总数、展开后的先后、买到的就是点的那一单、装备的先后和箭头。另用六百单的假行情查首屏只画一段。
process.env.TZ='UTC'
const fs=require('node:fs'),path=require('node:path'),vmod=require('node:vm')
const file=path.resolve(process.argv[2]||'index.html'),dir=__dirname
const source=fs.readFileSync(path.join(dir,'world-journey.cjs'),'utf8')
const {src,env}=new Function('require','__dirname','process',source.slice(0,source.indexOf('async function run(){'))+'\nreturn {src,env}')(require,dir,{argv:[process.execPath,__filename,file]})

async function suite(){
  let now=Date.UTC(2026,11,29,21)
  Date.now=()=>now;Math.random=MRND=mkRng(51273)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const m=khEco.get('market'),g=khGearTrade,{pileUp,leftOf,lasting,gearFit,LIFE}=qa
  // 同档另一个角色先挂三单铜矿石：单价三金、两金、九金，数量各不同。
  assert(addChar(newChar('seal','human','hunter','卖矿的人')));socWorld()
  assert(await m.prepare());assert(khEco.tx(CH,d=>khEco.change(d,'mine1',26)))
  for(const [qty,buy] of [[5,15],[20,40],[1,9]])assert(m.trade(CH,{kind:'sell',mat:'mine1',qty,start:1,buy,seq:m.snapshot(CH).seq}).ok)
  assert(addChar(newChar('seal','human','mage','比价的人')))
  CH.lv=40;CH.gold=900000
  assert(m.trade(CH).ok);assert(m.gearTrade(CH).ok)

  // —— 合并：跟逐单硬算的对得上 ——
  const R=mkRng(77),mats=m.items.slice(0,14),names=['甲','乙','丙','丁','戊','己','庚'],big=[]
  const until=o=>o.end??o.from+LIFE
  for(let i=0;i<600;i++){
    const from=now-Math.floor(R()*LIFE*.9)
    const qty=1+Math.floor(R()*20),buy=3+Math.floor(R()*qty*9)
    big.push({id:3e12+i,shared:3e12+i,from,end:from+LIFE,mat:mats[Math.floor(R()*mats.length)].id,qty,start:1,buy,
      seller:names[Math.floor(R()*names.length)],by:null,top:0,second:0,hold:0})
  }
  const piles=pileUp(big),unit=o=>o.buy/o.qty
  assert.equal(piles.reduce((n,p)=>n+p.lots.length,0),600)
  for(const p of piles){
    const own=big.filter(o=>o.mat===p.pile)
    assert.equal(p.lots.length,own.length)
    assert.equal(p.low,Math.min(...own.map(unit)),'最低单价 '+p.pile)
    assert.equal(p.qty,own.reduce((n,o)=>n+o.qty,0),'总数 '+p.pile)
    assert.equal(p.sellers,new Set(own.map(o=>o.seller)).size,'卖家数 '+p.pile)
    assert.equal(p.end,Math.min(...own.map(until)))
    for(let i=1;i<p.lots.length;i++){
      const [a,b]=[p.lots[i-1],p.lots[i]]
      assert(unit(a)<unit(b)||unit(a)===unit(b)&&a.from<=b.from,'没按便宜的在前 '+p.pile)
    }
  }
  // 单价看的是每件多少，不是整单多少。
  const two=[{id:1,mat:'mine1',qty:20,buy:40,from:now,seller:'甲'},{id:2,mat:'mine1',qty:1,buy:3,from:now,seller:'乙'}]
  assert.equal(pileUp(two)[0].lots[0].id,1);assert.equal(pileUp(two)[0].low,2)

  // —— 剩多久：只看截止时刻，不认半小时 ——
  const left=ms=>leftOf({from:now-60000,end:now+ms},now)
  assert.equal(left(8*3600000+5000),'剩 8 小时');assert.equal(left(12*3600000),'剩 12 小时')
  assert.equal(left(25*60000),'剩 25 分');assert.equal(left(1000),'剩 1 分');assert.equal(left(59.5*60000),'剩 1 小时')
  assert.equal(left(0),'已截止');assert.equal(left(-9),'已截止')
  assert.equal(lasting(12*3600000),'12 小时');assert.equal(lasting(30*60000),'30 分钟')

  // —— 装备：箭头跟背包里的一致，能穿、更强、品质依次分先后 ——
  const ids=Object.values(ITEM).filter(it=>it.q>=1&&it.q<=3&&khGearTransferable(it)).map(it=>it.id)
  const piece=id=>{const p=g.create(CH,id,{gearSource:'wild'});if(khGearDual(ITEM[id]))p.roll=[60+Math.floor(R()*41),60+Math.floor(R()*41)];return p}
  for(const s of ['weapon','chest','head','ring','legs']){
    const it=Object.values(ITEM).filter(i=>khGearTransferable(i)&&i.q===2&&khSlotBase(i.slot)===s&&mayEquip(CH,i)&&i.il<=30).sort((a,b)=>b.il-a.il)[0]
    if(it)CH.eq[s]=it.id
  }
  delete CH.khGear;g.ensure(CH)
  const offers=[]
  for(let i=0;i<150;i++){
    const p=piece(ids[Math.floor(R()*ids.length)])
    if(g.valid(p))offers.push({piece:p,price:5+Math.floor(R()*900),at:now,end:now+LIFE,who:'摊主',shared:9e12+i,tax:10})
  }
  const seen=[0,0,0],worn=JSON.stringify([CH.eq,CH.bag,CH.khGear])
  for(const {piece:p} of offers){
    const f=gearFit(CH,p),it=ITEM[p.id];seen[f.rank]++
    assert.equal(f.rank===2,!mayEquip(CH,it))
    // 真把这件放进背包，看背包给不给箭头。
    const bag={...CH,bag:CH.bag.concat(p.id),khGear:{...CH.khGear,bag:CH.khGear.bag.concat(p)}}
    assert.equal(f.rank===0,mayEquip(CH,it)&&isUp(bag,p.id,bag.bag.length-1),'箭头与背包不一致 '+it.n)
    if(!f.rank){assert(f.gain>0);assert.match(f.why,/^↑ /)}
  }
  assert.equal(JSON.stringify([CH.eq,CH.bag,CH.khGear]),worn,'比较时动了身上的东西')
  assert(seen.every(n=>n>3),'三类都要有样本 '+seen)
  const kinds=m.items.find(i=>i.kind==='raw'&&i.tier===4),low=CH.lv
  CH.lv=5;const held=offers.find(o=>ITEM[o.piece.id].minLv>5&&canUse(CH.cls,ITEM[o.piece.id]))
  if(held){const f=gearFit(CH,held.piece);assert.equal(f.rank,2);assert.match(f.why,/级可穿/)}
  CH.lv=low;assert(kinds)

  // —— 界面：模拟页面只认少量选择器，这里按真实 HTML 造出能点的按钮 ——
  const root=$('#khMarket')
  const live=el=>{
    if(el.live)return el;
    const all=el.querySelectorAll.bind(el),one=el.querySelector.bind(el);let html,buttons
    el.live=true
    el.querySelectorAll=q=>{
      if(q!=='button')return all(q)
      if(html!==el.innerHTML||!buttons){
        html=el.innerHTML
        buttons=Array.from(html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g),([,attrs,text])=>{
          const b=document.createElement('button');b.html=text;b.attrs=attrs;b.textContent=text.replace(/<[^>]*>/g,' ')
          for(const [,k,v] of attrs.matchAll(/data-([a-z]+)="([^"]*)"/g))b.dataset[k]=v
          b.closest=()=>null;return b
        })
      }
      return buttons
    }
    el.querySelector=q=>{const x=one(q);return x&&/^(#mkRows|aside|\.mkPile)/.test(q)?live(x):x}
    return el
  }
  live(root)
  const press=(el,k,v)=>{const b=el.querySelectorAll('button').find(b=>b.dataset[k]===String(v));assert(b,k+' '+v+' 找不到');b.onclick();return b}
  const aside=()=>root.querySelector('aside'),total=()=>+root.innerHTML.match(/id="mkRows" data-total="(\d+)"/)[1]
  const box=k=>root.querySelector('#mkRows').querySelector('.mkPile[data-goods="'+k+'"]')

  // 真行情、真交割。点开铜矿石，买第二便宜的那单。
  const sheet=m.snapshot(CH),goods=pileUp(sheet.orders.filter(o=>o.seller&&until(o)>sheet.at)).find(p=>p.pile==='mine1')
  assert(goods.lots.length>=3);assert(goods.lots.some(o=>o.qty===20&&o.buy===40))
  m.open(()=>{},{mat:goods.pile});press(root,'act','clear')
  const title=m.items.find(i=>i.id===goods.pile)
  press(root,'kind',title.kind)
  const head=root.querySelectorAll('button').find(b=>b.dataset.pile===goods.pile)
  assert(head.textContent.includes('共 '+goods.qty+' '),'总数没写对 '+head.textContent)
  assert(head.textContent.includes(goods.sellers+' 个卖家'));assert(head.textContent.includes(+goods.low.toFixed(2)+' 金'))
  // 开窗时按货名直达，这一堆本来就是开着的。收起再点开，两次都要对。
  const pile=box(goods.pile);head.onclick();assert.doesNotMatch(pile.innerHTML,/mkSub/)
  press(pile,'pile',goods.pile)
  const lines=pile.querySelectorAll('button').filter(b=>b.dataset.order)
  assert.deepEqual(lines.map(b=>+b.dataset.order),goods.lots.map(o=>o.id),'展开后的先后')
  for(const [i,b] of lines.entries()){
    const o=goods.lots[i]
    assert(b.textContent.includes(o.qty+' ')&&b.textContent.includes('共 '+num(o.buy)+' 金')&&b.textContent.includes(+(o.buy/o.qty).toFixed(2)+' 金'))
  }
  const want=goods.lots[1],others=goods.lots.filter(o=>o!==want).map(o=>o.id)
  lines[1].onclick()
  assert(aside().innerHTML.includes('这一单 <strong>'+want.qty+' '));assert(aside().innerHTML.includes(num(want.buy)+' 金'))
  const gold=CH.gold,have=m.available(CH,goods.pile)
  const buy=press(aside(),'act','buy');assert.equal(buy.textContent,'确认付 '+num(want.buy)+' 金');assert.equal(CH.gold,gold)
  buy.onclick()
  assert.equal(CH.gold,gold-want.buy);assert.equal(m.available(CH,goods.pile),have+want.qty)
  const rest=new Set(m.snapshot(CH).orders.map(o=>o.id))
  assert(!rest.has(want.id),'点的那单还在');assert(others.every(id=>rest.has(id)),'买错了单')
  // 买完留在原处：这堆还开着，右边是顶上来的那一单，确认要重新点。
  const after=root.querySelectorAll('button').filter(b=>b.dataset.order&&b.attrs.includes('mkSub'))
  assert.deepEqual(after.map(b=>+b.dataset.order),others)
  assert(after[1].attrs.includes('aria-pressed="true"'));const again=press(root,'act','buy');assert(again.dataset.confirm)
  assert.equal(CH.gold,gold-want.buy)

  // —— 六百单 + 一百多件装备 ——
  env600.market={seq:0,at:now,orders:big,log:[]};env600.gear={seq:0,at:now,offers,orders:[],log:[]}
  m.open(()=>{})
  const drawn=()=>root.innerHTML.match(/class="mkLine mkLot"/g)?.length||0
  const fits=offers.filter(o=>gearFit(CH,o.piece).rank<2),ups=fits.filter(o=>!gearFit(CH,o.piece).rank)
  assert.equal(total(),piles.length+fits.length);assert.equal(drawn(),Math.min(12,total()),'首屏只画一段')
  // 「全部」里只顶三件最值得换的，第四行起是材料。
  const top=root.querySelectorAll('button').filter(b=>/class="mkLine mkLot"/.test(b.attrs))
  assert.deepEqual(top.slice(0,4).map(b=>!!b.dataset.piece),[true,true,true,false])
  press(root,'kind','gear');assert.equal(total(),fits.length)
  const order=()=>root.querySelectorAll('button').filter(b=>b.dataset.piece).map(b=>{
    const {piece:p}=offers.find(o=>o.piece.uid===b.dataset.piece);return {f:gearFit(CH,p),q:ITEM[p.id].q,b}
  })
  const check=list=>{
    for(let i=1;i<list.length;i++){
      const [a,b]=[list[i-1],list[i]]
      assert(a.f.rank<b.f.rank||a.f.rank===b.f.rank&&(a.q>b.q||a.q===b.q&&a.f.gain>=b.f.gain),'装备先后不对 第 '+i+' 行')
    }
    for(const {f,b} of list)assert(b.textContent.includes(f.why),'没写 '+f.why)
  }
  check(order());assert(order().slice(0,Math.min(12,ups.length)).every(x=>!x.f.rank))
  press(root,'act','wear');assert.equal(total(),offers.length)
  // 只留不能穿多的部位，把三类都落进首屏再查一次先后。
  const few=[];for(const r of [2,1,0])few.push(...offers.filter(o=>gearFit(CH,o.piece).rank===r).slice(0,4))
  env600.gear.offers=few;press(root,'act','refresh');check(order())
  assert.deepEqual([...new Set(order().map(x=>x.f.rank))],[0,1,2])
  press(root,'act','wear');assert(order().every(x=>x.f.rank<2))
  // 一件能穿的都没有：说明白，并告诉怎么看其余的。
  env600.gear.offers=few.filter(o=>gearFit(CH,o.piece).rank===2);press(root,'act','refresh')
  assert.match(root.innerHTML,/没有你能穿的装备/);assert.match(root.innerHTML,/另有 4 件/);assert.equal(order().length,0)
  // 空货架、只有装备、只有材料。
  for(const [a,b,n] of [[[],[],0],[[],few,few.filter(o=>gearFit(CH,o.piece).rank<2).length],[big.slice(0,30),[],pileUp(big.slice(0,30)).length]]){
    env600.market.orders=a;env600.gear.offers=b;m.open(()=>{});assert.equal(total(),n)
    if(!n)assert.match(root.innerHTML,/暂无在售商品/)
  }
  console.log('通过 · 六百单并成',piles.length,'行，最低价、总数、卖家数、先后都对；买到点的那单',title.name,want.qty,'件',want.buy,'金；装备',
    offers.length,'件，更强/能穿/不能穿',seen.join('/'),'箭头与背包一致')
}
const hook=(text,mark,add)=>{if(text.split(mark).length!==2)throw Error('没找到 '+mark);return text.replace(mark,()=>add(mark))}
let program=hook(src,'return {valid,open,trade,',k=>'globalThis.qa={pileUp,leftOf,lasting,gearFit,LIFE};'+k)
// 假行情只在测试里顶替两个读数口子，买卖仍走真的。
const reader=program.match(/function snapshot\(ch[^)]*\)\{/)?.[0]||'行情读数口子'
program=hook(program,reader,k=>k+'if(globalThis.env600?.market)return copy(env600.market);')
program=hook(program,'function gearSnapshot(ch,save=SAVE){',k=>k+'if(globalThis.env600?.gear)return copy(env600.gear);')
program=program.replace('/* party05-end */',()=>';globalThis.env600={};globalThis.test=('+suite.toString()+');')
vmod.runInNewContext(program,env,{timeout:35000,filename:'market-pile'})
env.test().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
