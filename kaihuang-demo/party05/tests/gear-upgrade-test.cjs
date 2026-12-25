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
  // 五个部位加重复件、异职业和待领取都不能凑六件。掷点预览不提前改穿戴。
  {
    const ch=hero(),t=pieces('mage',3),six=t[5];
    ch.bag=t.slice(0,5).concat(t[0],pieces('priest',3)[5]);
    ch.khStash=[{id:six}];
    check.ok(!ch.bag.some(id=>isUp(ch,id)));check.equal(equipBest(ch),0);
    check.doesNotMatch(bag(),/<u>↑/);
    delete ch.khStash;
    const was=JSON.stringify(ch);
    check.match(roll(six),/可凑齐 T3 六件/);check.equal(JSON.stringify(ch),was);
    ch.bag.splice(5,2,six);
    ITEM_SEL='b:0';
    const page=bag();
    check.equal(page.match(/<u>↑<\/u>/g)?.length,6);
    check.ok(page.includes('data-khf="best">')&&page.includes('一次穿齐六件'));
    check.match(page,/失去 T2 套装 6 件/);
    ITEM_SEL=null;
    const ready=JSON.stringify(ch);
    G={kind:'dungeon',state:'play',player:{combat:true}};
    check.equal(equipBest(ch),0);check.equal(JSON.stringify(ch),ready);G=null;
    check.equal(equipBest(ch),6);check.equal(khSetCount(ch,3),6);check.ok(!tabDot('bag'));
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
