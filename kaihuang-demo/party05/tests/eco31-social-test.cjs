'use strict';
// 正式构建、临时内存角色。单组验证契约和旧档，组合入口执行真实市场、生产和修理联测。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  let now=new Date(2027,0,6,20,30).getTime();
  Date.now=()=>now;Math.random=mkRng(31301);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','mage','晴沙'),{lv:40,gold:300});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<50;i++)await Promise.resolve();
  const W=socWorld(),copy=v=>JSON.parse(JSON.stringify(v)),aid=khAid,
    c=khEco.get('craft'),m=khEco.get('market'),r=khEco.get('repair'),plans=khEco.get('plans');
  const pals=W.P.filter(p=>p.f===ch.fac&&p.n!==ch.name&&socOnline(W,p,socNow()));
  assert(pals.length>1);
  const [p,q]=pals;
  ch.khPals=[p.i,q.i];ch.khPalAsk=[];
  for(const person of [p,q])khRelChange(ch,person,[85,45,50],'meet','故友');
  assert(aid.validChar(ch)&&aid.validWorld(SAVE));
  const d={v:1,mats:{mine1:5},market:{},gather:{}};
  assert(c.changeStock(d,'heal1',5));assert(plans.change(d,'plan-hoop2',2,ch));
  const who={khEco:d};d.aidBound={mine1:2,heal1:3,'plan-hoop2':2};
  assert(aid.validChar(who));assert.equal(aid.restricted(who,'mine1'),2);
  for(const bad of [{},[],null,{mine1:0},{mine1:1.1},{mine1:6},{unknown:1},{heal1:6},{'plan-hoop2':3}])
    assert(!aid.validChar({khEco:{...d,aidBound:bad}}));
  const draft=copy(d);
  assert(khEco.change(draft,'mine1',-1)&&aid.consume(who,'mine1',1,draft));
  assert.equal(aid.restricted(who,'mine1',draft),1);assert.equal(aid.restricted(who,'mine1'),2);
  assert(c.changeStock(draft,'heal1',-4)&&aid.consume(who,'heal1',4,draft));
  assert(plans.change(draft,'plan-hoop2',-2,ch)&&aid.consume(who,'plan-hoop2',2,draft));
  assert(khEco.change(draft,'mine1',-2)&&aid.consume(who,'mine1',2,draft));
  assert(!Object.hasOwn(draft,'aidBound'));assert(aid.consume(who,'mine1',1,draft));
  assert(!aid.consume(who,'heal1',-1,draft));
  const record={k:'item',i:p.i,j:null,ch:ch.id,t:now,id:'heal1',n:1};
  const valid=(...rows)=>aid.validWorld({soc:W,khAid:{v:1,seq:rows.length,rows}});
  assert(valid(record));assert(!valid(record,record));assert(valid(record,{...record,t:now+86400000}));
  for(const bad of [{id:'gold'},{n:2},{k:'peer',id:'gold',j:q.i},{i:-1},{i:9999},{ch:''},{t:-1},{k:'team'}])
    assert(!valid({...record,...bad}));
  assert(!aid.request(ch,p,'gold'));assert(!aid.request(ch,p,'mine1'));assert(!aid.request(ch,{...p},'heal1'));
  assert(khEco.tx(ch,x=>{x.gather.skills=['mine'];return true}));
  if(khTownField(G))Capital.service('friends');
  assert(!G);
  assert(aid.arrange(ch,p)&&aid.guiding(ch,p));
  const pre=JSON.stringify([ch.khEco,ch.gold]),priorToast=toast,said=[];
  try{
    toast=x=>said.push(x);
    G={kind:'field',state:'play',pine:{zone:'pine',K:1,KY:1},player:{alive:true,x:515,y:962}};
    SCREEN='play';PAUSED=false;FX.toast=null;HUD.mapBig=false;
    G.player.combat=true;aid.tick(W);assert.equal(said.length,0);
    G.player.combat=false;aid.tick(W);assert.equal(said.length,1);
    assert(said[0].includes('铜矿石'));aid.tick(W);assert.equal(said.length,1);
    assert.equal(JSON.stringify([ch.khEco,ch.gold]),pre);
    now+=900001;aid.tick(W);assert(!aid.guiding(ch,p))
  }finally{G=null;SCREEN='city';toast=priorToast;now-=900001}
  console.log('通过 · 旧档、三类库存、先耗受限、伪造记录、采集探路及战斗静默');
  if(!m.resident&&!khEco.get('aid')){
    assert(!aid.request(ch,p,'heal1'));assert(!SAVE.khAid);
    console.log('独立分支缺共享市场和存档注册，需另以组合入口联测');
    return
  }
  assert.equal(khEco.get('aid'),aid);
  assert(m.resident&&m.adjustResident&&m.transfer&&m.prepare&&m.available&&c.serve&&r.placeResident);
  const alt=Object.assign(newChar('seal','human','hunter','沧浪'),{lv:40,khPals:[p.i],khPalAsk:[]});
  eachSkillBar(alt,lvLearn);SAVE.chars.push(alt);khRelChange(alt,p,[85,45,50],'meet','故友');
  assert(await m.prepare(),'居民初始化');
  const natural=W.P.map(x=>m.resident(x.i)).filter(Boolean);
  console.log('初始化 ·',natural.length,'人中有自备补给',natural.filter(a=>['dry1','heal1','wake2'].some(id=>a.stock[id]>1)).length,'人。以下为受控资产用例');
  const gold=ch.gold,acct=i=>m.resident(i,SAVE),stock=(i,id)=>acct(i).stock[id]||0;
  const set=(i,gold,items={})=>assert(m.adjustResident(SAVE,i,{gold:gold-acct(i).gold,
    stock:Object.fromEntries(Object.entries(items).map(([id,n])=>[id,n-stock(i,id)]))}));
  set(p.i,acct(p.i).reserve+2000,{heal1:3,dry1:2,banquet4:1,pot4:1,repairbot4:1});
  assert(m.validWorld(SAVE));
  const hash=()=>JSON.stringify([SAVE.khMarket,SAVE.khAid,ch.khEco,ch.gold,khReadDisk()]);
  function diskFailure(action){
    const old=khWriteDisk,before=hash();
    try{khWriteDisk=()=>false;assert.equal(action(),false);assert.equal(hash(),before)}
    finally{khWriteDisk=old}
  }
  const kin=W.life.kin,oldEdges=kin.edges;
  kin.edges=[{a:p.i,b:q.i,k:'friend',n:3,d:W.d}];
  set(q.i,acct(q.i).reserve-19,{heal1:0});
  const total=acct(p.i).gold+acct(q.i).gold;
  diskFailure(()=>{aid.tick(W);return !!SAVE.khAid});
  now+=300000;SOC.shift=-300000;
  aid.tick(W);
  assert.equal(SAVE.khAid?.rows.at(-1)?.id,'gold');assert.equal(SAVE.khAid.rows.at(-1).n,19);
  assert.equal(acct(p.i).gold+acct(q.i).gold,total);assert.equal(acct(q.i).gold,acct(q.i).reserve);
  assert.equal(ch.gold,gold);
  const skip=ms=>{now+=ms;SOC.shift-=ms};
  set(p.i,acct(p.i).gold,{heal1:4});skip(6*3600000);aid.tick(W);
  assert.equal(SAVE.khAid.rows.length,1,'同一对居民 24 小时内不重复');
  skip(18*3600000);aid.tick(W);assert.equal(SAVE.khAid.rows.at(-1).id,'heal1');
  assert.equal(stock(p.i,'heal1'),3);assert.equal(stock(q.i,'heal1'),1);
  if(oldEdges)kin.edges=oldEdges;else delete kin.edges;
  console.log('通过 · 居民互助转 19 金及 1 份止血散，赠受合计守恒，换日防重和写盘失败回滚');
  assert(aid.offer(ch,p).items.includes('heal1'));
  diskFailure(()=>aid.request(ch,p,'heal1'));
  assert(aid.request(ch,p,'heal1'));assert.equal(stock(p.i,'heal1'),2);
  assert.equal(ch.gold,gold);assert.equal(aid.restricted(ch,'heal1'),1);
  assert.equal(m.available(ch,'heal1'),0);assert(!aid.request(ch,p,'dry1'));
  const disk=JSON.parse(khReadDisk());khCheckImport(disk);
  assert.equal(aid.restricted(disk.chars[disk.cur],'heal1'),1);assert(aid.validWorld(disk));
  const prior=SAVE,cur=SAVE.cur;
  try{
    SAVE=disk;SAVE.cur=1;CH=SAVE.chars[1];
    const helper=SAVE.soc.P[p.i];assert(aid.offer(CH,helper).reason.includes('同档')||aid.offer(CH,helper).reason.includes('存档'));
    assert(!aid.request(CH,helper,'dry1'));assert.equal(CH.gold,alt.gold)
  }finally{SAVE=prior;SAVE.cur=cur;CH=ch}
  // 委托收货也会付钱，不能把援助品交给收购人。
  assert(khEco.tx(ch,d=>{d.gather.trades=['alchemy'];return true}));
  const when=now;
  for(let i=0;i<3&&c.order('alchemy',1,now).id!=='heal1';i++)now+=86400000;
  const offer=c.order('alchemy',1,now);
  assert.equal(offer.id,'heal1');assert.equal(c.freeStock(ch,ch.khEco,'heal1'),0);
  assert(!c.act(ch,{kind:'deliver',id:'heal1',seq:c.inspect(ch,'heal1').seq,day:offer.day}));
  assert.equal(ch.gold,gold);assert.equal(aid.restricted(ch,'heal1'),1);
  now=when;
  const sell=()=>m.trade(ch,{kind:'sell',mat:'heal1',qty:1,seq:m.snapshot(ch).seq,start:3,buy:5});
  const send=()=>m.transfer(ch,alt.id,{mat:'heal1',qty:1});
  assert.match(sell().error,/可交易/);assert.match(send().error,/可用份额/);
  assert(khEco.tx(ch,d=>c.changeStock(d,'heal1',2)));assert.equal(m.available(ch,'heal1'),2);
  assert(send().ok);assert.equal(m.available(alt,'heal1'),1);
  assert(sell().ok);assert.equal(m.available(ch,'heal1'),0);assert.equal(aid.restricted(ch,'heal1'),1);
  assert(!send().ok);assert(!sell().ok);
  console.log('通过 · 真实市场、写盘失败、扣 1 件、旧档重读、小号、委托拒付、混合库存划转和上架');
  // 市场跨日结算会自行消费或寄售。进本前重新布置随身团队用品。
  set(p.i,acct(p.i).reserve+2000,{dry1:2,banquet4:1,pot4:1,repairbot4:1});
  resetPlay();G=newDungeon(charStats(ch),'ruins',991,{auto:false,done:[]});G.bar=ch.bar;SCREEN='play';PAUSED=false;G.calm=8;
  const hero=G.player,u=G.party.find(x=>x.kind==='bot'),g=G;hero.combat=false;hero.hp=hero.hpMax*.5;
  const use=()=>c.act(ch,{kind:'use',id:'heal1',seq:c.inspect(ch,'heal1').seq});
  diskFailure(use);assert(use());assert(hero.hp>hero.hpMax*.5);
  assert.equal(aid.restricted(ch,'heal1'),0);assert(!ch.khEco.aidBound);
  assert(u);Object.assign(u,{soc:p.i,cls:p.c,name:p.n,race:p.r,fac:p.f,combat:false,alive:true,team:0,gear:{eq:socEq(p,40)}});
  const slot=Object.keys(u.gear.eq).find(k=>ITEM[u.gear.eq[k]]?.slot===khSlotBase(k));
  assert(slot);p.khWear={[slot]:{id:u.gear.eq[slot],dur:15,wearMs:125}};
  const serve=id=>aid.serve(ch,g,u,id);
  assert(!aid.serve(ch,g,{...u},'banquet4'));hero.combat=true;
  assert(!serve('banquet4'));assert(!serve('robot'));hero.combat=false;
  assert(aid.team(ch,g,u).items.includes('banquet4'));
  diskFailure(()=>serve('banquet4'));assert(serve('banquet4'));assert(!serve('banquet4'));
  assert.equal(stock(p.i,'banquet4'),0);assert.equal(c.bonus(g,u,'power'),.03);
  assert.equal(ch.gold,gold);assert(!serve('pot4'));
  const before=acct(p.i).gold,quote=r.quoteResident(p.i,g);assert(quote.cost>0);
  diskFailure(()=>serve('robot'));assert(!r.robot(g));assert(serve('robot'));assert(!serve('robot'));
  assert.equal(stock(p.i,'repairbot4'),0);assert.equal(r.robot(g).owner,p.i);assert.equal(acct(p.i).gold,before);
  diskFailure(()=>serve('mend'));assert(serve('mend'));assert(!serve('mend'));
  assert.equal(acct(p.i).gold,before-quote.cost);assert.equal(ch.gold,gold);
  console.log('通过 · 止血散真实恢复，宴席全队 +3%，居民出 1 台机器人，维修支付',quote.cost,'金，真人 0 金');
  now+=6*3600000;
  diskFailure(()=>serve('pot4'));assert(serve('pot4'));assert.equal(stock(p.i,'pot4'),0);assert(!c.canShare(ch,'pot4'));
  assert(!r.robot(g));assert(aid.validWorld(SAVE));khCheckImport(JSON.parse(khReadDisk()));
  console.log('通过 · 团队药鼎失败回滚、成功生效和同档计时');
  G=null;SCREEN='city';SOC.shift-=6*3600000;
  skip(18*3600000-1);assert(!aid.request(ch,p,'dry1'));skip(1);
  assert(aid.request(ch,p,'dry1'));assert.equal(stock(p.i,'dry1'),1);
  skip(-86400000);assert(!aid.request(ch,p,'dry1'));skip(86400000);
  assert(aid.validWorld(SAVE));assert.equal(ch.gold,gold);
  const data=JSON.parse(khReadDisk());khCheckImport(data);
  data.khAid.rows.at(-1).id='gold';assert.throws(()=>khCheckImport(data));
  // 让两个在途居民和当前参战者同时处于可轮换池，并留一个无牵挂的轻微磨损路人。
  const pool=W.P.filter(v=>!SOC_CORE[socRole5(v)]&&!v.kit&&!v.train&&!v.khHost&&v!==p&&v!==q&&!v.autoLoot);
  const [seller,bidder,playing,loose]=pool.slice(0,4);
  for(const v of W.P)v.L=1;
  for(const v of [seller,bidder,playing,loose]){
    v.L=LV_CAP;v.khWear={weapon:{id:'w_sword',dur:99,wearMs:30}}
  }
  SAVE.khMarket={orders:[{owner:seller.i,leader:bidder.i}]};
  SAVE.chars=[ch];W.life=null;W.ev=[];W.log={star:[],seal:[]};
  G={kind:'dungeon',party:[{kind:'bot',soc:playing.i}]};
  const used=new Set(W.P.map(v=>v.n));
  assert.equal(socNewFaces(W,W.d,used),1);
  for(const v of [seller,bidder,playing])assert.equal(W.P[v.i],v);
  assert.notEqual(W.P[loose.i],loose);assert(!W.P[loose.i].khWear);
  console.log('通过 · 24 小时临界、回拨、非法赠金导入、卖家/担保/在队保护、旧磨损不继承');
}
sandbox(suite).catch(e=>{console.error(e.stack?.slice(-1200)||e);process.exitCode=1});
