'use strict'
// node tests/jan01-market-card-test.cjs index.html。临时角色，实际交易、会员装备与好友详情。
process.env.TZ='UTC'
async function test(){
  let t=Date.UTC(2026,11,29,21)
  Date.now=()=>t;Math.random=MRND=mkRng(51273)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  assert(addChar(newChar('seal','human','mage','装备来客')));CH.lv=40;CH.gold=10000
  const m=khEco.get('market'),g=khGearTrade,w=socWorld()
  assert(await m.prepare())
  // 居民每一刻钟来一批，由看得上又买得起的人自己来买，不指定是谁。
  const id='rare6_e_mafu',slot=ITEM[id].slot,wore=w.P.map(z=>socEq(z,socLv(w,z,t))[slot]),piece=g.create(CH,id,{gearSource:'wild'})
  for(const z of w.P)if(z.f!==CH.fac)SAVE.khMarket.people[z.i].gold=0
  Object.assign(piece,{roll:[76,77],dur:93,wearMs:5000})
  g.ensure(CH);assert(g.put(CH,piece))
  assert(m.gearTrade(CH,{kind:'sell',uid:piece.uid,price:300,seq:m.gearSnapshot(CH).seq}).ok)
  for(let k=0;k<47&&CH.gold===10000;k++){t+=900000;assert(await m.prepare())}
  assert.equal(CH.gold,10270)
  const i=SAVE.khMarket.people.findIndex(p=>Object.values(p.worn||{}).some(v=>v.uid===piece.uid)),p=w.P[i],old=wore[i]
  assert(i>=0&&old!==id);const lv=socLv(w,p,t)
  const offer=()=>m.dress(p,socEq(p,lv),lv).pieces[slot]
  assert.equal(offer().uid,piece.uid);assert.equal(khGuildOutfit({id:i,n:p.n,c:p.c,r:p.r},lv).eq[slot],id)
  function inspect(){
    const target=offer(),stats=khGearPieceView(null,target).khRolledGreen
    const unchanged=()=>JSON.stringify([SAVE.khMarket,p.kit,p.khWear,CH.khGear,CH.gold])
    const before=unchanged()
    // 内存 DOM 无立绘画布和真实事件冒泡。保留原按钮和响应函数。
    const card=document.createElement('div'),pc=card.querySelector('.pc'),query=card.querySelector.bind(card)
    card.querySelector=q=>q.includes('canvas')?null:query(q)
    pc.lastElementChild=document.createElement('div');pc.querySelector=()=>null
    khGuildCard(card,p,lv)
    pc.lastElementChild.children.find(b=>b.textContent==='看装备').onclick()
    const gear=card.innerHTML
    assert(gear.includes(ITEM[id].n)&&!gear.includes(ITEM[old].n),'会员仍显示旧披风')
    assert(gear.includes('耐久 '+target.dur+'/100'))
    assert.equal(gear.includes('绿字暂停'),!target.dur)
    for(const [j,[k,v]] of Object.entries(stats).entries())assert(gear.includes(KH_GREEN_N[k]+' +'+v+' · '+target.roll[j]+'%'))
    khBondsOpen(i)
    const panel=$('#ui').children.findLast(e=>e.id==='s-bonds')
    panel.contains=()=>true
    const press=key=>{
      const button=[...panel.innerHTML.matchAll(/<button\b[^>]*data-kp="(\d+)"[^>]*>[\s\S]*?<\/button>/g)].find(a=>a[0].includes(key))
      assert(button,'未找到 '+key)
      panel.onclick({target:{closest:()=>({dataset:{kp:button[1]}})}})
    }
    press('看装备')
    let html=''
    const oldPopup=popup
    try{popup=(title,s)=>{html=s};press('data-it="'+id+'"')}finally{popup=oldPopup}
    assert(html.includes('耐久 '+target.dur+'/100')&&!html.includes('data-khf="piece"'))
    assert(html.includes(khMainName(p.c,CLS[p.c].role)+' +'),'白字必须按装备穿戴者展示')
    for(const v of target.roll)assert(html.includes(v+'%'))
    assert.equal(html.includes('绿字暂停'),!target.dur)
    assert.equal(socEq(p,lv)[slot],id)
    assert.equal(SAVE.khMarket.people[i].out.eq[slot],id)
    assert.equal(target.uid,piece.uid)
    assert.equal(unchanged(),before)
  }
  inspect()
  G=newDungeon(charStats(CH),'ruins',7812,{})
  const u=G.party.find(z=>z.kind==='bot')
  Object.assign(u,{cls:p.c,name:p.n,race:p.r,soc:i,lv,fac:p.f,gear:{eq:khGuildStarter(p,lv)}})
  khGuildBind(u);assert.equal(u.gear.eq[slot],id)
  for(let n=0;n<16;n++)khGearRepair.death(G,u)
  G=null
  assert.equal(offer().dur,0);inspect()
  assert(m.adjustResident(SAVE,i,{gold:250000}))
  for(let d=0;d<10&&offer().roll.join(',')==='76,77';d++){t+=86400000;assert(await m.prepare())}
  assert.notEqual(offer().roll.join(','),'76,77')
  assert.equal(offer().uid,piece.uid);inspect()
  console.log('通过 · 会员与好友显示同一实物，耐久 93→0、绿字暂停、居民补算后品质',offer().roll,'无玩家洗练入口，无资产回写')
}
require('./world-sandbox.cjs')(test).catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1})
