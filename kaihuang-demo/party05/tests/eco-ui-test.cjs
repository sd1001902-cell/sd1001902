'use strict';
// 正式菜单和独立内存角色。只看详情、切换页签不应生成库存或改变角色。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Date.now=()=>1798510100000;Math.random=MRND=mkRng(310);
  boot();SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('seal','human','hunter','拾光');
  assert(addChar(ch));G=null;openMenu('bag');
  const page=sel=>{ITEM_SEL=sel;buildMenu();return $('#mbody').innerHTML};
  const info=sel=>{ITEM_SEL=sel;return khFitBagDetails()};
  const snap=()=>JSON.stringify([ch.bag,ch.eq,ch.gold,ch.khEco,ch.khStash]);
  const empty=snap();
  assert.match(page(null),/kaJourney/);
  assert.match(page('life:raw::'),/暂无原材料/);
  assert.match(page('life:goods::'),/暂无生活制品/);
  assert.match(page('life:book::plans'),/暂无图纸/);
  assert.equal(snap(),empty);
  const plans=khEco.get('plans'),craft=khEco.get('craft');
  ch.bag=['b_greymane','rare6_greymane','w_staff'];
  assert(khEco.tx(ch,d=>{
    d.mats={mine1:123456,mine3:4};
    return plans.change(d,'plan-stone3',2)
  }));
  khStashPut(ch,{id:'b_greymane',boss:'greymane',kills:1});
  assert.equal(ch.khStash.length,1);
  const full=snap();
  assert.match(page(null),/待领取 1/);
  for(const n of [0,1,2,1,0]){
    const h=info('b:'+n+'::'+ch.bag[n]);
    assert(h.includes('class="kaItemIcon"'));
    assert(h.includes('data-it="'+ch.bag[n]+'"'));
    assert.match(h,/data-khf="try"/)
  }
  for(const s of [null,'b:6','b:1::w_staff']){
    assert.match(info(s),/kaJourney/);assert.doesNotMatch(info(s),/kaItemIcon/)
  }
  const raw=page('life:raw:mine3:');
  assert.match(raw,/kaCount">123456/);assert.match(raw,/持有 4/);
  const held=page('life:book:stone3:plans');
  assert.equal((held.match(/class="kaScroll"/g)||[]).length,2);
  assert.match(held,/图纸 2 张/);assert.match(held,/data-learn-plan="plan-stone3" disabled/);
  assert.equal((page('life:book::all').match(/data-bitem=/g)||[]).length,Object.keys(craft.recipes).length);
  assert.equal(snap(),full);
  openMenu('char');assert.match($('#mbody').innerHTML,/khFPortrait/);
  openMenu('set');
  const menu=$('#mbody').innerHTML;
  for(const id of ['ssnd','khmix','slow','khAimSet','stut','khGiftMenu','khFaultCopy','meet2','khrec','khSaveMenu','sswitch','kcMenu']){
    assert.equal(menu.split('id="'+id+'"').length,2,id)
  }
  assert.match(menu,/id="ssnd" aria-pressed="false"/);
  assert.equal((menu.match(/data-kh-view=/g)||[]).length,Object.keys(KH_SAMPLE_CHOICES).length);
  assert.doesNotMatch(menu,/id="sback"/);
  G={kind:'dungeon'};
  const away=khSettingsPage();
  assert.match(away,/id="sback">离开副本，回主城/);
  assert.doesNotMatch(away,/id="(sswitch|meet2|khrec|khSaveMenu)"/);
  G=null;assert.equal(snap(),full);
  console.log('通过 · 分类页、选中与失效、真实持有、图纸与成品图案、角色兼容、城内和副本设置');
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});
