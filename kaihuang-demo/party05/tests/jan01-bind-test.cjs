'use strict';
// node tests/jan01-bind-test.cjs index.html。只用内存角色，逐件核对显示和拍卖行的实物清单。
const sandbox=require('./world-sandbox.cjs');
async function binding(){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(69);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','mage','验装');
  ch.lv=40;ch.gold=10000;ch.bag=[];ch.eq={};lvLearn(ch);
  assert(addChar(ch));G=null;
  const api=khGearTrade,bind=khGearBindLabel;
  const it=Object.values(ITEM).find(x=>x.q===2&&khGearDual(x)&&khGearTransferable(x)&&
    mayEquip(ch,x)&&!['ring','trinket'].includes(x.slot)&&khCanSlot(ch,x,x.slot));
  assert(it);
  const {id,slot}=it,free='装备绑定 · 可拍卖',worn='装备绑定 · 已绑定 · 不可拍卖',picked='拾取绑定 · 不可拍卖';
  const old='旧装已绑定 · 不可拍卖',locked='装备绑定 · 方案保护，暂不可拍卖',pending='装备绑定 · 洗练待选，暂不可拍卖';
  const snapshot=()=>JSON.stringify(ch),at=i=>api.bagAt(ch,i);
  const detail=i=>{ITEM_SEL='b:'+i;return khFitBagDetails()};
  const check=(i,label)=>{
    const p=at(i),before=snapshot(),html=detail(i);
    assert(html.includes(label),label+' · 背包格 '+i);
    assert(api.detail(ch,p.uid).includes(label),label+' · 交易明细');
    assert.equal(api.list(ch).some(x=>x.uid===p.uid),label===free);
    assert.equal(snapshot(),before,'查看不改实物、金币和保护记录');
    return html;
  };
  ITEM_SEL='';const legend=khFitBagDetails();
  for(const pair of ['拍</span>可拍卖','拾</span>拾取绑定','绑</span>已绑定','藏</span>方案保护','待</span>洗练待选','↑</span>可提升'])assert(legend.includes(pair));
  assert.equal(bind(null),'');assert.equal(bind(it),'');
  assert(!khGearInfo(ch,it).includes('可拍卖'),'模板不能借用同款资格');
  for(const meta of [{gearSource:'wild'},{gearSource:'dungeon'},{gearSource:'craft',tradeable:true},
    {gearSource:'wild',tradeable:false},{gearSource:'reward'},{gearSource:'craft'}])assert.equal(addItem2(ch,id,meta),'bag');
  const a=at(0),b=at(1),c=at(2);assert.equal(new Set(ch.khGear.bag.map(v=>v.uid)).size,6);
  assert.equal(bind(Object.freeze({...a})),free);assert.equal(bind(a,true),locked);
  check(0,free);check(1,picked);check(2,free);check(3,picked);check(4,picked);check(5,picked);
  const copy={...ch,eq:{},bag:[id]};delete copy.khGear;
  assert.equal(bind(api.bagAt(copy,0)),old);assert(!api.list(copy).length);
  // 旧模板保护只保留最后一件。带单件编号的新方案只保护所指实物。
  copy.khFits=[{eq:{[slot]:id}}];
  const lone={...copy,khGear:{v:1,eq:{},bag:[{...a}]}};
  assert(api.detail(lone,a.uid).includes(locked));assert.equal(api.list(lone).length,0);
  ch.khFits=[{name:'验装',eq:{[slot]:id},uids:{[slot]:a.uid}},null,null];
  assert(check(0,locked).includes('data-khf="sell" disabled'));check(2,free);
  assert(!api.take(ch,a.uid));ch.khFits[0]=null;
  assert(khReforgeStart(ch,a.uid));assert(check(0,pending).includes('data-khf="sell" disabled'));
  assert(!api.take(ch,a.uid));assert(khReforgeFinish(ch,a.uid,false));check(0,free);
  assert(equip(ch,0,slot));assert.equal(bind(api.equipped(ch,slot)),worn);
  ITEM_SEL='e:'+slot;assert(khFitCharPage(charStats(ch)).includes(worn));
  const compare=check(1,free);assert(compare.includes('身上这件　'+worn));
  assert(equip(ch,0,slot));assert.equal(api.equipped(ch,slot).uid,b.uid);
  assert.equal(at(0).uid,a.uid);assert.equal(at(0).template,id);
  assert(check(0,worn).includes('身上这件　'+picked));check(1,free);
  const prev=snapshot();let preview;
  popup=(title,html)=>{preview=html};
  khFitTry(khBagItem(ch,1),slot,c);
  assert(preview.includes(free)&&!preview.includes('data-khf="piece"'));
  assert.equal(snapshot(),prev,'试穿不得导致绑定');
  assert(saveGame());const disk=JSON.parse(khReadDisk());khCheckImport(disk);
  const back=disk.chars[disk.cur];
  assert.equal(bind(api.equipped(back,slot)),picked);
  assert.equal(bind(api.bagAt(back,0)),worn);
  assert.deepEqual(api.list(back).map(p=>p.uid),[c.uid]);
  console.log('通过 · 六件同款实物与拍卖逐件一致，覆盖旧装、方案保护、待洗练、穿脱、详情、对比、试穿和存档回读');
}
sandbox(binding).catch(e=>{console.error(e);process.exitCode=1});