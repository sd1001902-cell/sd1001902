'use strict';
// node tests/raid-corpse-test.cjs index.html。团本首领倒下后先摸尸体再掷点（用户 2027-01-02 定）。
// 走正式的每帧循环，只把画面换成空的。每次建临时角色，存档只在内存里。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(8812);
  boot();SND_ON=false;SAVE.set.snd=0;paintLook=()=>{};
  render=drawHud=khDrawTripHud=khDrawOrders=khObjective=ydInfo=drawChatHud=()=>{};
  for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1']])localStorage.setItem('kh_party05_tut_'+k,v);
  let ch=newChar('seal','human','mage','摸金');
  ch.lv=40;ch.qd={q1:1,q11:1};ch.eq=khGuildStarter({c:'mage'},40);
  const raids=['youdu','tianqing','night'];
  for(const d of raids)for(const k of raidBosses(d))ch.dg[k]=1;
  // 自动拾取一直开着，也照样要摸。
  ch.khCorpses={v:1,seq:0,rows:[],auto:true};
  assert(addChar(ch));socWorld();
  const corpse=khEco.get('corpse');
  let view=null,now=1e6;
  popup=(title,html,btns)=>{view={title,html,btns};uiShow('pop')};
  const frames=(n,stop)=>{for(let i=0;i<n;i++){now+=1000/30;khFrame(now);if(stop?.())return true}return false};
  const press=(...names)=>{const b=names.map(n=>view.btns.find(b=>b.t===n&&!b.disabled)).find(Boolean);assert(b,view.btns.map(b=>b.t).join('、'));b.fn()};
  // 把眼前这一箱掷完，停在下一页。
  const rolling=()=>SCREEN==='pop'&&view.html.includes('lrBox');
  function rollOut(){
    const q=ch.khLoot[0];
    for(let i=0;i<30&&ch.khLoot?.[0]===q;i++)press('放弃','继续','收下','稍后领取');
    assert(ch.khLoot?.[0]!==q,'这一箱没掷完')
  }
  function enter(dg,heroic,from){
    G=null;PEND=null;delete ch.khLoot;PAUSED=false;
    const w=raidWeek(ch,heroic);
    w.done.length=0;w.done.push(...raidBosses(dg).slice(0,from));
    enterDungeon(dg,heroic);assert(G?.raid&&!!G.heroic===!!heroic,dg);
    uiShow('');PAUSED=false;G.khBasic=false;
    for(const u of G.units)if(u.team===1&&!u.arena){u.alive=false;u.deadT=99}
    return G
  }
  const boss=(g,id)=>g.bossU.find(u=>u.mob===id);
  function stand(g,b,d=190){
    for(const [i,u] of g.party.entries()){
      const a=1.2+i*.6;
      u.x=u.px=b.x+Math.cos(a)*(d+i*6);u.y=u.py=b.y+Math.sin(a)*(d-20);clampB(g,u);u.px=u.x;u.py=u.y
    }
    frames(6);frames(300,()=>!g.crownTransfer)
  }
  const kingGold=[];
  function slay(g,id){
    const b=boss(g,id);
    stand(g,b);
    for(const u of g.units.slice())if(u.sumBy===b.id&&u.alive)kill(g,u,g.player);
    const purse=ch.gold;
    kill(g,b,g.player);
    frames(60);      // 两秒。以前这时候掷点窗已经自己弹出来了
    // 首领十倍金币：(1+40×0.5)×10×(0.7–1.3)×45%，一只 66–123 金，当场进兜（沉锁那场有两个身子）。小怪一只约 9 金
    assert(ch.gold-purse>=60&&ch.gold-purse<=260,id+' 首领金币 '+(ch.gold-purse));kingGold.push(ch.gold-purse);
    assert(!PEND&&SCREEN==='play',id+' 没摸就弹了窗');
    assert.equal(ch.khLoot.filter(q=>q.boss===id).length,1);
    return b
  }
  const label=()=>{SLOWT=0;frames(1);return HUD.ctxOn?.s||''};
  const searching=()=>!!corpse.motion(G);
  function search(id){
    assert(/^(摸尸体|翻战利品) · /.test(label()),label());
    if(id){const v=corpse.spots(G).find(v=>v.q.boss===id);assert(corpse.tap(G,...W2S(v.x,v.y)))}else HUD.ctxOn.fn();
    assert(frames(240,searching),'没走到尸体边');
    const p=G.player,x=p.x,y=p.y,t=G.t;
    assert(frames(90,rolling),'摸完没弹掷点');
    assert(G.t-t>1.2&&G.t-t<2.4,'翻找时长 '+(G.t-t));assert(p.x===x&&p.y===y)
  }
  const home=()=>assert(G?.kind!=='dungeon'&&SCREEN!=='pop',SCREEN+' '+view.title);
  let seen=0;
  for(const dg of raids)for(const heroic of [false,true]){
    const order=raidBosses(dg),g=enter(dg,heroic,5);
    // 第六王：按互动键走过去，摸完才掷点。只有一个可摸的点。
    const b=slay(g,order[5]);
    assert.equal(corpse.spots(g).length,1);
    assert(label().endsWith(ch.khLoot[0].title.replace('英雄 · ','')),label());
    // 互动键连同手指余量不小于 40×40，不碰技能键、小地图和队友栏。
    hudCtxLayout(176);const f=HUD.ctx,k=[f.x-6,f.y-6,f.x+f.w+6,f.y+f.h+6];assert(k[2]-k[0]>=40&&k[3]-k[1]>=40);
    for(const o of [HUD.map,...HUD.btn,...HUD.frames]){
      const r=o.r||0,[x0,y0,x1,y1]=r?[o.x-r,o.y-r,o.x+r,o.y+r]:[o.x,o.y,o.x+o.w,o.y+o.h];
      assert(k[2]<=x0||k[0]>=x1||k[3]<=y0||k[1]>=y1,'互动键压住了别的键 '+[k,x0,y0,x1,y1])
    }
    search();assert(dist(g.player,b)<100);
    rollOut();assert(!ch.khLoot&&SCREEN==='play'&&!PAUSED);assert.equal(corpse.spots(g).length,0);
    frames(90);assert(SCREEN==='play'&&!PEND&&!/摸尸体/.test(label()),'同一具不能再摸');
    // 尾王：摸尸体、掷点、通关页，一步接一步。
    boss(g,order[6]).alive=false;boss(g,order[6]).r3done=1;
    slay(g,order[7]);
    assert(g.state==='play'&&g.khWon>0);assert.equal(corpse.spots(g).length,1);
    const spent=g.khWon;
    search();assert(!view.title.includes('打通了'));
    rollOut();assert(frames(60,()=>SCREEN==='pop'),'没出通关页');
    assert(view.title.includes('打通了')&&!ch.khLoot&&g.khWon===spent);
    assert(view.html.includes(Math.floor(spent/60)+' 分 '+Math.floor(spent%60)+' 秒'),'通关用时不算摸尸体');
    press('回主城');home();
    assert.equal(raidWeek(ch,heroic).done.filter(k=>k===order[7]).length,1);seen+=2
  }
  // 推摇杆就中断，东西还在，站住能重来。
  let g=enter('youdu',false,2);
  slay(g,'t_tuo');label();HUD.ctxOn.fn();assert(frames(240,searching));
  frames(12);KEYS.d=1;frames(3);assert(!searching()&&FX.toast.s.includes('停下了'));
  frames(4);KEYS.d=0;assert(!PEND&&SCREEN==='play'&&ch.khLoot.length===1);
  assert(!frames(60,searching),'中断后不能自己接着摸');
  // 点画面上的尸体也行。点得到的地方不小于 40×40。
  const at=corpse.spots(g)[0],[X,Y]=W2S(at.x,at.y);
  for(const [x,y] of [[-20,-38],[20,0]])assert(corpse.tap(g,X+x,Y+y));
  assert(!corpse.tap(g,X+90,Y));
  assert(frames(240,searching)&&frames(90,rolling));rollOut();
  // 手动不替玩家走。基础自动时手离开屏幕，自己走过去摸一遍再弹窗。
  slay(g,'t_qiongqi');assert(!frames(240,searching)&&SCREEN==='play');
  g.khBasic=true;
  assert(frames(150,()=>!!khWalk.goal)&&frames(240,searching)&&frames(90,rolling),'没有自己去摸');rollOut();
  // 没摸就打下一个：两具各留各的，先摸哪具先分哪箱，不跟着一起弹。
  g.khBasic=false;
  slay(g,'t_lei');const first=ch.khLoot[0],nx=boss(g,'t_hundun');
  stand(g,nx);engage(g,nx,g.player);nx.combat=true;
  assert(khDungeonFighting(g)&&khCanRetreat(g),'有没摸的尸体也能撤退');
  assert(khGearLocked(ch),'交战时不能借没分的箱子换装');
  assert(!corpse.offer(g),'交战时不出摸尸体');
  slay(g,'t_hundun');assert.equal(ch.khLoot.length,2);assert.equal(corpse.spots(g).length,2);
  search('t_hundun');assert(view.html.includes('<strong>浑沌</strong>'));rollOut();
  assert(SCREEN==='play'&&ch.khLoot.length===1&&ch.khLoot[0]===first&&corpse.holds(g,first));
  // 换了区够不着，战利品跟着抬到脚边。
  const p=g.player;
  p.x=p.px=boss(g,'t_fei')?.x??g.map.arenas[0].x;p.y=p.py=g.map.arenas[0].y+120;clampB(g,p);p.px=p.x;p.py=p.y;
  frames(3);const bag=corpse.spots(g)[0];
  assert(bag.bag&&dist(bag,p)<120,'没跟过来');assert(label().startsWith('翻战利品 · '));
  // 没摸就回城，进城先补这一箱，只有一份。
  enterCity();assert(rolling()&&view.html.includes('<strong>鸓</strong>'));
  const kills=ch.dg.t_lei;rollOut();assert(!ch.khLoot);home();assert.equal(ch.dg.t_lei,kills);
  // 没摸就刷新：重新读档进游戏，照样补，不重掷。
  g=enter('tianqing',true,1);slay(g,'tq_kunpeng');
  const sealed=JSON.stringify(ch.khLoot);assert(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  G=CH=null;loadGame();pickChar(0);ch=CH;assert.equal(JSON.stringify(ch.khLoot),sealed);
  khReturnFromRest();assert(rolling()&&ch.khLoot.length===1&&ch.khLoot[0].heroic);rollOut();assert(!ch.khLoot);home();
  // 存不进盘时不丢，留在原页重试。
  g=enter('tianqing',false,0);slay(g,'tq_xiqu');search();
  const write=khWriteDisk;khWriteDisk=()=>false;press('放弃');assert(view.html.includes('khPendingLoot')&&ch.khLoot.length===1);
  khWriteDisk=write;press('重试保存');rollOut();
  // 团灭站起来，没摸的还在。
  slay(g,'tq_kunpeng');raidRespawn(g);frames(6);assert.equal(corpse.spots(g).length,1);search();rollOut();
  // 三祝、双生石像鬼只留一个点。
  slay(g,'tq_xiangliu');search();rollOut();
  slay(g,'tq_chen');assert.equal(corpse.spots(g).length,1);search();rollOut();
  g=enter('night',false,0);slay(g,'nt_gargoyle');assert.equal(corpse.spots(g).length,1);search();rollOut();
  // 换场景：坐囚车、坐船、上升降台的路上不出互动键，到站后战利品在脚边，只有一份。
  for(const [dg,from,id,ride] of [['youdu',1,'t_taowu',g=>raidTripStart(g,'prison',g.map.regions[1])],['tianqing',1,'tq_kunpeng',g=>raidTripStart(g,'cloud',g.map.regions[1])],
    ['night',1,'nt_wolf',g=>crownTransitStart(g,g.map.regions[1])],['night',5,'nt_siren',g=>crownTransitStart(g,g.map.regions[3])]]){
    g=enter(dg,false,from);slay(g,id);const q=ch.khLoot[0];assert(ride(g),dg+' 没出发');
    SLOWT=0;frames(20);assert(g.crownTransfer&&!/摸尸体|战利品/.test(HUD.ctxOn?.s||''),'路上不能摸');
    assert(frames(400,()=>!g.crownTransfer));frames(40);
    assert(ch.khLoot.length===1&&ch.khLoot[0]===q&&corpse.spots(g).length===1,id);
    if(!/^(摸尸体|翻战利品) · /.test(label()))throw Error(id+' 到站后够不着 '+JSON.stringify(corpse.spots(g).map(v=>[v.x-g.player.x,v.y-g.player.y,v.ready,v.bag])));
    search();rollOut()
  }
  // 摸到一半切后台：东西已经在存档里，回来还能摸，摸完也只有一份。
  g=enter('night',false,1);slay(g,'nt_wolf');label();HUD.ctxOn.fn();assert(frames(240,searching));frames(10);
  khSuspendGame();assert(JSON.parse(khReadDisk()).chars[SAVE.cur].khLoot.length===1&&PAUSED);
  khSuspended=false;PAUSED=false;khWaitResume=false;uiShow('');LAST=now;
  if(!frames(90,rolling)){assert(!searching()&&ch.khLoot.length===1);search()}
  rollOut();assert(!ch.khLoot);
  // 尾王和全队一起倒下也算打通：不报团灭，队友被扶起来，尸体照样能摸。
  for(const [dg,id] of [['youdu','t_taotie'],['tianqing','tq_gonggong'],['night','nt_dragon']]){
    g=enter(dg,false,7);slay(g,id);
    const wild=g.units.find(u=>u.team===1&&!u.arena&&u.pk);
    if(wild){wild.alive=true;wild.hp=wild.hpMax;wild.deadT=0;wild.x=wild.px=g.player.x+120;wild.y=wild.py=g.player.y;wild.combat=true}
    for(const u of g.party)kill(g,u,null);
    assert(g.state==='play');frames(700,()=>g.party.every(u=>u.alive)&&!raidFighting(g));
    assert(g.state==='play'&&!PEND&&SCREEN==='play'&&g.party.every(u=>u.alive),id+' 打通后又团灭了 '+g.state);
    frames(50);assert(corpse.spots(g).length===1&&ch.khLoot.length===1);
    if(wild){wild.alive=false;wild.deadT=99}
    frames(10);search();rollOut();assert(frames(60,()=>SCREEN==='pop')&&view.title.includes('打通了'));press('回主城');home()
  }
  // 打通了没摸就走，先掷点，再出通关页，最后回城。
  for(const heroic of [false,true]){
    g=enter('night',heroic,7);slay(g,'nt_dragon');
    enterCity();assert(G===g&&rolling());rollOut();
    assert(view.title.includes('打通了')&&!ch.khLoot);press('回主城');home()
  }
  // 五人本照旧：首领倒下自己弹掷点窗。
  PAUSED=false;enterDungeon('ruins');uiShow('');PAUSED=false;
  const dog=G.dg.stages.find(s=>s.boss).boss;
  G.stage.boss=dog;G.ev=[{k:'clear',boss:dog,i:0,last:0}];metaEvents();G.ev=[];
  assert(PEND?.boss===dog&&PEND.t===1.8&&!corpse.spots(G).length);
  assert.deepEqual(khFaults().map(f=>f.text),[]);
  console.log('首领当场给的金币',kingGold.length,'只，平均',Math.round(kingGold.reduce((a,b)=>a+b,0)/kingGold.length));
  console.log('通过 · 三座团本普通和英雄 '+seen+' 王先摸后掷，开着自动拾取也要摸；中断重来、手动不代走、基础自动自己去摸；连打两王各摸各的、换区跟到脚边；囚车、坐船、升降台到站后跟到脚边；回城、刷新、切后台、存盘失败、团灭都不丢不重；和尾王同归于尽也算打通；尾王先摸、再掷点、再通关页，没摸就走也一样；五人本不变')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
