'use strict';
// node tests/land-progress-test.cjs [index.html]
// 独立 VM，只把本地存储替换为内存。固定成员的击杀经 kill 触发，通关另由 land-route 覆盖。
const {readFileSync}=require('node:fs'),{join}=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>readFileSync(join(__dirname,'..','src',name),'utf8');
const expand=name=>read(name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const raw=process.argv[2]?readFileSync(process.argv[2],'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
function trial(){
  sceneRaidMap=()=>{};
  popup=(title,html,buttons)=>buttons[0].fn();
  loadGame();
  const create=()=>{const c=newChar('seal','human','hunter','试炼者');c.lv=40;c.qd.q11=1;c.dg.t_taotie=1;c.dg.tq_gonggong=1;return c};
  const drops=Object.values(ITEM).filter(it=>it.id.startsWith('kh_patrol_'));
  assert.equal(drops.length,40);
  for(const cls of CLS_LIST)for(const it of drops){
    const c=newChar('seal',BOT_RACE.seal[cls],cls,'换装测试');
    c.lv=39;c.eq={};c.bag=[it.id];assert(!mayEquip(c,it));
    c.lv=40;
    const before=charStats(c);
    assert(khCanSlot(c,it,it.slot)&&equip(c,0,it.slot),cls+' '+it.id);
    const after=charStats(c);
    assert.equal(c.eq[it.slot],it.id);
    assert.equal(Object.keys(it.green).length,2);
    assert(after.power>before.power);
    for(const [rating,value] of Object.entries(it.green)){
      assert(KH_GREEN_N[rating]&&value>0);
      assert.equal(after.sec.rating[rating],value);
      assert(after.sec[rating]>before.sec[rating],it.id+' '+rating);
      if(it.heroic)assert(value>ITEM[it.baseId].green[rating],it.id+' 同款词条没有提升 '+rating);
    }
    if(it.slot==='ring'||it.slot==='trinket')assert(!khCanSlot(c,ITEM[khHeroItemId(it.id)],it.slot+'2'));
  }
  // 任何装备组合都不下调基础面板，跨过折点后升级仍有收益。
  for(const dgId of ['youdu','tianqing'])for(const heroic of [false,true]){
    const g={dgId,heroic,landForces:{}};
    for(const raw of [1,1.12,1.37,1.66,2.25]){
      let previous=0;
      for(let n=400;n<=1500;n++){
        const pow=n/100,u={pow,khRaidPower:raw},scale=khMarchPower(g,u),output=pow*scale;
        assert(output>previous&&scale>=1/raw&&scale<=1);
        assert.equal(khMarchPower({dgId,heroic},u),1);
        previous=output
      }
    }
  }
  for(const dgId of ['youdu','tianqing'])for(const heroic of [false,true]){
    const g={dgId,heroic,landForces:{}},target={landKey:'elite1-0'};
    const ref=KH_RAID_GEAR[dgId][1]+(heroic?4:0);
    for(const il of [ref-2,ref,ref+3,ref+7,ref+12]){
      const raw=khRaidGrowth(dgId,il).power;
      let previous=0;
      for(let n=40;n<=160;n++){
        const pow=n/10,u={pow,il,khRaidPower:raw,sec:{crit:.3,haste:.18}};
        const scale=khMarchPower(g,u,target);
        assert.equal(khMarchPower(g,u,{kind:'boss'}),khMarchPower(g,u));
        assert.equal(khMarchPower({},u,target),1);
        assert(pow*scale>previous&&scale<=1&&scale+1e-9>=khGearK(ref)/khGearK(Math.max(il,ref))/raw);
        if(raw===1)assert.equal(scale,1);
        previous=pow*scale
      }
    }
  }
  const open=(ch,dg,h=false)=>newDungeon(charStats(ch),dg,397,{heroic:h,landOwner:ch,done:raidWeek(ch,h).done.slice(),khLandVisit:raidWeek(ch,h).khLandVisit?.[dg]});
  const slay=(g,u)=>{assert(u?.alive);kill(g,u,g.player);khLandSaveMarch(g)};
  const living=g=>g.landForces.post.flatMap(v=>v.team).filter(u=>u.alive);
  const regular=g=>living(g).filter(u=>!u.landElite);
  assert(addChar(create()));
  const both=['youdu','tianqing'];
  for(const dg of both){
    const choices=MEET.overlay({id:dg,modal:'marchPace',heroic:false});
    assert.match(choices,/谨慎/);assert.match(choices,/✓ 标准/);assert.match(choices,/激进/);
    assert(!khMarchSet(CH,dg,'unknown'));
    enterDungeon(dg);
    assert(G.landForces&&G.opts.landLive&&G.landPace==='standard');
    assert(khMarchSet(CH,dg,'bold',G));assert(khMarchSet(CH,dg,'careful',G));
    const original=G,first=regular(G)[0],total=living(G).length,before=CH.kills;
    slay(G,first);assert.equal(CH.kills,before+1);
    const paid=CH.gold;
    metaEvents();assert.equal(CH.gold,paid);
    kill(G,first,G.player);khLandSaveMarch(G);assert.equal(CH.gold,paid);
    for(const u of regular(G).slice(0,5))slay(G,u);
    assert(CH.bag.includes('kh_patrol_'+dg+'_6'));
    G.state='wipe';raidRespawn(G);
    assert.equal(living(G).length,total-6);
    assert.equal(CH.raid.khMarch[dg].dead.length,6);
    G=null;loadGame();enterDungeon(dg);
    assert.notEqual(G,original);assert.equal(G.landPace,'careful');
    assert.equal(living(G).length,total-6);
    const old=CH.gold;slay(original,regular(original)[0]);assert.equal(CH.gold,old);
    assert(khCheckImport(JSON.parse(khSerialize(SAVE))));
    G=null;
  }
  // 只重置普通幽都，另一本和英雄周进度须保持原样，已得物品不回收。
  for(const dg of both){
    const game=open(CH,dg,true);slay(game,regular(game)[0]);
    for(const hard of [false,true])raidWeek(CH,hard).done.push(raidBosses(dg)[0]);
  }
  const preserve=JSON.stringify(CH.khHeroWeek),other=JSON.stringify(CH.raid.khMarch.tianqing),bag=CH.bag.slice();
  const reset=khRaidResetPreview(SAVE,CH,weekKey(Date.now()),()=>true);
  assert(reset.confirm('youdu:0').message);
  assert(!CH.raid.khMarch.youdu);
  assert.equal(JSON.stringify(CH.raid.khMarch.tianqing),other);
  assert.equal(JSON.stringify(CH.khHeroWeek),preserve);
  assert.deepEqual(CH.bag,bag);
  assert(khCheckImport(JSON.parse(khSerialize(SAVE))));
  const wire=JSON.parse(khSerialize(SAVE));
  wire.chars[wire.cur].raid.khMarch.tianqing.dead.push('bad-member');
  assert.throws(()=>khCheckImport(wire));
  const hero=create();
  for(const dg of both)for(const h of [false,true]){
    const local=open(hero,dg,h),old=open(hero,dg,h);
    const elites=living(local).filter(u=>u.landElite);
    assert.equal(elites.length,6);
    for(const u of elites){
      const id='kh_patrol_'+dg+'_'+(Number(u.landElite)-1)+(h?'_hero':'');
      slay(local,u);
      assert.equal(hero.bag.filter(v=>v===id).length,1);assert.equal(ITEM[id].q,3);
    }
    const balance=hero.gold;slay(old,regular(old)[0]);assert.equal(hero.gold,balance);
    assert.equal(raidWeek(hero,h).khMarch[dg].elite.length,6);
    assert(!living(open(hero,dg,h)).some(u=>u.landElite));
    const full=create();full.bag=Array(khBagCap(full)).fill(drops[0].id);
    const depot=open(full,dg,h);slay(depot,living(depot).find(u=>u.landElite));
    const row=full.khStash.find(x=>x.id.startsWith('kh_patrol_'));
    full.bag.pop();assert(khStashTake(full,row));assert(!khStashTake(full,row));
    assert.equal(full.bag.at(-1),row.id);
  }
  const stale=open(hero,both[0]),gold=hero.gold;
  clock.now+=86400000;
  slay(stale,regular(stale)[0]);assert.equal(hero.gold,gold);
  for(const dg of both)for(const h of [false,true]){
    const fresh=open(hero,dg,h);
    assert.equal(fresh.landProgress.dead.size,0);assert.equal(fresh.landProgress.elite.size,0);
    assert.equal(living(fresh).filter(u=>u.landElite).length,6);
  }
  console.log('通过 · 两本实战入口、40 件装备 × 6 职业、双难度、六精英、满包待领、重整、断线、跨周、过期战局及导入');
}
const disk=new Map(),clock={now:new Date(2027,0,3,23,59).getTime()};
const env={assert,console,clock,Date:class extends Date{
  constructor(...a){super(...(a.length?a:[clock.now]))}
  static now(){return clock.now}
},window:{addEventListener(){}},setInterval(){},performance:{now:()=>0},
document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
const body=raw.replace('return {open,apply,replace,chatSlots};','return {open,apply,replace,chatSlots,overlay};');
vm.runInNewContext(body.replace('/* party05-end */',()=> '('+trial+')();'),env,{timeout:30000});
