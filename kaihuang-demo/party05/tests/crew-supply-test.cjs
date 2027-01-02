'use strict';
// node tests/crew-supply-test.cjs index.html。补给这一摊（用户 2027-01-02 定）：队友开打前吃自己的、血低喝红药、摆席、敲鼓；
// 战鼓打着能敲、一支队伍十分钟一次；大宴和自己的饭不抢一格；药鼎管全队；小圆圈和地上的东西有据可画。只用内存档。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  let now=1798819200000;
  Date.now=()=>now;Math.random=MRND=mkRng(4417);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','mage','备战');ch.lv=40;ch.qd={q1:1,q11:1};ch.eq=khGuildStarter({c:'mage'},40);ch.gold=5000;
  for(const d of ['youdu','tianqing','night'])for(const k of raidBosses(d))ch.dg[k]=1;
  assert(addChar(ch));socWorld();
  const market=khEco.get('market'),c=khEco.get('craft'),W=SAVE.soc;
  assert(await market.prepare(),'集市账本');
  const seat=socialParty;
  socialParty=g=>{
    seat(g);const used=new Set();
    for(const u of g.party)if(u.kind==='bot'){
      const i=W.P.findIndex((p,k)=>p.c===u.cls&&!used.has(k)&&khGuildPerson(k,p.n,p.c)===p&&socLv(W,p,socNow())>=LV_CAP);
      if(i<0)continue;
      used.add(i);const p=W.P[i];u.soc=i;u.name=p.n;u.race=p.r;khGuildBind(u)
    }
  };
  enterDungeon('youdu');const g=G,P=g.player,mates=g.party.filter(u=>u!==P);
  assert(g.raid&&mates.length===9);
  const pack=u=>market.resident(u.soc),give=(u,stock)=>assert(market.adjustResident(SAVE,u.soc,{stock}));
  const empty=u=>{const s=pack(u).stock,o={};for(const k in s)o[k]=-s[k];if(Object.keys(o).length)give(u,o)};
  for(const u of mates)empty(u);
  const known=mates.filter(u=>khRelFighter(g,u,false));assert.equal(known.length,9,'队友都是有档案的人');
  // ---- 红药：血低才喝，45 秒一瓶，钱从自己兜里出
  const care=(n=1)=>{for(let i=0;i<n;i++)c.crewTick(g,.4)};
  care();for(const u of mates)assert.equal(u.pot,20);
  // 谁在打架看怪，不看队友身上的标记：真打起来队友的 combat 一直是空的
  const grunt=g.units.find(e=>e.team===1&&e.kind!=='boss'&&e.alive);
  const hurt=mates[2],purse=pack(hurt).gold;
  hurt.hp=Math.round(hurt.hpMax*.3);care(3);assert.equal(hurt.pot,20,'没打起来不喝');grunt.combat=true;hurt.hp=Math.round(hurt.hpMax*.4);care(3);assert.equal(hurt.pot,20,'四成血不喝');
  hurt.hp=Math.round(hurt.hpMax*.3);care();assert.equal(hurt.pot,19);assert(hurt.hp>=hurt.hpMax*.6);assert.equal(hurt.potCd,45);
  hurt.hp=Math.round(hurt.hpMax*.3);care(3);assert.equal(hurt.pot,19,'冷却里不喝');
  grunt.combat=false;hurt.hp=hurt.hpMax;
  // ---- 开打前：附近有首领、没人在打，才吃。各吃各的，一格一样，从库存里扣
  const role=r=>mates.find(u=>roleOf(u)===r),tank=role('tank'),heal=role('heal'),near=mates.find(u=>roleOf(u)==='dps'&&CLS[u.cls].auto?.melee),far=mates.find(u=>roleOf(u)==='dps'&&!CLS[u.cls].auto?.melee);
  assert(tank&&heal&&far);
  const all={cold4:1,roast3:1,steam3:1,sashimi2:1,sun4:1,edge1:1,guard4:1,scale4:1,aid4:1};
  for(const u of [tank,heal,near,far])if(u)give(u,all);
  const b=g.bossU.find(u=>u.alive);
  for(const e of g.units)if(e.team===1&&e.kind!=='boss')e.alive=false;
  const put=d=>{for(const [i,u] of g.party.entries()){u.x=u.px=b.x-d+(i%3)*30;u.y=u.py=b.y+(i%4)*20}};
  put(3000);g.ev.length=0;care(10);assert(!far.khMeal,'离首领还远不吃');
  put(600);care(10);
  const ids=u=>Object.values(u.khMeal||{}).map(f=>f.id).sort().join();
  assert.equal(ids(far),'aid4,cold4,sun4');assert.equal(ids(tank),'aid4,guard4,sashimi2,sun4');assert.equal(ids(heal),'aid4,steam3');
  if(near)assert.equal(ids(near),'aid4,roast3,sun4');
  assert.equal(pack(far).stock.cold4,undefined);assert.equal(pack(far).stock.roast3,1,'没吃的还在');
  assert.equal(pack(hurt).gold,purse-8,'喝掉一瓶付 8 金');
  const fed=g.ev.find(e=>e.k==='khFed');assert(fed&&fed.ids.includes(far.id));
  // 效果和真人走同一个数：冷盘站定三秒 +4%，刃油斩杀 +7%，烤鱼背后 +5%，护板一次
  assert.equal(khCraftBonus(g,far,'still'),.04);assert.equal(khCraftBonus(g,far,'execute'),.07);assert.equal(khCraftBonus(g,tank,'crit'),.02);assert.equal(khCraftBonus(g,heal,'rescue'),.06);
  assert.equal(khCraftBonus(g,mates.find(u=>!u.khMeal),'execute'),0);
  const foe={...b,hp:b.hpMax*.1};far.khCraftStill=0;const plain=heroMul(g,far,foe,{});far.khCraftStill=3;far.moving=0;
  assert(Math.abs(heroMul(g,far,foe,{})/plain-1.04)<1e-9);
  assert(khCraftTrigger(g,tank,'guard4'));assert(!khCraftTrigger(g,tank,'guard4'),'护板一次就没');
  const ate=JSON.stringify(pack(far).stock);care(40);assert.equal(JSON.stringify(pack(far).stock),ate,'没到点不重吃');
  now+=21*60000;give(far,{cold4:1});g.t+=10;care(10);assert.equal(pack(far).stock.cold4,undefined,'二十分钟到了再吃一份');
  // ---- 摆席、架药鼎
  assert(!ch.khEco?.gather?.work);
  give(near||tank,{banquet4:1});give(heal,{pot4:1});g.t+=10;g.ev.length=0;care(10);
  const w=()=>ch.khEco.gather.work;
  assert.equal(w().buffs['宴席'].id,'banquet4');assert.equal(pack(near||tank).stock.banquet4,undefined);
  assert.deepEqual(g.ev.filter(e=>e.k==='khLaid').map(e=>e.id).sort(),['banquet4','pot4']);
  for(const u of g.party)assert(khCraftBonus(g,u,'power')>=.03-1e-9,'全队都吃到');
  assert.deepEqual(c.camped(g).map(o=>o.id).sort(),['banquet4','pot4']);
  // 药鼎全队十人每人一次
  let saved=0;for(const u of g.party)u.hp=u.hpMax*.1;
  for(let i=0;i<12;i++)c.tick(g,P,.6);
  for(const u of g.party)if(u.hp>u.hpMax*.2)saved++;
  assert.equal(saved,10,'十个人都有一次');for(const u of g.party)u.hp=u.hpMax;
  // ---- 大宴和自己的饭不顶，吃了什么都有小圆圈
  assert(khEco.tx(ch,d=>['cold4','sun4','drum4','dawn4'].every(id=>c.changeStock(d,id,2))&&c.changeStock(d,'membrane4',3)));
  const use=id=>{const q=c.inspect(ch,id);assert(c.act(ch,{kind:'use',id,seq:q.seq,replace:q.replace}),id+' '+q.useReason)};
  use('cold4');use('sun4');assert.equal(w().buffs['宴席'].id,'banquet4','冷盘没顶掉大宴');assert.equal(khCraftBonus(g,P,'still'),.04);
  assert.deepEqual(c.badges(g,P).map(e=>e.id),['banquet4','cold4','sun4']);
  const mine=stCollect(g,P,'me').filter(e=>e.craft);assert.equal(mine.length,3);assert(mine.every(e=>e.t>0&&e.T>=e.t&&e.soon===60));
  // 旧档里大宴占着「餐食」那格，照样读得进来、算得上
  const old=JSON.parse(khReadDisk());old.chars[old.cur].khEco.gather.work.buffs={餐食:{id:'banquet4',start:now-60000}};khCheckImport(old);
  // ---- 战鼓：首领打着也能敲，全队读条、公共冷却、平砍都快两成半，十分钟一次
  use('drum4');b.combat=true;
  const pace=new Map(g.party.map(u=>[u,khPace(g,u)])),faces=w().kit.faces;
  assert.equal(c.drumWhy(ch),'');assert(c.beat(ch));assert.equal(w().kit.faces,faces-1);
  for(const u of g.party)assert(Math.abs(pace.get(u)/khPace(g,u)-1-KH_DRUM.haste)<1e-9,u.name);
  assert(g.ev.some(e=>e.k==='khDrum'&&e.u===P.id&&e.n===10));
  const cell=stCollect(g,P,'me').find(e=>e.k==='khDrum');assert(khCoreCell(cell)&&cell.value==='30秒','剩余时间在核心那一条');
  assert(!c.beat(ch));assert(/10 分钟/.test(c.drumWhy(ch)),c.drumWhy(ch));
  P.sk=P.sk.slice();P.target=b.id;P.cast=null;P.gcd=0;P.cds={};P.res=P.resMax;P.mx=P.my=0;b.x=P.x+200;b.y=P.y;
  const cast=()=>{P.cast=null;P.gcd=0;P.cds={};P.res=P.resMax;assert.equal(castSk(g,P,'m_bolt'),'ok');return [P.cast?.dur||0,P.gcd]};
  const fast=cast();rmBuff(P,'khDrum');const slow=cast();
  for(const i of [0,1])assert(Math.abs(slow[i]/fast[i]-1.25)<1e-9,'读条和公共冷却都快 '+slow+' '+fast);
  // ---- 队友的鼓：真人敲过，队友也得等满十分钟。首领三成血才敲，留爆发就不敲
  for(const u of g.party)rmBuff(u,'khDrum');
  const owner=far,row=SAVE.khMarket.people[owner.soc];row.kits=[...new Set([...row.kits,'drum4'])];give(owner,{membrane4:1});
  assert(khEco.tx(ch,d=>{const k=d.gather.work.kit;delete k.drum4;delete k.faces;delete k.beat;d.gather.work.seq++;return true}));
  const beaten=()=>!!hasBuff(P,'khDrum');
  b.hp=b.hpMax*.2;care(4);assert(!beaten(),'还在歇');now+=600000;
  b.hp=b.hpMax*.5;care(4);assert(!beaten(),'半血不敲');
  g.khOrder={offense:{key:'hold',end:g.t+30}};b.hp=b.hpMax*.2;care(4);assert(!beaten(),'留爆发不敲');
  g.khOrder={offense:{key:'burst',end:g.t+6}};b.hp=b.hpMax*.9;care(4);assert(beaten(),'喊爆发就敲');
  assert.equal(pack(owner).stock.membrane4,undefined,'用掉自己的一面');
  assert(c.drumWait(ch)>599000,'真人也得等');
  // 画一遍，不报错
  CX.getTransform=()=>({a:1,b:0,c:0,d:1,e:0,f:0});
  const create=document.createElement;document.createElement=tag=>{const el=create(tag);if(tag==='canvas')el.getContext('2d').getTransform=CX.getTransform;return el};
  g.bar=ch.bar;SCREEN='play';hudLayout();drawHud(CX,g);khEco.get('camp').draw(CX,g);
  // 委托不收大件
  for(const job of Object.keys(c.jobs))for(let t=1;t<=4;t++)for(let d=0;d<30;d++){
    const r=c.recipes[c.order(job,t,now+d*86400000).id];assert(!['常备','背包','维修'].includes(r.slot),r.name)
  }
  // ---- 老存档的厨师被旧规矩压着，头一次结算补齐手艺，只补一回，不送钱不送货
  G=null;
  const cooks=()=>SAVE.khMarket.people.filter(p=>p.job==='cook'),mid=()=>cooks().map(p=>p.xp).sort((a,b)=>a-b)[cooks().length>>1];
  assert(mid()>40,'新开的世界厨师本来就练得上来 '+mid());
  for(const p of cooks()){p.xp=12;p.learned=[]}
  assert(saveGame());now+=7*3600000;assert(await market.prepare());
  const grown=mid(),peers=SAVE.khMarket.people.filter(p=>p.job==='alchemy').map(p=>p.xp).sort((a,b)=>a-b);
  assert(grown>peers[peers.length>>1]*.6&&grown<=peers[peers.length>>1]*1.1,'补到跟炼金师差不多 '+grown);
  assert(cooks().filter(p=>p.learned.includes('banquet4')).length>=3,'有人会做大宴了');assert(market.validWorld(SAVE));
  now+=6*3600000;assert(await market.prepare());assert(mid()-grown<40,'不会再补第二回');
  console.log('通过 · 队友红药、各吃各的、扣库存不重吃、摆席和十人药鼎、大宴不顶饭、战鼓战中可敲十分钟一次、队友接力、委托不收大件、老档厨师补课')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
