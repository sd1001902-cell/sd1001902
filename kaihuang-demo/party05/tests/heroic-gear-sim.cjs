'use strict';
// node tests/heroic-gear-sim.cjs index.html [--full]
// 每场从满状态单独接敌，不写档。固定刺客及内核队友，只换装备，不推算真人胜率。
const {readFileSync}=require('node:fs');
const vm=require('node:vm'), assert=require('node:assert/strict');
const manor=require('./night-manor-test.cjs'),chapel=require('./night-chapel-test.cjs');
function simulate(full,nightOnly,normal){

  function outfit(key){
    const ch=newChar('seal','human','rogue','试炼');
    ch.lv=40;
    for(const branch of [1,botSub(ch.cls,1)])for(const talent of TREE.rogue[branch].t){
      for(let n=0;n<talent.max;n++)if(!talAdd(ch,talent.id))break;
    }
    const tier=+key[1];
    const pieces=[
      {weapon:'tg3_dagger',head:'tg3_head2',shoulder:'k6_tg_jiufeng_shoulder_1',chest:'tg1_chest2',
        hands:'tg2_hands2',legs:'tg2_legs2',feet:'tg1_feet2',neck:'k6_tg_dashe_neck_0',back:'k6_tg_longchi_back_0',
        wrist:'k6_tg_dashe_wrist_1',ring:'tg1_ring',ring2:'rare6_tg_longchi',trinket:'tg2_trk',trinket2:'rare6_tg_jiufeng'},
      {wrist:'k6_t_yong_wrist_1',neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',ring2:'r4_ring',trinket2:'r4_trk'},
      {wrist:'k6_tq_chiyou_wrist_1',neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chiyou_back_0',ring2:'q8_ring',trinket2:'q8_trk'},
      {weapon:'khlegend_rogue_57',trinket:'nt_dragon_trinket',trinket2:'nt_rider_trinket',ring2:'rare6_nt_king',
        back:'nt_dragon_back',neck:'nt_dragon_neck',wrist:'nt_dragon_wrist'+CLS.rogue.at}
    ][tier];
    ch.eq={};
    for(const slot of SLOTS){
      const base=pieces[slot]||'set'+tier+'_rogue_'+slot;
      // 混装不预支英雄黑龙的掉落。
      const id=key==='H3'&&ITEM[base].from!=='nt_dragon'?khHeroItemId(base):base;
      assert(khCanSlot(ch,ITEM[id],slot),id);
      ch.eq[slot]=id;
    }
    if(tier)assert.equal(khSetCount(ch,tier),6);
    return ch;
  }
  function fight(ch,dg,boss,seed){
    const order=raidBosses(dg);
    const g=newDungeon(charStats(ch),dg,seed,{heroic:!normal,from:0,done:order.slice(0,order.indexOf(boss))});
    const p=g.player,b=g.bossU.find(u=>u.mob===boss);
    // 跳过进场路上的小怪，保留首领召唤、转阶段和强制移动。
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    g.party.forEach((u,i)=>{
      u.x=u.px=b.x+(i%5-2)*60;
      u.y=u.py=b.y+120+Math.floor(i/5)*45;
    });
    p.target=b.id;g.input.pull=1;
    let opens=0,tries=0;
    while(g.t<540 && g.state==='play' && b.alive){
      if(p.alive && b.combat){
        // 正在引狼和对线时不让模拟操作者自动影步回首领脚下。真实玩家仍可自己用位移。
        if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
        botAI(g,p,TICK);
        const n=g.night,j=n?.cast;
        if(n){
          let m=j?.marks.find(v=>!v.done && v.by===p.id);
          if(j?.kind==='breath')m=j.walls.find(v=>(v.x<b.x)===(p.x<b.x));
          if(j){
            if(j.kind==='coffin'||j.kind==='witch')ntManorGuide(g,b,n,j);
            if(j.kind==='horse'||j.kind==='note')ntChapelGuide(g,b,n,j);
            if(j.kind==='king'&&!j.lock&&g.t-j.t0>.55&&g.t>(j.nextTap||0)){
              const cut=j.signs.indexOf('斩'),king=j.pieces.indexOf(b.id);
              const pair=king!==cut?[king,cut]:[j.pieces.indexOf(0),j.signs.indexOf('渊')];
              ntEncounterTap(g,ntEdictRect(j,pair[+(j.picked!==-1)]));
              j.nextTap=g.t+.34;
            }
            if(j.kind==='scale'&&!j.fire&&Math.abs(ntAim(g,j)-j.aim)<.085)
              ntEncounterTap(g,{x:LW*.5,y:LH*.5+64});
          }
          if(m){
            if(dist(p,m)>m.r*(j.kind==='wing'?.29:.65))moveTo(p,m.x,m.y,5);
            else p.mx=p.my=0;
          }else if(n.stage===2){
            const side=n.split[1].includes(p.id)?-1:1;
            if((p.x-b.x)*side<40){p.mx=side;p.my=0}
          }
          if(g.tick%30===0)g.input.press.push(0);
        }
        // 使用实际技能键，黑龙进入分队后预留末段爆发。
        if(g.t-b.combatT>1 && !(p.cds[p.sk[SK_SLOTS]]>0) &&
           (boss!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))
          g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
      }
      const before=g.khBurst;
      tickG(g);
      if(!before&&g.khBurst)opens++;
      if(g.night)tries=Math.max(tries,g.night.won);
      g.ev.length=0;
    }
    assert(b.combatT>0 && p.dmg>0 && g.t<540,'未正常接战或未结算 '+boss);
    return {boss,seed,opens,tries,reason:g.night?.reason||g.night?.failure||'',remaining:+(Math.max(0,b.hp)*100/b.hpMax).toFixed(2),win:!b.alive,seconds:+(g.t-b.combatT).toFixed(1),expired:!!g.khDuty?.rage?.expired};
  }
  const report=[];
  const groups=nightOnly?{night:normal?['T2','T3']:['T2','T3','H3']}:{youdu:['T0','T1'],tianqing:['T1','T2'],night:['T2','T3','H3']};
  for(const [dg,keys] of Object.entries(groups))for(const key of keys){
    const ch=outfit(key),tests=[];
    for(const seed of full?[45119,47030,48941]:[45119]){
      for(const b of full?raidBosses(dg):raidBosses(dg).slice(-1))tests.push(fight(ch,dg,b,seed));
    }
    report.push({dg,key,il:charStats(ch).gear.il,tests});
  }
  return report;
}
const raw=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={assert,Math:math,Date:class extends Date{static now(){return 1788015100000}},
  window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> manor+'\n'+chapel+'\nglobalThis.simulate='+simulate),env,{timeout:30000});
const rows=env.simulate(process.argv.includes('--full'),process.argv.includes('--night'),process.argv.includes('--normal'));
for(const r of rows){
  console.log(r.dg,r.key,r.il,'击败',r.tests.filter(t=>t.win).length+'/'+r.tests.length,'超时',r.tests.filter(t=>t.expired).length);
  if(process.argv.includes('--details'))console.log(JSON.stringify(r));
}
