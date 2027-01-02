'use strict';
// node tests/city32-forge-test.cjs index.html。只在测试上下文使用临时角色和内存存储。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(3821);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','mage','金工甲');
  ch.lv=40;ch.gold=250000;ch.khEssence=220;ch.khShards=24;ch.qd.q11=1;
  ch.keystone={dg:'ruins',lv:8,wk:weekKey(Date.now())};
  lvLearn(ch);assert(addChar(ch));G=null;
  const other='set2_warrior_head',own='set3_mage_chest';
  ch.eq.chest=own;ch.khHeroBook={[ITEM[own].from]:{wins:1}};
  const spare=Object.values(ITEM).find(x=>x.q===3&&khGearDual(x)&&khSafeSpare(ch,x.id)&&khGearTransferable(x));
  assert(spare);
  for(const id of [other,other,spare.id,spare.id])assert.equal(addItem2(ch,id,{gearSource:'wild'}),'bag');
  const gear=khGearEnsure(ch),[a,b,c,d]=gear.bag;
  assert(!c.bound&&!d.bound);
  assert(saveGame());
  const originalAll=document.querySelectorAll;
  let controls=[],returns=0;
  // 原脚手架只模拟地图选择器。补上面板的 data-* 按钮，仍由正式回调处理点击和写盘。
  document.querySelectorAll=function(q){
    const match=q.match(/^#pbody \[data-([a-z-]+)\]$/);
    if(!match)return originalAll.call(document,q);
    const attr=match[1],key=attr.replace(/-(.)/g,(_,c)=>c.toUpperCase());
    const tags=$('#pbody').innerHTML.match(/<(?:button|input)\b[^>]*>/g)||[];
    const result=[];
    for(const tag of tags){
      const val=tag.match(new RegExp('data-'+attr+'="([^"]*)"'))?.[1];
      if(val===undefined)continue;
      const obj=document.createElement('button');
      obj.dataset[key]=val;obj.checked=tag.includes(' checked');obj.disabled=tag.includes(' disabled');
      result.push(obj);controls.push(obj)
    }
    return result
  };
  const show=popup;
  popup=(...args)=>{for(const c of controls)c.isConnected=false;controls=[];show(...args)};
  const body=()=>$('#pbody').innerHTML;
  const menu=()=>$('#pbtns').children;
  function action(label){
    const b=menu().find(b=>b.textContent.startsWith(label));
    assert(b,'缺少操作 '+label+'，当前 '+menu().map(b=>b.textContent));return b.onclick
  }
  function press(key,val){
    const b=controls.find(b=>b.dataset[key]===String(val));assert(b&&!b.disabled,key+' '+val);b.onclick()
  }
  const open=(kind,uid)=>assert.equal(khCityWorkshop(kind,()=>{returns++},uid),true);
  const confirm=verb=>action('确认'+verb)();
  const disk=()=>JSON.parse(khReadDisk()).chars[SAVE.cur];
  assert.equal(khCityWorkshop('sale',()=>{}),false);
  // 背包只允许原地出售，旧菜单的其他参数只做指路。角色和背包分别以真实槽位定位同一物件。
  const guide=khWorkshopGuide,paths=[];
  khWorkshopGuide=(kind,uid)=>paths.push([kind,uid]);
  for(const tab of ['buy','set','hero','reforge'])khWorkshop(tab);
  openMenu('bag');
  assert.match($('#mbody').innerHTML,/按品质.*批卖紫装.*去扩容.*卖掉杂物/s);
  function bagButton(k,uid){
    const root=document.createElement('div'),b=document.createElement('button');
    b.dataset={khf:k,piece:uid};root.querySelectorAll=q=>q==='[data-khf]'?[b]:[];
    khFitBind(root);b.onclick()
  }
  bagButton('expand');
  ITEM_SEL='b:2::'+spare.id;
  assert.match(khFitBagDetails(),/去洗练/);
  bagButton('piece',c.uid);
  bagButton('tidy');
  assert.match(body(),/data-work="sale"/);assert(!menu().some(b=>b.textContent.startsWith('分解')));
  action('去分解')();
  assert.equal(paths.map(([k])=>k).join(','),'shop,quarter,quarter,reforge,shop,reforge,smith');
  assert.equal(paths[5][1],c.uid);
  khWorkshopGuide=guide;
  const checkboxes=()=>controls.filter(b=>b.dataset.scrap!==undefined);
  assert.equal(checkboxes().map(b=>+b.checked).join(''),'1100');
  // 取消保留手动选择，旧确认不能重新生效。
  const uncheck=checkboxes()[0];uncheck.checked=false;uncheck.onchange();
  action('出售所选')();const stale=action('确认出售');action('取消')();stale();
  assert.equal(checkboxes().map(b=>+b.checked).join(''),'0100');
  action('出售所选')();const sell=action('确认出售');sell();sell();
  assert.equal(ch.gold,250000+ITEM[other].price);assert.equal(ch.bag.length,3);
  assert(!khGearFind(ch,b.uid));assert(khGearFind(ch,a.uid));
  open('smith');assert.match(body(),/山海精粹/);assert.equal(menu().length,2);
  assert(!menu().some(b=>/出售|洗练/.test(b.textContent)));
  const before=ch.gold;
  action('分解所选')();confirm('分解');
  assert.equal(ch.gold,before);assert.equal(ch.khEssence,220+khSalvageValue(other));
  assert(!khGearFind(ch,a.uid));assert.equal(ch.bag.length,2);
  action('返回')();assert.equal(returns,1);
  // 同款两个编号仅付指定一件的钱。离开、重新读盘、返回时不重掷，保护待选件。
  open('reforge',d.uid);
  press('khRfLock','1');
  const roll=action('洗练 · ');roll();roll();
  const cost=khReforgeCost(d,1);
  assert.equal(ch.gold,before-cost);assert.equal(disk().khGear.bag[1].pending.cost,cost);
  assert(!disk().khGear.bag[0].pending);
  action('装备列表')();action('返回')();assert.equal(returns,2);
  assert(!khSpareRows(ch).some(r=>r.uid===d.uid));
  const old=ch.khGear.bag[1].roll.join(',');
  const pending=ch.khGear.bag[1].pending.next.join(',');
  ch.khGear=disk().khGear;
  open('reforge');assert.match(body(),/待选择/);press('khRfItem',0);
  assert.match(body(),/新值/);assert.equal(khGearFind(ch,d.uid).roll.join(','),old);
  const accept=action('采用新组');accept();accept();assert.equal(khGearFind(ch,d.uid).roll.join(','),pending);
  assert.equal(ch.gold,before-cost);assert(!khGearFind(ch,d.uid).pending);
  assert.equal(khGearFind(ch,c.uid).roll.join(','),c.roll.join(','));
  // 精粹只抵锁定洗练：不锁没有这个按钮，锁上就能付，付一次只扣精粹，写盘失败原样退回。
  const purse=()=>ch.gold+'/'+ch.khEssence,ess=khReforgeEssence(d,0),rich=purse();
  assert.equal(ess,khReforgeCost(d,0)/25);assert.equal(khReforgeEssence(d,-1),0);
  open('reforge',d.uid);assert(!menu().some(b=>/精粹/.test(b.textContent)));
  press('khRfLock','0');assert.match(body(),new RegExp('一次 '+ess+' 枚'));
  const store=localStorage.setItem;localStorage.setItem=()=>{throw Error('quota')};
  assert.equal(khReforgeStart(ch,d.uid,0,true),false);localStorage.setItem=store;
  assert.equal(purse(),rich);assert(!khGearFind(ch,d.uid).pending);
  assert.equal(khReforgeStart(ch,d.uid,-1,true),false);assert.equal(purse(),rich);
  const keep=khGearFind(ch,d.uid).roll.slice(),pay=action('用 '+ess+' 精粹洗练');pay();pay();
  assert.equal(ch.gold,before-cost);assert.equal(ch.khEssence,220+khSalvageValue(other)-ess);
  assert.equal(disk().khEssence,ch.khEssence);assert.equal(disk().khGear.bag[1].pending.next[0],keep[0]);
  khCheckImport(JSON.parse(khReadDisk()));
  assert.match(body(),/费用已付/);action('保留原组')();
  assert.equal(khGearFind(ch,d.uid).roll.join(),keep.join());assert.equal(ch.khEssence,220+khSalvageValue(other)-ess);
  ch.khEssence=ess-1;open('reforge',d.uid);press('khRfLock','0');
  assert(!menu().some(b=>/精粹/.test(b.textContent)));assert.equal(khReforgeStart(ch,d.uid,0,true),false);
  ch.khEssence=220+khSalvageValue(other);
  // 兑换与原件升级走各自的材料，资金、实物编号和周上限按现有规则。
  open('quarter');assert.match(body(),/T3 升英雄/);assert.equal(controls.filter(b=>b.dataset.workSet!==undefined).length,6);
  press('workTier',2);press('workSet',0);confirm('兑换');
  assert.equal(ch.khEssence,220+khSalvageValue(other)-90);assert.equal(ch.bag.length,3);
  const chest=khGearEnsure(ch).eq.chest.uid;
  press('workTier','hero');press('workSet',0);confirm('升英雄');
  assert.equal(ch.khShards,12);assert.equal(ch.eq.chest,khHeroItemId(own));assert.equal(ch.khGear.eq.chest.uid,chest);
  assert(ch.khHeroUpWk);assert.equal(ch.gold,before-cost);
  // 服务互斥。原有确认与取消、余额、上限、层数和存档回读都生效。
  open('shop');assert.match(body(),/48 → 72/);assert.doesNotMatch(body(),/染色|镇石/);
  action('扩容')();confirm('扩容');assert.equal(khBagCap(ch),72);
  action('扩容')();confirm('扩容');assert.equal(khBagCap(ch),96);assert.equal(menu().length,1);
  open('style');assert.match(body(),/曙金试色/);assert.doesNotMatch(body(),/镇石|装备格/);
  assert(!ch.khDawn);action('解锁')();confirm('解锁');assert.equal(ch.khDawn,1);assert.equal(menu().length,1);
  open('keystone');assert.match(body(),/8 层/);assert.doesNotMatch(body(),/染色|装备格/);
  action('换本')();confirm('换本');assert.notEqual(ch.keystone.dg,'ruins');assert.equal(ch.keystone.lv,8);
  assert.equal(ch.gold,before-cost-135000);assert.equal(disk().gold,ch.gold);
  assert.equal(disk().khDawn,1);assert.equal(disk().khBagCap,96);assert.equal(disk().keystone.dg,ch.keystone.dg);
  action('返回')();assert.equal(returns,3);
  ch.gold=0;open('keystone');assert.match(body(),/还差 5,000 金/);assert.equal(menu().length,1);
  console.log('通过 · 背包指路、批卖和分解互斥、同件洗练扣费和回读、套装兑换和升英雄、容量上限、曙金、镇石、原路返回')
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});
