'use strict'
// node tests/eco01-life-test.cjs index.html [--from=上一版入口]，仅临时内存角色。
process.env.TZ='UTC'
const file=require('node:path').resolve(process.argv[2]||'index.html'),sandbox=require('./world-sandbox.cjs')
async function checkLife(opt){
  let t=Date.UTC(2026,11,29,21)+opt.shift
  Date.now=()=>t
  Math.random=MRND=mkRng(50136)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const ch=newChar('seal','human','mage','北辰星');ch.lv=LV_CAP;ch.qd.q11=1;ch.gold=20000
  ch.keystone={dg:'ruins',lv:20,wk:weekKey(t)}
  assert(addChar(ch));pickChar(0)
  const w=socWorld(),m=khEco.get('market'),start=performance.now()
  const ready=m.prepare()
  const sync=performance.now()-start
  assert(await ready);assert(m.validWorld(SAVE))
  const elapsed=performance.now()-start,b=SAVE.khMarket
  const clone=x=>JSON.parse(JSON.stringify(x))
  console.log('建档',w.seed,'同步',sync.toFixed(1),'ms 后台完成',elapsed.toFixed(1),'ms 字符数',khReadDisk().length)
  assert.equal(b.people.length,230);assert.equal(b.journal.length,120)
  const cap=w.P.filter(z=>socLv(w,z,t)===40),avgs=cap.map(z=>khGuildIl(socEq(z,40)))
  const bound=b.people.filter(p=>p.worn).length
  console.log('满级',cap.length,'均装',avgs.reduce((a,x)=>a+x,0)/avgs.length,'达到54',avgs.filter(x=>x>=54).length,'有实穿买件',bound,'结算后装备成交记录',b.gearSales.length)
  assert(bound>0&&b.gearSales.length)
  const stored=khReadDisk()
  for(const z of w.P){
    const p=b.people[z.i],q=p.out,lv=socLv(w,z,t)
    assert.equal(Object.keys(q.eq).length,14)
    assert.deepEqual(socEq(z,lv),q.eq)
    const a=m.worldGear(z,lv);a.head='';assert.notEqual(a.head,q.eq.head)
    for(const [s,v] of Object.entries(p.worn||{})){
      assert.equal(q.eq[s],v.id);assert(v.bound);assert.equal(m.dress(z,q.eq,lv).pieces[s].uid,v.uid)
    }
  }
  assert(await m.prepare());assert.equal(khReadDisk(),stored)
  const broken=clone(SAVE);broken.khMarket.people[0].out.eq.weapon='fake';assert(!m.validWorld(broken))
  for(const [e,n] of Object.entries({e_shukui:38,e_heyu:42,e_mafu:44}))assert.equal(ITEM[KH_RARE_BY_BOSS[e]].il,n)
  const rates=[{layer:10},{layer:15},{layer:20},...['youdu','tianqing','night'].map(raid=>({raid,heroic:true}))]
  const used=[],times=[]
  const old=t
  let inviteAt
  for(const r of rates){
    const S=(r.raid?['tank','tank','heal','heal',...Array(6).fill('dps')]:['tank','heal','dps','dps','dps']).map((k,i,a)=>({r:k,self:i===a.length-1}))
    const B=S.map(v=>v.self?{self:true,n:CH.name}:null),counts=[0,0,0],limits=r.raid?[54,57,59]:r.layer===20?[57,57,59]:r.layer===15?[54,54,58]:[50,50,54]
    for(let j=0;j<24;j++){
      t=old+j*3600000
      const begin=performance.now(),row=m.instantParty(S,B,r)
      times.push(performance.now()-begin)
      assert(row);const {team,early,live,travel}=row
      if(early&&inviteAt===undefined&&(opt.raid?r.raid==='youdu':r.layer===20))inviteAt=t
      assert.equal(early+live+travel,S.length-1)
      counts[0]+=live;counts[1]+=early;counts[2]+=travel
      assert.equal(new Set(team.map(v=>v.n)).size,team.length)
      assert.deepEqual(m.instantParty(S,B,r),row)
      for(const [i,v] of team.entries()){
        if(v.self)continue
        assert.equal(TREE[v.c][v.sp].role||'dps',S[i].r)
        const info=khGuildOutfit(v,40,!r.raid,!!r.raid)
        assert(info.il>=limits[0],JSON.stringify([v,info.il]))
        if(v.id!==undefined){
          assert.equal(w.P[v.id].f,CH.fac)
          assert(!ksGroups(t).some(g=>g.mem.some(y=>y.i===v.id)))
          if(v.shift)assert(v.shift>0&&v.shift<=90)
          assert.deepEqual(info.eq,socEq(w.P[v.id],40))
        }else{
          for(const s of SLOTS){
            const it=ITEM[info.eq[s]]
            assert(it&&it.il>=limits[1]&&it.il<=limits[2],JSON.stringify([r,s,it?.il]))
            assert(khCanSlot({cls:v.c,lv:40,eq:info.eq},it,s))
          }
        }
      }
      const part=B.slice();part[0]=team[0]
      const second=m.instantParty(S,part,r);assert.equal(second.team[0],part[0])
    }
    used.push([r.raid||r.layer,...counts])
  }
  t=old
  assert.equal(w.P.length,230);assert.equal(SAVE.khMarket,b);assert.equal(khReadDisk(),stored)
  console.log('全时段通过 玩法、在线、提前、旅人',JSON.stringify(used),'补齐 P95',times.sort((a,b)=>a-b)[Math.floor(times.length*.95)].toFixed(2))
  const node=document.querySelector('#s-meet')
  function click(action){
    assert(node.innerHTML.includes('data-ms-act="'+action+'"'),action+' 按钮缺失')
    node.onclick({target:{closest:()=>({dataset:{msAct:action,v:''},disabled:false})}})
  }
  assert(inviteAt);t=inviteAt
  const hero=opt.raid
  if(hero)openMeetStone('youdu',()=>{},true);else openMeetKs(()=>{})
  const button=hero?'quick':'ksquick'
  click(button);if(hero)click('save')
  const key=hero?'10_0':'ks_0'
  const roster=CH.meetStone[key],before=JSON.stringify(roster)
  assert.equal(roster.filter(Boolean).length,hero?9:4)
  assert(khCheckImport(JSON.parse(khReadDisk())))
  const planned=roster.filter(m=>m?.early)
  assert(planned.length,'应实际走一次提前赴约')
  const original=planned.map(m=>socWin(w,w.P[m.id],m.early[0])[m.early[1]])
  for(const x of planned)assert(!w.P[x.id].khEarly,'预览或保存不得改作息')
  const preview=roster.map(x=>x&&khGuildOutfit(x,40,!hero,hero))
  click(hero?'go':'ksgo');assert(G)
  assert.equal(G.party.length,hero?10:5)
  for(const [j,u] of G.party.entries()){
    if(u===G.player)continue
    assert.equal(u.name,roster[j].n);assert.equal(u.il,preview[j].il)
    assert.deepEqual(heroEq(u),preview[j].eq)
  }
  for(const [i,mate] of planned.entries()){
    const z=w.P[mate.id],d=mate.early[0],j=mate.early[1],[start,end]=original[i]
    assert(z.khEarly,'进本后应兑现预约')
    const [a,e]=socWin(w,z,d)[j]
    assert(a<start&&start-a<=1.5&&Math.abs((end-start)-(e-a))<1e-7)
    assert(socOnline(w,z,t))
    const once=z.khEarly;m.arrive(roster,hero);assert.equal(z.khEarly,once)
  }
  console.log('实到',planned.length,'提前分钟',planned.map(v=>Math.round(w.P[v.id].khEarly[2]/60000)),'时长不变')
  console.log(hero?'英雄团本':'20层秘境','进场',G.party.filter(u=>u!==G.player).map(u=>u.il),'预览一致')
  assert.equal(before,JSON.stringify(CH.meetStone[key]))
  assert.equal(w.P.length,230);assert(saveGame());assert(khCheckImport(JSON.parse(khReadDisk())))
  const bad=clone(SAVE);bad.soc.P[planned[0].id].khEarly[2]=5400001
  assert.throws(()=>khCheckImport(bad))
  const big=clone(SAVE),names=new Set(big.soc.P.map(z=>z.n))
  for(let i=big.soc.P.length;i<=320;i++)big.soc.P.push(socNew(big.soc,i,big.soc.d,40,names))
  big.soc.P[320].khHost=CH.id
  const q=big.khMarket.people[0].out
  q.team=[320];assert(m.validWorld(big),'已登记的第321人应当有效')
  q.team=[321];assert(!m.validWorld(big),'尚未登记的编号应拒绝')
}
async function legacy(opt){
  let t=Date.UTC(2026,11,29,21)
  Date.now=()=>t;Math.random=MRND=mkRng(51273)
  if(opt.disk)localStorage.setItem(SAVE_KEY,opt.disk)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const m=khEco.get('market')
  if(!opt.disk){
    assert(addChar(newChar('seal','human','mage','旧市集')))
    CH.lv=LV_CAP;CH.gold=10000;socWorld()
    assert(await m.prepare())
    const g=khGearTrade;g.ensure(CH)
    const piece=g.create(CH,'rare6_e_mafu',{gearSource:'wild'})
    assert(g.put(CH,piece))
    assert(m.gearTrade(CH,{kind:'sell',uid:piece.uid,price:900000,seq:m.gearSnapshot(CH).seq}).ok)
    opt.uid=piece.uid;opt.disk=khReadDisk();return
  }
  const disk=JSON.parse(opt.disk);assert(khCheckImport(disk))
  loadGame();pickChar(0)
  const summary=b=>JSON.stringify([b.at,b.tick,b.volume,b.turn,b.tax,b.journal,b.orders,b.people.map(p=>[p.who,p.gold,p.held,p.worn,p.pieces,p.stock,p.tuned])])
  const original=summary(disk.khMarket)
  assert(!SAVE.khMarket.people[0].out);assert(m.validWorld(SAVE))
  const before=khReadDisk(),old=SAVE.khMarket,write=khWriteDisk
  khWriteDisk=()=>false
  try{assert.equal(await m.prepare(),false)}finally{khWriteDisk=write}
  assert.equal(SAVE.khMarket,old);assert.equal(khReadDisk(),before)
  assert(await m.prepare());assert(m.validWorld(SAVE))
  assert(SAVE.khMarket.people.every(p=>p.out));assert(summary(SAVE.khMarket)===original,'迁入改动了原有交易或物品')
  assert(khCheckImport(JSON.parse(khReadDisk())));const migrated=khReadDisk()
  loadGame();pickChar(0);assert(await m.prepare());assert.equal(khReadDisk(),migrated)
  assert(m.gearSnapshot(CH).orders.some(o=>o.piece.uid===opt.uid))
  t+=31*60000
  assert(await m.prepare());assert(khGearTrade.find(CH,opt.uid))
  assert.equal(m.gearSnapshot(CH).log.filter(o=>o.kind==='expire'&&o.id==='rare6_e_mafu').length,1)
  const start=SAVE.khMarket.tick
  t+=7*86400000
  assert(await m.prepare());assert.equal(SAVE.khMarket.tick,start+28);assert(m.validWorld(SAVE))
  const final=khReadDisk();assert(khCheckImport(JSON.parse(final)))
  t-=86400000;assert(await m.prepare());assert.equal(khReadDisk(),final)
  console.log('旧版同刻迁入、断写回滚、钱包库存与在途单不变、流拍一次、离线 7 天、回拨通过',opt.disk.length,migrated.length,final.length)
}
async function run(){
  const from=process.argv.find(s=>s.startsWith('--from='))?.slice(7)
  if(from){const transfer={};await sandbox(legacy,transfer,require('node:path').resolve(from));await sandbox(legacy,transfer,file)}
  await sandbox(checkLife,{shift:0,raid:false},file)
  await sandbox(checkLife,{shift:7139,raid:true},file)
}
run().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
