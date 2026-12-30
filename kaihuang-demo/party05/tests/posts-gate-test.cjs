'use strict';
// node tests/posts-gate-test.cjs [index.html]
// 从野外门口进五人本：离开、撤退放弃、打通后回来、再打一趟，都回到进门的地方，任务栏接着指路。从主城集合石进的仍回主城。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  const settle=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;for(const k of ['field','dg'])localStorage.setItem('kh_party05_tut_'+k,'1');
  const {QL:L,QPts,QFerry:F}=Ridge,gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const btns=()=>[...$('#pbtns').children],push=async t=>{const b=btns().find(b=>b.textContent===t);assert(b,'没有「'+t+'」，只有 '+btns().map(b=>b.textContent));b.onclick();await settle()};
  const fight=()=>{G.pull=true;G.cleared=false;assert(khCanRetreat(G),'撤退键没亮')};
  const hero=async lv=>{SAVE.chars.length=0;G=null;const ch=newChar('seal','human','warrior','戊');ch.lv=lv;for(const s of SLOTS){const id=greenFor('warrior',s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}addChar(ch);enterCity();await settle()};
  for(const [zone,gate,dg,lv,name] of [['youshan','s09','xuangong',28,'幽都山'],['zhuolu','g12','liubo',38,'涿鹿'],['zhuolu','g16','tiangui',38,'涿鹿']]){
    await hero(lv);assert(await Journey.warp(zone));await settle();
    const list=KhPosts.chain(zone,CH),i=list.findIndex(p=>p.waves.some(w=>w.jobs.some(j=>j.dg===dg)));
    CH.posts[zone]={i,w:0,on:1,n:{}};
    const inside=async()=>{L.setup(gate);L.status();assert(HUD.ctxOn.s.startsWith('进入'),HUD.ctxOn.s);HUD.ctxOn.fn();await settle();assert.equal(G.dgId,dg);assert(!G.ks)};
    const back=msg=>{assert(G?.ridge&&!Capital.active(),msg+'没回野外');assert.equal(G.ridge.id,gate,msg);assert(gap(G.player,QPts[gate])<260,msg+'离门口太远');assert.equal(KhPosts.here()?.chap,zone);assert(!PAUSED);assert.equal(SCREEN,'play');assert.equal(HUD.track[0].id,'head')};
    // 菜单里离开
    await inside();khAskExit();await push('离开');back('离开后');
    // 撤退放弃
    await inside();fight();khRetreatPrompt(true);await push('放弃，回'+name);back('放弃后');
    // 团灭后离开
    await inside();showWipe();await push('离开副本');back('团灭后');
    // 打通：再打一趟，再回来，任务栏改成去交差
    await inside();KhPosts.clear(dg);G.cleared=true;showResult();assert(!btns().some(b=>b.textContent==='回主城'));await push('再打一趟');
    assert.equal(G.dgId,dg);assert(G.ridgeGate);for(const j of KhPosts.view(zone,CH).jobs)for(let n=j.have;n<j.need;n++)KhPosts.clear(j.dg);
    showResult();await push('回'+name);back('打通后');assert.equal(HUD.track[1].mark,'?');assert(HUD.ctxOn);
    // 主城集合石进的回主城
    assert(Journey.home());await settle();enterDungeon(dg,false);await settle();assert.equal(G.dgId,dg);assert(!G.ridgeGate);enterCity();await settle();assert(Capital.active()&&!G.ridge,'从主城进的没回主城');
    console.log(DUNGEON[dg].n+' 回'+name+'门口')
  }
  // 青岚泽：凶水泽
  await hero(18);assert(await Journey.warp('marsh'));await settle();const at={id:QL.state.id,x:G.player.x,y:G.player.y};
  QFerry.enter();await settle();assert.equal(G.dgId,'xiong');khAskExit();await push('离开');assert(G.ql&&!Capital.active()&&QL.state.id===at.id&&gap(G.player,at)<60,'凶水泽没回门口');
  QFerry.enter();await settle();fight();khRetreatPrompt(true);await push('回青岚泽');assert(G.ql&&!Capital.active());
  QFerry.enter();await settle();QFerry.result();await push('回青岚泽');assert(G.ql&&gap(G.player,at)<60);
  console.log('凶水泽 回青岚泽门口');
  // 区域地图上的等级跟着据点和怪窝
  for(const [zone,lv,want] of [['youshan',28,{s01:'20–22',s07:'22–24',s09:'28–30',s13:'24–26',s17:'26–28'}],['zhuolu',38,{g02:'30–32',g12:38,g16:'38–40',g18:'36–38'}]]){
    await hero(lv);assert(await Journey.warp(zone));await settle();const s=L.region(G).sites;
    for(const id in want)assert.equal(s.find(a=>a.id===id).lv,want[id],id);
    console.log(zone+' '+s.map(a=>a.n+a.lv).join(' '))
  }
}).catch(e=>{console.error(e.stack||e);process.exitCode=1});
