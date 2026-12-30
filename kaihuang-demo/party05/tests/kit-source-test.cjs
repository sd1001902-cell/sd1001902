'use strict';
// 从 party05 目录运行 node tests/kit-source-test.cjs index.html。
// 在内存中核对主角和队友的同档配装。不读写用户存档，不改装备模板。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html');
const html=fs.readFileSync(file,'utf8');
const game=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(path.dirname(file),'tests','heroic-gear-sim.cjs'),'utf8');
const start=src.indexOf('  function outfit('),end=src.indexOf('  function fight(',start);
assert(start>=0&&end>start,'未找到正式配装入口');
function audit(){
  assert.equal(SLOTS.length,14);
  const fields='pow hpMax armor crit dmgP healP thrK spdK regenK rageK sec'.split(' ');
  let kits=0,slots=0,special=0;
  for(const cls of CLS_ALL)for(const tier of [1,2,3])for(const heroic of [false,true]){
    const dg=KH_WARDROBE[tier].dg,available=new Set();
    for(const boss of raidBosses(dg)){
      const info=khLootInfo(boss,[{cls}],cls,heroic);
      if(!KH_LEGEND_ON)assert.equal(info.legends.length,0,boss+' 传说武器本赛季封存');
      for(const row of [...info.sets,...info.base,...info.rares])if(row.p>0)available.add(row.id);
    }
    for(const ti of TREE[cls].keys())for(const [core,common] of [[0,0],[1,0],[3,3]]){
      const ch=outfit('T'+tier,cls,ti);
      if(heroic)for(const s of SLOTS){
        const id=ch.eq[s],next=khHeroItemId(id);
        assert.notEqual(next,id,'缺少英雄变体 '+id);
        ch.eq[s]=next;
      }
      const kit={eq:{...ch.eq},path:{core,common}};
      const ai=khPartyChar(ch,ti,kit,40);
      khPartyEquip(ch,ti,kit,40);
      assert.deepEqual(ai.eq,ch.eq,cls+' 主角与队友穿戴不一致');
      const stats=charStats(ch),peer=charStats(ai);
      for(const f of fields)assert.deepEqual(stats[f],peer[f],cls+' 同装属性 '+f);
      for(const p of [stats,peer]){
        assert.equal(p.flags.khOrT||0,core);
        assert.equal(p.flags.khOrComT||0,common);
      }
      assert.equal(khSetCount(ch,tier),6);
      if(tier===3)assert.equal(ch.eq.weapon,'set3_'+cls+'_weapon'+(heroic?'_hero':''),'T3 只使用当前可掉落的职业武器');
      const expected=new Set();
      if(core)expected.add(khOrangeId(cls,ti));
      if(common)expected.add(khOrangeComId(cls));
      for(const s of SLOTS){
        const id=ch.eq[s],item=ITEM[id];
        assert(item&&!id.includes('_trial')&&khCanSlot(ch,item,s),'不可穿戴 '+id);
        assert(!khSealed(item),'封存物品不能进入配装基准 '+id);
        if(item.khOrange){
          assert(expected.delete(id),'专精、通用橙装与选择不符 '+id);
          special++;
        }else{
          assert.equal(!!item.heroic,heroic,id);
          assert(available.has(id),dg+' 当前难度无掉落来源 '+id);
        }
        slots++;
      }
      assert.equal(expected.size,0,'配装缺橙装 '+cls);
      kits++;
    }
  }
  assert.equal(kits,360);assert.equal(slots,5040);assert.equal(special,360);
  console.log('通过 · '+kits+' 组同装属性，'+slots+' 栏，含 '+special+' 个橙装栏。各档常规装备均有当季掉落来源。');
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(game.replace('/* party05-end */',()=>src.slice(start,end)+';('+audit+')()'),env,{timeout:60000});
