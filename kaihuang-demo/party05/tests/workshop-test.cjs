'use strict';
// 新旧背包上限、保护项、兑换与写盘回滚。只用内存角色。橙武封存和打开各跑一遍。
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),legend=require('./legend-switch.cjs');
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function run(){
  loadGame();
  const ch=newChar('seal','human','mage','行囊甲');ch.lv=40;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  ch.gold=150000;assert.equal(khBagCap(ch),48);
  const write=f=>assert.ok(khShopWrite(ch,f));
  disk.fail=true;
  assert.equal(khShopWrite(ch,()=>khUtility(ch,'bag',48)),false);
  assert.equal(ch.gold,150000);assert.equal(khBagCap(ch),48);
  disk.fail=false;write(()=>khUtility(ch,'bag',48));assert.equal(khBagCap(ch),72);
  assert.equal(khUtility(ch,'bag',48),false);write(()=>khUtility(ch,'bag',72));
  assert.equal(khBagCap(ch),96);assert.equal(khUtility(ch,'bag',96),false);
  write(()=>khUtility(ch,'dawn'));assert.equal(ch.khDawn,1);assert.equal(ch.gold,20000);
  ksEnsure(ch);const first=ch.keystone.dg,lv=ch.keystone.lv;
  write(()=>khUtility(ch,'stone',first));assert.notEqual(ch.keystone.dg,first);
  assert.equal(ch.keystone.lv,lv);assert.equal(ch.gold,15000);
  for(const tier of KH_TIERS){
    const id='set'+tier+'_mage_'+KH_WEAVE_PARTS.filter(Boolean)[0];ch.khEssence=30*(tier+1);
    const old=ch.bag.length;
    disk.fail=true;assert.equal(khShopWrite(ch,()=>khForge(ch,id)),false);disk.fail=false;
    assert.equal(ch.bag.length,old);assert.equal(ch.khEssence,30*(tier+1));assert.ok(!ch.khFinds[id]);
    write(()=>khForge(ch,id));assert.ok(hasItem(ch,id));assert.equal(ch.khEssence,0);
    assert.equal(khForge(ch,id),false);assert.equal(khSafeSpare(ch,id),false);
  }
  const items=Object.values(ITEM).filter(i=>i.q===3&&khSafeSpare(ch,i.id));
  assert.ok(items.length>2);
  const [i,j,k]=items.map(i=>i.id);
  ch.khWish=[i];ch.khFits=[{eq:{chest:j}}];ch.bag.push(i,j,k,k);
  assert.equal(khMayPass(ch,{id:i}),false);assert.equal(khMayPass(ch,{id:j}),false);
  assert.equal(khMayPass(ch,{id:k}),true);
  const rows=khSpareRows(ch);assert.equal(rows.length,2);
  assert.equal(khSalvage(ch,[rows[0],rows[0]],false),false);
  write(()=>khSalvage(ch,rows,false));assert.equal(ch.khEssence,2*khSalvageValue(k));
  assert.equal(khSalvage(ch,rows,false),false);
  assert.ok(ch.bag.includes(i)&&ch.bag.includes(j));delete ch.khFits;delete ch.khWish;
  // 别的职业的套装和专用散件能分解，默认勾上。自己职业的旧套装列出来但不勾，还用得上的不列
  {
    const spare=ch.bag,worn={...ch.eq},own=id=>khSpareRows(ch).find(x=>x.id===id);
    ch.eq.head='set3_mage_head';ch.eq.ring='set3_mage_ring';ch.eq.ring2='nt_siren_ring';
    ch.bag=['set1_mage_head','set3_mage_head','set3_mage_chest','set2_warrior_head','set1_warrior_weapon','set1_mage_ring','set3_warrior_hands_hero'].filter(id=>ITEM[id]);
    assert.equal(own('set1_mage_head').own,1);assert.equal(own('set3_mage_head').own,1);assert.ok(!own('set3_mage_chest'));
    for(const id of ['set2_warrior_head','set1_warrior_weapon'])assert.ok(own(id)&&!own(id).own,id);
    assert.equal(own('set1_mage_ring')?.own,1);
    ch.khWish=['set2_warrior_head'];assert.ok(!own('set2_warrior_head'));delete ch.khWish;
    ch.khFits=[{eq:{head:'set1_mage_head'}}];assert.ok(!own('set1_mage_head'));delete ch.khFits;
    const n=ch.khEssence||0,two=khSpareRows(ch).filter(x=>!x.own);
    assert.ok(khSalvage(ch,two,false));assert.equal(ch.khEssence,n+two.reduce((a,x)=>a+x.value,0));
    assert.ok(ch.bag.includes('set1_mage_head')&&!ch.bag.includes('set2_warrior_head'));
    ch.khEssence=n;ch.bag=spare;ch.eq=worn;
  }
  while(ch.bag.length<96)assert.equal(addItem2(ch,k),'bag');
  assert.equal(addItem2(ch,k),'full');
  assert.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  // 碎片升英雄：有普通那件、打倒过英雄首领、12 枚碎片，每周一件。换装方案一起换，写盘失败原样退回。
  {
    const [worn,spare]=KH_WEAVE_PARTS.filter(Boolean).map(s=>'set3_mage_'+s).filter(id=>id!==KH_WEAVE_PARTS.filter(Boolean).map(s=>'set3_mage_'+s)[0]);
    const slot=ITEM[worn].slot,up=id=>khShopWrite(ch,()=>khHeroUp(ch,id)),bag=ch.bag.slice(),eq={...ch.eq};
    ch.bag=[spare];ch.eq={...ch.eq,[slot]:worn};
    ch.khFits=[{name:'日常',eq:{[slot]:worn,[ITEM[spare].slot]:spare}},null,{name:'副本',eq:{[slot]:worn}}];
    ch.khShards=30;assert.equal(khHeroUpWhy(ch,worn),'先打倒英雄'+ITEM[worn].source);assert.equal(up(worn),false);
    ch.khBook={[ITEM[worn].from]:{wins:3}};assert.equal(up(worn),false,'普通击杀不算');
    ch.khHeroBook={[ITEM[worn].from]:{wins:1},[ITEM[spare].from]:{wins:1}};
    ch.khShards=11;assert.equal(khHeroUpWhy(ch,worn),'还差 1 枚碎片');assert.equal(up(worn),false);
    ch.khShards=30;
    const before=JSON.stringify([ch.eq,ch.bag,ch.khFits,ch.khShards,ch.khFinds,ch.khHeroUpWk]);
    disk.fail=true;assert.equal(up(worn),false);disk.fail=false;
    assert.equal(JSON.stringify([ch.eq,ch.bag,ch.khFits,ch.khShards,ch.khFinds,ch.khHeroUpWk]),before);
    assert.ok(up(worn));
    const hero=khHeroItemId(worn);
    assert.equal(ch.eq[slot],hero);assert.equal(ITEM[hero].il,ITEM[worn].il+KH_HERO_IL_BONUS);assert.equal(ch.khShards,18);
    assert.ok(ch.khFits[0].eq[slot]===hero&&ch.khFits[2].eq[slot]===hero&&ch.khFits[1]===null&&ch.khFits[0].eq[ITEM[spare].slot]===spare);
    assert.equal(khHeroUpWhy(ch,worn),'已有英雄款');assert.equal(khHeroUpWhy(ch,spare),'本周已升过一件');assert.equal(up(spare),false);
    ch.khHeroUpWk-=7;assert.ok(up(spare));                // 上周升的，这周又能升，背包里那件原地换掉
    assert.equal(ch.bag.join(),khHeroItemId(spare));assert.equal(ch.khFits[0].eq[ITEM[spare].slot],khHeroItemId(spare));assert.equal(ch.khShards,6);
    for(const id of ['set3_warrior_head','set2_mage_head',hero,'nope'])assert.equal(khHeroUp(ch,id),false);
    khCheckImport(JSON.parse(khReadDisk()));
    const bad=JSON.parse(khReadDisk());bad.chars[0].khHeroUpWk='x';assert.throws(()=>khCheckImport(bad),/英雄套装/);
    Object.assign(ch,{bag,eq,khShards:0});delete ch.khFits;delete ch.khHeroBook;delete ch.khBook;delete ch.khHeroUpWk;
  }
  const boss='nt_dragon',party=[{cls:'mage'},{cls:'warrior'},{cls:'priest'}];
  let info=khLootInfo(boss,party,ch.cls,false,ch);
  if(!KH_LEGEND_ON){
    // 封存时不掷传说，攒到多少次就停在多少次，攒满了也不触发。
    for(const n of [undefined,17,40]){
      if(n)ch.khLegPity=n;else delete ch.khLegPity;
      for(const roll of [0,.9999])for(const hero of [false,true])
        assert.ok(khDrawLoot(boss,party,ch.cls,()=>roll,hero,ch).picks.every(x=>!x.legend));
      assert.equal(ch.khLegPity,n);
    }
    assert.equal(info.legend,0);assert.equal(info.legends.length,0);
    assert.ok(saveGame());loadGame();assert.equal(CH.khLegPity,40);
    return
  }
  assert.ok(Math.abs(info.legends.find(x=>ITEM[x.id].setCls==='mage').p/info.legend-.6)<1e-8);
  for(let i=0;i<40;i++)khDrawLoot(boss,party,ch.cls,()=>.9999,false,ch);
  assert.equal(ch.khLegPity,40);
  info=khLootInfo(boss,party,ch.cls,true,ch);assert.equal(info.legend,1);
  const r=khDrawLoot(boss,party,ch.cls,()=>.9999,true,ch);
  assert.ok(r.picks.some(x=>x.heroic&&x.legend&&x.setCls==='mage'));assert.equal(ch.khLegPity,undefined);
  assert.ok(saveGame());loadGame();assert.equal(CH.bag.length,96);assert.equal(khBagCap(CH),96);
  for(const [k,v] of [['khLegPity',41],['khEssence',-1],['khBagCap',88]]){
    const s=JSON.parse(khReadDisk());s.chars[0][k]=v;assert.throws(()=>khCheckImport(s));
  }
  console.log('通过 · 96 格回读、乱序/重复/受保护装备、三阶兑换、碎片升英雄、消费回滚、镇石换本、传说第 41 次保底与封存冻结');
}
for(const on of [false,true]){
  const disk=new Map();
  const env={disk,assert,console,window:{addEventListener(){}},document:{querySelectorAll:()=>[],head:{insertAdjacentHTML(){}}},setInterval(){},
    localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(disk.fail)throw Error('quota');disk.set(k,v)},removeItem:k=>disk.delete(k)}};
  new vm.Script(legend(js,on).replace('/* party05-end */',()=>'('+run+')()'),{filename:'05.js'}).runInNewContext(env);
}
