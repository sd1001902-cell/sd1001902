'use strict';
// node tests/city32-bar-test.cjs [index.html]。正式主城与内存角色。独立树也可直接挂到原 Capital.service。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  const flush=async()=>{for(let i=0;i<28;i++)await Promise.resolve()};
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const bar=$('#cbar'),key=k=>bar.querySelector('[data-k="'+k+'"]');
  bar.contains=target=>target===bar||bar.children.includes(target);
  const panel=()=>bar.children.at(-1),button=(s,k)=>s.children.find(b=>b.dataset.cityAction===k);
  const events={};
  // 共用模拟 DOM 对空容器也会返回一个 firstChild。聊天页搬运消息需要浏览器的空节点语义。
  const create=document.createElement;
  document.createElement=tag=>{
    const el=create(tag);
    if(tag==='div')Object.defineProperty(el,'firstChild',{get:()=>el.children[0]||null});
    return el
  };
  document.addEventListener=(k,fn)=>{events[k]=fn};
  document.removeEventListener=(k,fn)=>{if(events[k]===fn)delete events[k]};
  const mount=()=>{
    assert(Capital.active());assert.equal(SCREEN,'play');
    if(!key('social'))khCityBar.mount(Capital.service);
    assert.deepEqual(bar.querySelectorAll('.btn').map(b=>b.dataset.k).join('/'),'chat/social/stone/char/bag/craft/auction');
    assert(!key('tal')&&!key('collection'));
    assert.equal(key('char').classList.contains('dot'),talLeft(CH)>0);
    assert.equal(key('bag').classList.contains('dot'),tabDot('bag'))
  };
  for(const [fac,race,zone] of [['seal','human','bell'],['star','zhong','sun']]){
    const ch=newChar(fac,race,'hunter',fac==='seal'?'西风':'东风');
    ch.lv=16;assert(addChar(ch));
    await Journey.home();await flush();mount();
    assert.equal(G.pine.zone,zone);assert(khMountAvailable(G));assert(HUD.map&&HUD.mount);
    const pos=()=>[G.pine.zone,G.pine.p.x,G.pine.p.y].join('/');
    const home=pos(),gold=CH.gold;
    assert(key('char').classList.contains('dot'));
    const saved=CH.khStash;CH.khStash=[{id:'b_greymane'}];khCityBar.tick();
    assert(key('bag').classList.contains('dot'));CH.khStash=saved;
    const friend=CH.khPalAsk,guild=CH.guild,rel=CH.khRel;
    CH.khRel={mail:[]};
    CH.khPalAsk=[1];CH.guild={app:{list:[1],d:socDayN(socNow())}};
    key('social').onclick();const p=panel();
    assert(key('social').classList.contains('dot'));
    assert(button(p,'friends').classList.contains('dot'));assert(button(p,'guild').classList.contains('dot'));
    CH.khPalAsk=[];khCityBar.tick();assert(!button(p,'friends').classList.contains('dot'));
    assert(key('social').classList.contains('dot'));
    CH.guild=guild;khCityBar.tick();assert(!key('social').classList.contains('dot'));
    CH.khPalAsk=friend;CH.khRel=rel;
    button(p,'cancel').onclick();button(p,'guild').onclick();
    assert(!events.pointerdown);assert.equal(SCREEN,'play');assert.equal(pos(),home);
    key('social').onclick();key('social').onclick();assert(!events.pointerdown);
    key('social').onclick();let stopped=false;
    events.pointerdown({target:CV,preventDefault:noop,stopPropagation(){stopped=true}});
    assert(stopped&&!events.pointerdown);assert.equal(pos(),home);assert(!PAUSED);
    const old=key('chat');khCityBar.mount(Capital.service);old.onclick();assert(G&&SCREEN==='play');
    for(const dest of ['friends','guild','chat']){
      if(dest==='chat')key('chat').onclick();
      else{key('social').onclick();button(panel(),dest).onclick()}
      assert(!G);
      if(dest==='friends'){
        assert.equal(SCREEN,'bonds');$('#ui').children.findLast(b=>b.id==='s-bonds').khExit()
      }else{
        assert.equal(SCREEN,'soc');assert.equal(SOCU.tab,dest==='chat'?'w':'g');closeSoc()
      }
      await flush();mount();assert.equal(pos(),home);assert.equal(CH.gold,gold)
    }
    for(const tab of ['char','bag']){
      key(tab).onclick();assert.equal(SCREEN,'menu');assert.equal(MENU_TAB,tab);
      closeMenu();await flush();mount();assert.equal(pos(),home)
    }
    // 底栏直接开市，不先走到拍卖师跟前。关上回到原地，不花钱、不动挂单。
    await khEco.get('market').prepare();await flush();
    // 共用模拟 DOM 只认少数选择器，这里让集市页能取到自己的按钮。
    const hall=$('#khMarket'),all=hall.querySelectorAll.bind(hall);
    hall.querySelectorAll=q=>q==='button'?all('.btn').concat(all('.tab')):all(q);
    key('auction').onclick();assert.equal(SCREEN,'pop');assert($('#khMarket')===hall);assert(G&&PAUSED);
    hall.querySelectorAll('button').find(b=>b.dataset.act==='back').onclick();
    await flush();mount();assert(!PAUSED);assert.equal(pos(),home);assert.equal(CH.gold,gold);
    assert(!CH.khEco?.market?.orders?.some(o=>!o.seller||o.hold));
    const lv=CH.lv;CH.lv=7;      // 8 级前集合石只说明几级开放
    key('stone').onclick();assert.equal(SCREEN,'pop');assert.match($('#ptitle').textContent,/集合石/);
    $('#pbtns').children.find(b=>b.textContent==='稍后').onclick();CH.lv=lv;await flush();mount();
    assert.equal(pos(),home);assert.equal(CH.gold,gold);
    toTitle();await flush()
  }
  console.log('通过 · 双主城七键、天赋/背包/社交红点、取消防误走、旧按钮、好友公会聊天原位返回、角色背包、拍卖行与集合石')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
