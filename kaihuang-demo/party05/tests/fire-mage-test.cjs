'use strict';
// node tests/fire-mage-test.cjs [index.html]。临时火法按天倾墟及更早的掉落配装。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
function run(){
  const close=(a,b)=>check.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
  const ch=Object.assign(newChar('seal','human','mage','燃心'),{lv:40,eq:{}});
  close(charStats(ch).crit,.05);
  for(const t of TREE.mage[0].t)for(let i=0;i<t.max;i++)talAdd(ch,t.id);
  check.equal(ch.tal.m12,2);check.equal(ch.tal.m15,3);check.equal(ch.tal.m1a,3);
  close(charStats(ch).crit,.09);
  const set={};
  for(const slot of KH_WEAVE_PARTS.filter(Boolean))set[slot]='set2_mage_'+slot;
  const ordinary={weapon:'q5_staff',neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chen_back_0',
    wrist:'k6_tq_chiyou_wrist_0',ring:'q8_ring',ring2:'set2_mage_ring',trinket:'q8_trk',trinket2:'set2_mage_trinket'};
  const critical={weapon:'q5_staff',neck:'k6_tq_ge_neck_0',back:'k6_t_yong_back_0',
    wrist:'g_cloth_wrist_17',ring:'r4_ring',ring2:'q3_ring',trinket:'rare6_tq_zhurong',trinket2:'q5_trk'};
  const rare={...critical,neck:'rare6_tg_dashe',back:'rare6_bifang',trinket:'rare6_tq_gonggong',trinket2:'rare6_t_lei'};
  const pool=new Set();
  for(const boss in KH_LOOT_RULE){
    if(boss.startsWith('nt_'))continue;
    const {base,sets,rares}=khLootInfo(boss,null,'mage');
    for(const {id,p} of [...base,...sets,...rares])if(p>0)pool.add(id);
  }
  for(let t=0;t<=TIER_MAX;t++)pool.add(greenFor('mage','wrist',t));
  // 装备点数和最终面板分别校验。固定暴击、灵光和焚炽都不进绿字分段。
  for(const [extra,points,panel] of [[{},10,.1295],[ordinary,75,.254375],[critical,127,.344075],[rare,113,.369925]]){
    ch.eq={};
    for(const [slot,id] of Object.entries({...set,...extra})){
      check.ok(pool.has(id)&&khCanSlot(ch,ITEM[id],slot),id);
      ch.eq[slot]=id;
    }
    check.equal(khSetCount(ch,2),6);
    const ps=charStats(ch);
    check.equal(ps.sec.rating.crit,points);
    close(ps.crit,panel);
    const g=newDungeon(ps,'ruins',123,{}),u=g.player,e=g.units.find(x=>x.team);
    const chance=()=>critChance(g,u,e,{khFrom:'m_bolt'});
    close(chance(),panel);
    check.equal(castSk(g,u,'m_wit'),'unknown');
    khBurstTick(g,true);
    check.equal(g.pb.m_wit,600);
    close(chance(),panel+.03);
    const ally=g.party.find(x=>x!==u);
    close(critChance(g,ally,e,{}),ally.crit+.03);
    e.hpMax=1000000;e.hp=300000;
    close(chance(),panel+.03);
    e.hp--;
    close(chance(),panel+.03+.21);
    g.pb.m_wit=0;
    close(chance(),panel+.21);
    console.log('人类火法 T2',points,'点，面板',khStatPct(panel),'灵光',khStatPct(panel+.03));
  }
  // 用同一随机值连打两发炎弹。首发未暴击，第二发因薪火提高 3 个百分点而暴击并清层。
  const g=newDungeon(charStats(ch),'ruins',321,{}),u=g.player,e=g.units.find(x=>x.team);
  e.hp=e.hpMax=1000000;
  u.target=e.id;u.x=u.px=e.x;u.y=u.py=e.y+180;
  g.rnd=()=>u.crit+.03+.015; // 灵光被动常驻。
  for(const [from,to] of [[0,1],[1,0]]){
    check.equal(castSk(g,u,'m_bolt'),'ok');
    for(let i=0;i<120&&(u.t2s.kin||0)===from;i++)tickG(g);
    check.equal(u.t2s.kin,to);
    close(u.crit,.369925);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')()'),{filename:file}).runInNewContext({
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  window:{addEventListener(){}},setInterval(){},check:assert,console
},{timeout:30000});
console.log('通过 · T2 火法配装、固定暴击特效、燃心、薪火、焚炽和灵光');
