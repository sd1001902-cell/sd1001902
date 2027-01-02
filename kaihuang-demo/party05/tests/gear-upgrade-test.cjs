'use strict';
// 直接运行发布页面的背包、分配、换装与保护逻辑，全部使用内存角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
function run(){
  const slots=KH_WEAVE_PARTS.filter(Boolean);
  const pieces=(cls,tier,hero=false)=>slots.map(s=>{
    const id='set'+tier+'_'+cls+'_'+s;
    return hero?khHeroItemId(id):id;
  });
  function hero(cls='mage',tier=2,h=false){
    const ch=CH=newChar('seal','human',cls,'试装');
    ch.lv=40;
    for(const id of pieces(cls,tier,h))ch.eq[ITEM[id].slot]=id;
    return ch;
  }
  const inventory=c=>[...Object.values(c.eq),...c.bag].sort();
  const roll=id=>khRollPanel({title:'首领掉落',index:0,rolls:[{id,rolls:[]}]});
  const bag=()=>khFitBagPage(charStats(CH),tabDot('bag'));
  // 保存方案后，旧件依然可被主动替换，替下后不可误卖且原方案完整可用。
  {
    const ch=hero(),old=ch.eq.head,id=khHeroItemId(old);
    check.ok(khFitSave(ch,0,'常用'));
    const saved=JSON.stringify(ch.khFits);
    check.match(roll(id),/属性提升/);
    ch.bag.push(id);
    check.ok(isUp(ch,id)&&tabDot('bag'));
    check.match(bag(),/<u>↑<\/u>/);
    check.equal(equipBest(ch),1);
    check.equal(ch.eq.head,id);
    check.equal(sellAt(ch,0,true),0);
    check.equal(JSON.stringify(ch.khFits),saved);
    check.ok(khFitApply(ch,0).ok);
    check.equal(ch.eq.head,old);
    check.deepEqual(ch.bag,[id]);
  }
  // T3 攒到四件就按它配。三件、重复件、异职业都不算，只提示还差几件。掷点预览不提前改穿戴。
  {
    const ch=hero(),t=pieces('mage',3);
    ch.bag=t.slice(0,3).concat(t[0],pieces('priest',3)[5]);
    check.ok(!ch.bag.some(id=>isUp(ch,id)));check.equal(equipBest(ch),0);
    check.equal(khSetWait(ch,ITEM[t[0]]),1);check.doesNotMatch(bag(),/<u>↑/);
    ITEM_SEL='b:0';check.match(bag(),/T3 再攒 1 件就整套换上，先别分解/);ITEM_SEL=null;
    check.match(roll(pieces('mage',3)[3]),/可配成 T3 4 件/);
    const was=JSON.stringify(ch);khUps(ch);check.equal(JSON.stringify(ch),was);
    // 第四件在待领取里也算数：背包的箭头亮，待领取也标，一次领出来换好
    ch.khStash=[{id:t[3]}];
    check.match(bag(),/待领取 1<u>↑<\/u>/);check.equal(bag().match(/khFItem[^>]*>(?:(?!<button).)*<u>↑<\/u>/g)?.length,3);
    const stock=inventory(ch).concat(t[3]).sort(),log={};
    check.equal(equipBest(ch,log),4);check.deepEqual([khSetCount(ch,3),khSetCount(ch,2)],[4,2]);
    check.ok(!ch.khStash&&!log.sold&&!log.left);check.deepEqual(inventory(ch),stock);check.equal(equipBest(ch),0);
    // 余下两件齐了再补上，六件一件不落
    for(const p of [...ch.khGear.bag,...Object.values(ch.khGear.eq)])p.roll=[90,90];      // 领出来的绿字是随机的，这里定死
    ch.bag.push(t[4]);check.equal(equipBest(ch),0);check.equal(khSetWait(ch,ITEM[t[4]]),1);
    check.match(roll(t[5]),/可凑齐 T3 六件/);ch.bag.push(t[5]);check.ok(isUp(ch,t[4])&&isUp(ch,t[5]));
    check.equal(equipBest(ch),2);check.equal(khSetCount(ch,3),6);
  }
  // 六件一次齐：箭头亮六个，战斗中不换，脱战一次穿完
  {
    const ch=hero(),t=pieces('mage',3);ch.bag=t.slice();
    ITEM_SEL='b:0';
    const page=bag();
    check.equal(page.match(/<u>↑<\/u>/g)?.length,6);
    check.ok(page.includes('data-khf="best">')&&page.includes('T3 攒到 6 件，点「换上更好的」一次换好'));
    check.match(page,/失去 T2 套装 6 件/);
    ITEM_SEL=null;
    const ready=JSON.stringify(ch);
    G={kind:'dungeon',state:'play',player:{combat:true}};
    check.equal(equipBest(ch),0);check.equal(JSON.stringify(ch),ready);G=null;
    check.equal(equipBest(ch),6);check.equal(khSetCount(ch,3),6);check.ok(!tabDot('bag'));
  }
  // 身上一件分很高的散件，挡不住已经齐了的整套（六个部位逐个试）
  for(const s of slots){
    const ch=hero('mage',1),t=pieces('mage',3),own=Object.values(ITEM).filter(x=>x.slot===s&&!x.setTier&&!x.khOrange&&!x.legend&&!x.effect&&!x.khRare&&mayEquip(ch,x)&&itemScore(x,ch)>itemScore(ITEM['set3_mage_'+s],ch)).sort((a,b)=>itemScore(a,ch)-itemScore(b,ch))[0];
    if(!own)continue;
    ch.eq[s]=own.id;ch.bag=t.slice();
    check.ok(equipBest(ch)>=5,s);check.ok(khSetCount(ch,3)>=5,s);check.equal(equipBest(ch),0);
  }
  // 圣疗骑的 T2 六件救急快，T3 五件也不拆，六件齐了才换
  {
    const ch=hero('paladin',2),t=pieces('paladin',3);khTalTop(ch,1);check.equal(khSpec(ch).ti,1);ch.bag=t.slice(0,5);
    check.equal(equipBest(ch),0);check.equal(khSetWait(ch,ITEM[t[0]]),1);ch.bag.push(t[5]);
    check.equal(equipBest(ch),6);check.equal(khSetCount(ch,3),6);
  }
  // T1 换 T2：五件不拆，凑齐六件一次换
  {
    const ch=hero('mage',1),t=pieces('mage',2);ch.bag=t.slice(0,5);
    check.equal(equipBest(ch),0);check.equal(khSetWait(ch,ITEM[t[0]]),1);ch.bag.push(t[5]);
    check.equal(equipBest(ch),6);check.equal(khSetCount(ch,2),6);
  }
  // 背包满了：待领取里的先卖一件最便宜的杂物再领。没有杂物就不动，也不卖别的
  {
    const ch=newChar('seal','human','warrior','满包');ch.lv=30;G=null;CH=ch;
    const green=s=>Object.values(ITEM).filter(x=>x.slot===s&&x.q===2&&!x.cls&&!x.effect&&mayEquip(ch,x)).sort((a,b)=>a.il-b.il);
    const low=green('chest')[0],high=green('chest').at(-1),legs=green('legs').at(-1);check.ok(high.il>low.il+5);
    ch.eq={chest:high.id};ch.bag=Array(khBagCap(ch)).fill(low.id);ch.khStash=[{id:legs.id},{id:low.id}];ch.gold=0;
    check.ok(tabDot('bag')&&khAnyUp(ch)&&khUps(ch).stash.size===1);
    const log={};check.equal(equipBest(ch,log),1);
    check.equal(ch.eq.legs,legs.id);check.deepEqual([log.sold,log.gold,ch.gold,log.left],[1,low.price,low.price,0]);
    check.deepEqual(ch.khStash.map(r=>r.id),[low.id],'不比身上好的留在待领取');check.equal(ch.bag.length,khBagCap(ch)-1);
    const blue=Object.values(ITEM).find(x=>x.q===3&&x.slot==='chest'&&!x.effect&&!canUse('warrior',x));
    delete ch.eq.legs;ch.khGear=undefined;delete ch.khGear;ch.bag=Array(khBagCap(ch)).fill(blue.id);ch.khStash=[{id:legs.id}];
    const gold=ch.gold;check.equal(equipBest(ch,log),0);check.deepEqual([log.sold,log.left,ch.gold,ch.bag.length],[0,1,gold,khBagCap(ch)]);check.equal(ch.khStash.length,1)
  }
  // 箭头要高出一截才亮；稀有紫装旧到比新件低十个装等就不再护着
  {
    const ch=hero('mage',2),base=ITEM.set2_mage_chest;
    ITEM.zz_a={...base,id:'zz_a',slot:'back',setTier:0,setCls:undefined,n:'甲',q:3,il:50,pow:40,sta:40,arm:0,green:{},affix:[]};
    ITEM.zz_b={...ITEM.zz_a,id:'zz_b',pow:41};ITEM.zz_c={...ITEM.zz_a,id:'zz_c',pow:44};ITEM.zz_r={...ITEM.zz_a,id:'zz_r',khRare:1,effect:'特效',il:45};ITEM.zz_d={...ITEM.zz_c,id:'zz_d',il:55};
    ch.eq.back='zz_a';check.ok(!isUp(ch,'zz_b')&&isUp(ch,'zz_c'));
    ch.eq.back='zz_r';check.ok(!isUp(ch,'zz_c')&&isUp(ch,'zz_d'));
    for(const k of ['zz_a','zz_b','zz_c','zz_d','zz_r'])delete ITEM[k]
  }
  // 全职业跨代、同装等换代、部分已穿与普通英雄混穿。每一格只选一件，整套换完可逆且幂等。
  let cases=0;
  for(const cls of CLS_LIST)for(const [a,b] of [[1,2],[1,3],[2,3]])for(const h of [false,true])for(const n of [0,2,4]){
    const ch=hero(cls,a,h),next=pieces(cls,b);
    for(const id of next.slice(0,n))ch.eq[ITEM[id].slot]=id;
    check.ok(khFitSave(ch,1,'旧套装'));
    const before={...ch.eq},saved=JSON.stringify(ch.khFits);
    const bonus=khHeroItemId(next[5]);
    ch.bag=next.slice(n).concat(bonus);
    const own=inventory(ch);
    check.ok(isUp(ch,bonus));
    check.equal(equipBest(ch),6-n,cls+' T'+a+'→T'+b);
    check.equal(ch.eq.chest,bonus);
    check.equal(khSetCount(ch,b),6);
    check.equal(equipBest(ch),0);
    check.deepEqual(inventory(ch),own);check.equal(JSON.stringify(ch.khFits),saved);
    check.ok(khFitApply(ch,1).ok);check.deepEqual(ch.eq,before);check.deepEqual(inventory(ch),own);
    cases++;
  }
  // 多套都齐优先高阶，背包无空格也可以换。高阶已穿部位不被低阶整套覆盖。
  {
    const ch=hero('mage',1);
    ch.bag=pieces('mage',2).concat(pieces('mage',3));
    while(ch.bag.length<khBagCap(ch))ch.bag.push('set3_priest_head');
    const stock=inventory(ch);
    check.equal(equipBest(ch),6);check.equal(khSetCount(ch,3),6);
    check.deepEqual(inventory(ch),stock);check.equal(equipBest(ch),0);
    ch.lv=39;check.ok(!ch.bag.some(id=>isUp(ch,id)));
  }
  return cases;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js);
const ctx={check,window:{addEventListener(){}},setInterval(){},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]}};
new Script(js.replace('/* party05-end */',()=>'globalThis.cases=('+run+')()'),{filename:file}).runInNewContext(ctx,{timeout:20000});
console.log('通过 · 装备提升箭头、分配、方案保护与 '+ctx.cases+' 组跨代换装');
