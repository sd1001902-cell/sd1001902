'use strict';
// node tests/eco-gather-test.cjs index.html。只在正式构建的临时内存角色中注入样例点。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  const flush=async()=>{for(let i=0;i<36;i++)await Promise.resolve()};
  let time=1798500000000;
  Date.now=()=>time;Math.random=mkRng(170);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','warrior','杏林');ch.lv=40;eachSkillBar(ch,lvLearn);
  assert(addChar(ch));enterCity();await flush();
  const mod=khEco.get('gather'),book=()=>khEco.read(CH).gather,mats=()=>khEco.read(CH).mats;
  const shop=()=>{
    Capital.service('quarter');
    assert.match($('#nbody').innerHTML,/data-kheco="quarter"/);
    assert.doesNotMatch($('#nbody').innerHTML,/data-kheco="gather"/);
    assert.equal(Capital.tutors().length,10);
    mod.open(()=>{buildNpc('');uiShow('npc')});
    assert.equal(SCREEN,'pop')
  };
  const footer=t=>{
    const b=$('#pbtns').children.find(v=>v.textContent===t);
    assert(b?.onclick,'找不到 '+t);b.onclick()
  };
  const click=k=>{
    const btn=$('#pbody').querySelectorAll('.btn').find(v=>v.dataset.k===k);
    assert(btn?.onclick,'按钮 '+k);btn.onclick()
  };
  const pick=k=>click('pick-'+k);
  const leaveShop=()=>{click('back');assert.equal(SCREEN,'npc');closeNpc()};
  const teach=k=>{
    const n=Capital.tutors().find(n=>n.key===k);
    if(SCREEN==='pop')click('back');
    if(SCREEN==='npc')closeNpc();
    const d=G.pine;Object.assign(d.p,Capital.approach(n.kind));
    G.player.x=d.p.x*d.K;G.player.y=d.p.y*d.KY;
    assert(Capital.tap(n.x,n.y-8));assert.equal(SCREEN,'pop')
  };
  const leaveTutor=()=>{footer('告辞');assert.equal(SCREEN,'play')};
  const freeze=()=>JSON.stringify([ch.khEco,ch.pot,ch.gold,ch.bag]);
  const unchanged=fn=>{const s=freeze();fn();assert.equal(freeze(),s)};
  const diskFailure=fn=>{
    const write=localStorage.setItem;
    try{
      localStorage.setItem=()=>{throw Error('测试写盘失败')};
      unchanged(fn)
    }finally{localStorage.setItem=write}
  };
  function reload(){
    const raw=JSON.parse(localStorage.getItem(SAVE_KEY));
    khCheckImport(raw);
    const saved=raw.chars.find(c=>c.id===ch.id);
    assert.equal(JSON.stringify(saved.khEco),JSON.stringify(ch.khEco));
    ch.khEco=saved.khEco
  }
  assert(mod.valid({})&&khEco.valid(ch.khEco));assert.equal(ch.khEco,undefined);
  for(const bad of [1,null,[],{free:1},{skills:null},{skills:['mine','mine']},{skills:['mine','wood','skin']},
    {skills:['constructor']},{xp:{fish:1.5}},{xp:{ore:1}},{xp:{mine:51}},{at:-1},{at:1e25},
    {at:1,ready:{field14x:1}},{at:1,ready:{field14x:180002}},{at:1,ready:{constructor:2}},{ready:{}},
    {skins:['']},{skins:['a','a']},{skins:['<img>']},{skins:['x'.repeat(97)]},
    {skins:Array.from({length:1025},(_,i)=>'corpse'+i)},{at:1,ready:Object.fromEntries(Array.from({length:257},(_,i)=>['field14-'+i,55]))}
  ])assert.equal(mod.valid(bad),false);
  assert.throws(()=>khCheckImport({...SAVE,chars:[{...ch,khEco:{...khEco.read(ch),gather:{skills:['x']}}}]}));
  shop();assert.equal(ch.khEco,undefined);
  teach('mine');diskFailure(()=>footer('学习采矿'));footer('学习采矿');leaveTutor();teach('skin');footer('学习剥皮');leaveTutor();shop();
  pick('fish');assert.match($('#pbody').innerHTML,/已学 2 \/ 2/);assert.equal($('#pbtns').children.length,0);assert($('#pbody').querySelector('[data-k="findTutor"]'));assert(!$('#pbody').innerHTML.includes('学习钓鱼'));assert.equal(book().skills.join(','),'mine,skin');
  teach('mine');unchanged(()=>{footer('放弃采矿');footer('取消')});leaveTutor();
  console.log('通过 · 旧档、异常记录、主城双选和取消放弃');

  let list=[],drawn=[],actions=[],heard=[],consumed=false;
  const install=(name,methods)=>khEco.get(name)?Object.assign(khEco.get(name),methods):khEco.add(name,methods);
  install('field14',{nodes:()=>list});install('field23',{nodes:()=>list});
  install('art',{node:(c,k,t,x,y,s)=>drawn.push([k,t,x,y,s]),action:(c,k)=>actions.push(k)});
  install('sound',{play:k=>heard.push(k)});
  install('loot',{tap:()=>consumed});
  const node=(skill='mine',tier=1,id='field14-ore')=>({skill,tier,id,x:G.player.x+36,y:G.player.y,dx:35,dy:-16});
  const screen=n=>W2S(n.x+n.dx,n.y+n.dy);
  const tap=()=>khEcoScene.tap(G,...screen(list[0]));
  const draw=()=>{drawn=[];mod.draw(CX,G)};
  const tick=(n=90)=>{for(let i=0;i<n;i++)mod.tick(G,TICK)};
  const collect=()=>{assert(tap());tick()};
  const point=(x,y)=>{
    const k=CSSH/LH;
    const e={clientX:ROT?window.innerWidth-y*k:x*k,clientY:ROT?x*k:y*k,pointerId:42,preventDefault(){}};
    onDown(e);onUp({...e,type:'pointerup'})
  };
  list=[node()];assert(!tap());draw();assert(!drawn.length);
  assert(await Journey.warp('pine'));khSetMode(0);
  // 站到发任务的人跟前：章节的「说话」按键要压过采集。
  ch.lv=1;ch.posts={v:1,south:{i:0,w:0,on:0,n:{}}};
  G.pine.quest.refresh();{const q=G.pine.quest.info();assert.equal(q.id,'npc');South.enter('pine',q.at);khSetMode(0)}
  slowTick();
  const pine=G,p=G.player,oldBag=JSON.stringify(ch.bag),oldGold=ch.gold;
  const ore=node();list=[ore,{...ore,x:ore.x+90000},node('skin'),node('mine',9)];
  const initial=HUD.ctxOn;
  assert.match(initial?.s||'',/^和.+说话$/);
  draw();assert.equal(drawn.length,1);assert.equal(HUD.ctxOn,initial);ch.lv=40;
  assert.equal(drawn[0][2],screen(ore)[0]);assert.equal(drawn[0][3],screen(ore)[1]);
  const originalRng=G.rnd;
  G.rnd=()=>{throw Error('误用战斗随机数')};
  assert(!mod.tap(G,-999,-999));
  consumed=true;unchanged(collect);consumed=false;
  for(const n of [node('herb'),node('mine',2),{...ore,x:p.x+150}]){
    list=[n];unchanged(collect)
  }
  for(const n of [node('skin'),node('mine',0),node('mine',1,'wrong'),{...ore,dy:NaN}]){
    list=[n];assert(!tap())
  }
  list=[ore];
  unchanged(()=>{assert(tap());tick(10);draw();assert(actions.includes('mine'));assert(tap());tick()});
  for(const [obj,key,value] of [[p,'alive',false],[p,'combat',true],[p,'stun',1],[p,'cast',{}],
    [p,'x',p.x+2],[G.input,'mx',1],[G,'state','done'],[G.pine.fight,'battle',()=>true],[HUD,'mapBig',true]]){
    unchanged(()=>{
      assert(tap());tick(8);const old=obj[key];obj[key]=value;tick(1);obj[key]=old;tick()
    })
  }
  unchanged(()=>{assert(tap());tick(4);uiShow('menu');uiShow('');tick()});
  unchanged(()=>{assert(tap());tick(4);list=[];tick(1);list=[ore];tick()});
  unchanged(()=>{assert(tap());tick(4);G={...pine};tick(1);G=pine;tick()});
  for(const patch of [{kind:'dungeon'},{kind:'arena'},{kind:'bg'},{ks:{}},{raid:true},{qlFerry:true}]){
    G={...pine,...patch};assert(!tap());draw();assert(!drawn.length);G=pine
  }
  assert(!heard.length);
  diskFailure(collect);assert(!heard.length);
  assert(khEco.tx(ch,d=>khEco.change(d,'mine1',999999)));unchanged(collect);
  assert(khEco.tx(ch,d=>khEco.change(d,'mine1',-999999)));
  // 近身动作位只在闲置时出现。经原 HUD 命中和原指针事件开始读条。
  HUD.ctxOn=null;draw();assert.match(HUD.ctxOn.s,/采矿/);
  hudCtxLayout(90);const r=HUD.ctx;point(r.x+r.w/2,r.y+r.h/2);tick();
  assert.equal(mats().mine1,1);assert.equal(book().xp.mine,1);assert.equal(heard.join(','),'gather');
  assert.equal(ch.gold,oldGold);assert.equal(JSON.stringify(ch.bag),oldBag);reload();
  time-=3600000;assert(!tap());time+=3600000+89999;assert(!tap());
  time++;collect();assert.equal(mats().mine1,2);
  for(let i=0;i<18;i++){time+=90000;collect()}
  assert.equal(book().xp.mine,20);
  list=[node('mine',2,'field14-iron')];collect();assert.equal(mats().mine2,1);
  assert.equal(book().xp.mine,21);
  console.log('通过 · 距离、战斗、打断、选点优先级、满包和写盘回滚、刷新与熟练度');
  const corpse={id:'beast:1',tier:1,x:p.x+8,y:p.y};
  const skin=c=>mod.skin(ch,c);
  for(const patch of [{id:''},{tier:0},{tier:1.5},{tier:2},{x:NaN},{y:p.y+200}])assert(!skin({...corpse,...patch}));
  assert(!mod.skin({...ch},corpse));
  p.combat=true;assert(!skin(corpse));p.combat=false;
  diskFailure(()=>assert(!skin(corpse)));
  assert(skin(corpse));assert.equal(heard.at(-1),'skin');list=[];draw();assert.equal(actions.at(-1),'skin');
  reload();unchanged(()=>assert(!skin(corpse)));
  assert.equal(mats().skin1,1);assert.equal(book().xp.skin,1);
  assert(skin({...corpse,id:2}));assert(!skin({...corpse,id:'2'}));
  G.rnd=originalRng;
  await Journey.home();await flush();
  assert(!skin({...corpse,id:3}));
  teach('skin');footer('放弃剥皮');footer('确认放弃');leaveTutor();
  teach('fish');footer('学习钓鱼');leaveTutor();
  assert(await Journey.warp('marsh'));khSetMode(0);
  assert(!skin({...corpse,id:3,x:G.player.x,y:G.player.y}));
  list=[node('fish',1,'field23-fish')];
  point(...screen(list[0]));
  for(let i=0;i<15/TICK&&mod.fishing(G)?.phase!=='bite';i++){
    NOW+=TICK;khEcoScene.tick(G,TICK);tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
    if(!(G.tick%6))slowTick();draw()
  }
  assert.equal(mod.fishing(G)?.phase,'bite');assert(!mats().fish1);
  point(...screen(list[0]));
  assert.equal(mats().fish1,1);assert.equal(heard.at(-1),'fish');assert(!KH_FAULT.n);
  console.log('通过 · 剥皮归属、读档防重与青岚泽正式点按和战斗循环');

  await Journey.home();await flush();teach('mine');footer('放弃采矿');footer('确认放弃');leaveTutor();
  assert.equal(book().xp.mine,21);assert.equal(mats().mine1,20);
  teach('wood');footer('学习伐木');leaveTutor();
  assert(await Journey.warp('youshan'));khSetMode(0);
  list=[node('wood',1,'field23-cedar')];collect();assert.equal(mats().wood1,1);
  await Journey.home();await flush();teach('wood');footer('放弃伐木');footer('确认放弃');leaveTutor();
  teach('herb');footer('学习采药');leaveTutor();
  assert(await Journey.warp('zhuolu'));khSetMode(0);
  list=[node('herb',1,'field14-grass')];
  for(let i=0;i<200;i++){time+=180000;collect()}
  assert.equal(book().xp.herb,200);
  for(let tier=2;tier<=4;tier++){
    time+=180000;list=[node('herb',tier,'field14-grass'+tier)];collect();
    assert.equal(mats()['herb'+tier],1);assert.equal(book().xp.herb,200)
  }
  assert.equal(Object.keys(book().ready).length,1);
  await Journey.home();await flush();shop();pick('mine');assert.match($('#pbody').innerHTML,/熟练度 21 \/ 200/);
  const thresholds={mine:[20,60,120],herb:[24,72,144],skin:[16,48,96],wood:[22,66,132],fish:[14,42,84]};
  const jobNames={mine:'锻造',herb:'炼金',skin:'制皮',wood:'木工',fish:'烹饪'};
  const grades=['初级','中级','高级','特级'];
  unchanged(()=>{
    for(const [key,need] of Object.entries(thresholds)){
      pick(key);
      const html=$('#pbody').innerHTML;
      assert(!html.includes('give-')&&!html.includes('换药'));
      if(!book().skills.includes(key))for(const min of need)assert(html.includes('级 / '+min+' 次'));
      for(let i=0;i<4;i++){
        assert(html.includes(grades[i]));
        click('recipe-'+key+(i+1));
        const panel=$('#pbody').innerHTML;
        assert(panel.includes('生活工坊')&&panel.includes(jobNames[key]+'　熟练度'));
        assert(panel.includes('data-kc-mat="'+key+(i+1)+'"'));
        click('back')
      }
    }
    click('makeTab');assert.match($('#pbody').innerHTML,/所需材料/);click('gather');assert.match($('#pbody').innerHTML,/材料包 · 钓鱼/);
    time-=90000;pick('mine');assert.match($('#pbody').innerHTML,/设备时间回拨/);time+=90000
  });
  const prior=ch.khEco;leaveShop();reload();assert.equal(JSON.stringify(ch.khEco),JSON.stringify(prior));
  const alt=newChar('star','zhong','hunter','寒溪');
  assert(addChar(alt));enterCity();await flush();assert.equal(G.pine.zone,'sun');
  assert.equal(alt.khEco,undefined);shop();teach('skin');footer('学习剥皮');leaveTutor();
  assert.equal(book().skills.join(','),'skin');assert.equal(Object.keys(mats()).length,0);
  assert.equal(JSON.stringify(ch.khEco),JSON.stringify(prior));
  console.log('通过 · 其余三门、四阶、二百封顶、双城隔离、二十种物料直达配方、时钟提示和取消换药')
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
