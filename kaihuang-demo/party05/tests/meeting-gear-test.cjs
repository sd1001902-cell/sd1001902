'use strict';
// 两阵营、三个团本与两档难度，使用内存存档走集合石的实际选人和入场流程。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
function check(){
  loadGame();
  const meeting=(id,heroic=true)=>{
    const q={drafts:{},preferred:{},faces:new Map(),heroic};
    MEET.roster(q,id,0);
    return q;
  };
  const gear=m=>khGuildOutfit(m,40);
  const combat=m=>khGuildOutfit(m,40,false,true);
  const band=m=>gear(m).il>=50?2:gear(m).il>=44?1:0;
  function inspect(q){
    const list=q.pool,counts=[0,0,0];
    assert.equal(list.length,CLS_ALL.length*6);
    assert.equal(new Set(list.map(m=>m.n)).size,list.length);
    for(const m of list){
      const {il,eq}=gear(m);
      counts[band(m)]++;
      assert.equal(khGuildIl(eq),il);
      if(m.raidTier){
        assert.equal(m.raidTier,band(m));
        for(const slot of SLOTS){
          const it=ITEM[eq[slot]];
          assert(it&&!it.legend&&!it.heroic&&khCanSlot({cls:m.c,lv:40,eq},it,slot),slot+' '+eq[slot]);
        }
        const effect=khGuildEffect(m,40,eq,'dps');
        assert(effect.pow>0&&effect.hp>0);
      }
    }
    assert.equal(list.filter(m=>m.raidTier===2).length,CLS_ALL.length,'每个职业应有一位 50+ 旅人');
    assert(counts[2]>=6&&counts[1]>=6&&counts[0]>=6);
    for(const cls of CLS_ALL)assert.deepEqual(new Set(list.filter(m=>m.c===cls).map(band)),new Set([0,1,2]));
    for(const key of ['', 'tank','heal','dps',...CLS_ALL]){
      q.cls=CLS_ALL.includes(key)?key:'';q.filter=q.cls?'':key;
      MEET.page(q,0,true);
      const sorted=MEET.candidates(q);
      assert.equal(new Set(sorted.map(m=>m.n)).size,sorted.length);
      if(!key||key==='dps')assert.equal(new Set(q.rows.map(m=>m.c)).size,5);
      assert.deepEqual(new Set(q.rows.map(band)),new Set([0,1,2]),key+' 首屏缺少梯度');
      q.paint=[];const html=MEET.recruit(q);
      for(const m of q.rows)assert(html.includes('>'+combat(m).il+'</b>'));
    }
    return counts;
  }
  let runs=0,repeats=0;
  for(const fac of ['star','seal']){
    const ch=newChar(fac,FAC[fac].races[0],'mage',fac==='seal'?'青羽':'夜星');
    ch.lv=40;addChar(ch);socWorld();
    const size=SAVE.soc.P.length,met=new Map();
    for(const id of DG_LIST){
      if(!DUNGEON[id].raid){
        assert(!meeting(id,false).pool.some(m=>m.raidTier));continue;
      }
      for(const heroic of [false,true]){
        const q=meeting(id,heroic);
        const counts=inspect(q);
        if(!runs++)console.log('首批装等 <44、44–49.9、50+',counts,q.pool.filter(m=>band(m)===2).map(m=>gear(m).il));
        const names=new Set(q.pool.filter(m=>m.src==='gen').map(m=>m.n));
        MEET.pool(q,true);inspect(q);
        assert(!q.pool.some(m=>names.has(m.n)));
        for(const m of q.pool.filter(m=>m.src==='gen')){
          const key=khCrewKey(m.n,m.c,m.r);
          if(met.has(key)){assert.deepEqual(gear(m),met.get(key));repeats++}
          met.set(key,gear(m));
        }
      }
    }
    assert.equal(SAVE.soc.P.length,size);assert(!CH.khCrewGear);
  }
  assert(repeats>0);
  const q=meeting('youdu'),selected=[];
  for(const role of ['tank','heal','dps']){
    const i=q.S.findIndex((s,i)=>s.r===role&&!q.B[i]);
    MEET.selectRow(q,i);
    const m=MEET.candidates(q).find(v=>v.raidTier===2);
    selected.push([m,gear(m)]);
    MEET.choose(q,m);MEET.invite(q);
    assert.equal(q.B[i].n,m.n);
  }
  MEET.fill(q);assert(MEET.save(q,true));
  function reload(){
    khCheckImport(JSON.parse(khReadDisk()));loadGame();
    for(const [m,kit] of selected)assert.deepEqual(gear(CH.meetStone['10_0'].find(p=>p?.n===m.n)),kit);
  }
  reload();
  const saved=JSON.stringify(CH.meetStone);
  assert(!meeting('ruins',false).pool.some(m=>m.raidTier));
  const full=meeting('night');
  MEET.pool(full,true);
  assert.equal(JSON.stringify(CH.meetStone),saved);
  assert(MEET.candidates({...full,filter:'',cls:''}).filter(m=>band(m)===2).length>=6);
  function enter(id){
    const g=newDungeon(charStats(CH),id,4500,{heroic:true,from:0,done:[]});
    assert(meetApply(g));tickG(g);
    for(const [m,kit] of selected){
      const u=g.party.find(b=>b.name===m.n);
      const actual=combat(m);
      assert.equal(u.il,actual.il);assert.deepEqual(heroEq(u),actual.eq);
      khGuildBind(u);assert.equal(u.il,actual.il);
      const p=khRelFighter(g,u,true);
      assert.deepEqual(p.kit.eq,kit.eq);
    }
  }
  enter('youdu');assert(saveGame());reload();
  const [m,kit]=selected[0],owner=khCrewHost(CH,m.n,m.c,m.r);
  owner.kit.eq.head=kit.eq.head='set3_'+m.c+'_head';kit.il=khGuildIl(kit.eq);
  assert(saveGame());reload();enter('tianqing');
  // 尚未参战就从候选面板邀请入会，也应保留本人所穿的装备。
  guildNew(CH,'同行会',0,0);
  const fresh=meeting('night'),guest=fresh.pool.find(p=>p.raidTier===2);
  const look=gear(guest);
  const result=khInviteCommit({...guest,...look,lv:40},'invite',fresh);
  assert(result.ok,result.note);assert.deepEqual(result.p.kit.eq,look.eq);
  assert(saveGame());reload();
  console.log('通过 ·',runs,'组团本及换批，三职责、七职业、固定队重登和独立换装、入会。');
}
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,pool,candidates,page,save,invite,choose,selectRow,recruit'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();
