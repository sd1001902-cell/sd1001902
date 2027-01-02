'use strict';
// node tests/eco-market-search-test.cjs index.html。正式市场、独立内存角色。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Date.now=()=>1798510100000;Math.random=MRND=mkRng(310);
  boot();SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('seal','human','hunter','查货');ch.gold=20000;
  assert(addChar(ch));socWorld();
  const p=khEco.get('plans'),m=khEco.get('market'),c=khEco.get('craft');
  const modern=!!p.catalog['plan-stone3'].legacy;
  assert(khEco.tx(ch,d=>{
    d.mats={mine1:11,herb1:7};
    return p.change(d,'plan-stone3',2)&&c.changeStock(d,'stone1',3)&&
      (!modern||c.changeStock(d,'rivet1',3)&&p.change(d,'plan-hoop2',1))
  }));
  // 模拟器仅提供基本元素。按正式 HTML 上的数据属性生成可点击控件，由游戏绑定事件。
  const root=$('#khMarket'),all=root.querySelectorAll.bind(root),one=root.querySelector.bind(root);
  root.querySelector=k=>{
    const el=one(k);
    if(k==='[data-act=filter]'){el.setAttribute=()=>{};el.focus=()=>{}}
    if(k==='.mkShade')el.querySelector('[data-act=dismiss]').focus=()=>{};
    if(k==='#mkQuery')el.addEventListener=(type,fn)=>{el['on'+type]=fn};
    return el
  };
  let buttons=[];
  root.querySelectorAll=q=>{
    if(q!=='button')return all(q);
    buttons=Array.from(root.innerHTML.matchAll(/<button\b([^>]*)>/g),([,attrs])=>{
      const b=document.createElement('button');
      for(const [,k,v] of attrs.matchAll(/data-(act|kind|tab|pick|value)="(\w*)"/g))b.dataset[k]=v;
      b.closest=()=>b.dataset.pick||['dismiss','apply','resetPicker'].includes(b.dataset.act);
      return b
    });
    return buttons
  };
  const tap=(k,v)=>buttons.find(b=>b.dataset[k]===v).onclick();
  const choose=(k,v)=>{
    if(k==='skill')return tap('kind',v);
    tap('act','filter');
    const b=buttons.find(b=>b.dataset.pick===k&&b.dataset.value===v);
    assert(b,k+' '+v);b.onclick();tap('act','apply')
  };
  const input=()=>root.querySelector('#mkQuery');
  const type=v=>{const el=input();el.value=v;el.oninput({});return root.querySelector('#mkRows').innerHTML};
  m.open(()=>{});assert.match(root.innerHTML,/搜索商品名称/);
  assert.doesNotMatch(root.innerHTML,/<select|<option/);
  const raw=khReadDisk();tap('tab','sell');
  const q=input();q.focus=()=>{};q.oncompositionstart();q.value='kuang';q.oninput({isComposing:true});
  assert.equal(root.querySelector('#mkRows').innerHTML,'');
  q.value='　矿 ';q.oncompositionend();
  assert.equal(input(),q);assert.match(root.querySelector('#mkRows').innerHTML,/铜矿石/);
  assert.doesNotMatch(root.querySelector('#mkRows').innerHTML,/止血草/);
  assert.match(type('<b>'),/没有匹配/);assert.doesNotMatch(root.querySelector('aside').innerHTML,/data-act="sell"/);
  tap('act','erase');assert.equal(input().value,'');
  choose('skill','plan');choose('job','forge');choose('tier','3');
  if(modern)choose('legacy','old');
  assert.match(type('磨刀'),/高级磨刀石图纸/);
  if(modern){
    choose('legacy','new');assert.match(root.innerHTML,/没有匹配/);
    tap('act','clear');choose('skill','part');assert.match(root.innerHTML,/铜铆钉/);
    assert.doesNotMatch(root.innerHTML,/青铁箍图纸/);
    choose('skill','plan');assert.match(root.innerHTML,/青铁箍图纸/);
    choose('legacy','old');assert.doesNotMatch(root.innerHTML,/青铁箍图纸/);
  }
  tap('act','clear');assert.match(root.innerHTML,/铜矿石/);
  tap('tab','browse');choose('sort','unit');choose('skill','raw');choose('job','mine');
  type('空货架');tap('tab','mine');assert.doesNotMatch(root.innerHTML,/mkQuery|没有匹配/);
  tap('tab','log');assert.doesNotMatch(root.innerHTML,/mkQuery/);
  assert.equal(khReadDisk(),raw);
  m.open(()=>{},{sell:true,mat:'plan-stone3'});
  assert.match(root.innerHTML,/高级磨刀石图纸/);assert.doesNotMatch(root.innerHTML,/铜矿石/);
  if(modern&&m.items){
    const all=m.items;
    assert([215,219].includes(all.length));
    assert(khEco.tx(ch,d=>all.every(i=>i.kind==='raw'?khEco.change(d,i.id,1):
      i.kind==='plan'?p.change(d,i.id,1):c.changeStock(d,i.id,1))));
    m.open(()=>{},{sell:true});
    // 长列表先画两屏，总数记在列表上。
    const visible=()=>{
      const total=+root.innerHTML.match(/id="mkRows" data-total="(\d+)"/)[1],drawn=root.innerHTML.match(/class="mkLine mkLot"/g)?.length||0;
      assert(drawn===Math.min(12,total),'首屏画了 '+drawn+' 行，共 '+total);return total
    };
    assert.equal(visible(),all.length);
    for(const state of ['old','new']){
      tap('act','clear');choose('legacy',state);
      assert.equal(visible(),state==='old'?105:all.length-105);
      for(const group of ['raw','part','made','plan']){
        choose('skill',group);
        assert.equal(visible(),all.filter(i=>i.kind===group&&i.legacy===(state==='old')).length)
      }
    }
    tap('act','clear');
    for(const job of new Set(all.map(i=>i.jobKey))){
      choose('job',job);
      assert.equal(visible(),all.filter(i=>i.jobKey===job).length)
    }
    console.log('通过 · '+all.length+' 项出售库存，'+(all.length-105)+' 常规和 105 旧物、四类商品及所有职业和原料来源')
  }
  console.log('通过 · 输入法组词、空格与局部、组合筛选、无结果、重置、直达、只读切页和记录 · '+(modern?'百工':'原目录'))
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
