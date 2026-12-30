'use strict';
// node tests/life37-test.cjs index.html。两城实景入口，只用内存临时角色。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  const flush=async()=>{for(let i=0;i<32;i++)await Promise.resolve()};
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const craft=khEco.get('craft'),gather=khEco.get('gather'),mentors=khEco.get('profession');
  const body=()=>$('#pbody').innerHTML.split('</style>').pop();
  const button=k=>$('#pbody').querySelector('[data-k="'+k+'"]');
  const tap=k=>{
    const b=button(k);assert(b?.onclick&&!b.disabled,k);b.onclick()
  };
  const entry=()=>$('#cbar').querySelector('[data-k="craft"]').onclick();
  const labels={mine:'采矿',herb:'采药',skin:'剥皮',wood:'伐木',fish:'钓鱼'};
  const data=()=>JSON.stringify([CH.gold,CH.khEco,CH.bag]);
  for(const [f,r,z] of [['seal','human','bell'],['star','zhong','sun']]){
    const ch=newChar(f,r,'hunter',z==='bell'?'西柳':'东青');
    ch.lv=30;assert(addChar(ch));await Journey.home();await flush();
    assert.equal(G.pine.zone,z);
    const before=data(),home=[G.pine.p.x,G.pine.p.y].join('/');
    entry();assert.equal(SCREEN,'pop');assert.match(body(),/生活工坊/);
    assert(button('gather')&&button('makeTab'));
    tap('job-cook');tap('tier-2');tap('gather');
    const stale=button('pick-wood');
    tap('pick-herb');stale.onclick();assert.match(body(),/材料包 · 采药/);
    tap('makeTab');assert.match(body(),/烹饪　熟练度/);assert.match(body(),/中级鱼胶/);
    tap('gather');assert.match(body(),/材料包 · 采药/);
    for(const [key,label] of Object.entries(labels)){
      tap('pick-'+key);
      const n=mentors.find(key),page=body();
      assert(page.includes(n.area)&&page.includes(n.who)&&page.includes('找'+label+'导师'));
      assert.equal((page.match(/class="kgStock"/g)||[]).length,4);
      assert.match(page,/已学 0 \/ 2/);
      for(let t=1;t<=4;t++){
        const id=key+t;
        assert(page.includes(khEco.catalog[id].name));
        tap('recipe-'+id);
        assert(body().includes('data-kc-mat="'+id+'"')&&body().includes('返回采集'));
        tap('back');assert.equal(body(),page)
      }
    }
    tap('stock');assert.match(body(),/「工坊」的「生产」页/);
    tap('buff');tap('orders');tap('gather');assert.match(body(),/材料包 · 钓鱼/);
    const oldFind=button('findTutor');
    tap('back');assert.equal(SCREEN,'play');assert(!PAUSED);
    assert.equal([G.pine.p.x,G.pine.p.y].join('/'),home);
    entry();oldFind.onclick();assert.match(body(),/所需材料/);tap('back');
    let returned=0;
    gather.open(()=>returned++,'skin');assert.match(body(),/材料包 · 剥皮/);assert.match(body(),/返回导师/);
    tap('recipe-skin3');tap('back');tap('back');assert.equal(returned,1);
    craft.open(()=>returned++,{bag:true});
    assert.match(body(),/随身工坊/);assert(!button('gather')&&!button('findTutor')&&!button('orders'));
    tap('back');assert.equal(returned,2);
    assert.equal(data(),before);assert.equal(ch.khEco,undefined);
    toTitle();await flush()
  }
  console.log('通过 · 两城底栏、五门导师、四十次材料与配方往返、切页记忆、旧按钮失效、随身工坊和未学角色只读')
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});
