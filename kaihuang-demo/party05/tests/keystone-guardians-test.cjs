'use strict';
// 读取实际游戏构建，只使用内存角色。五张地图各走六条支路，核对头领数量、身份、打断与重整。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check(js?.includes('function twGuardIndex('),'请先构建含秘境头领的游戏入口');
function exercise(){
  loadGame();KS_ON=true;
  CH=newChar('star','zhong','mage','巡路');CH.lv=LV_CAP;CH.qd.q11=1;
  SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);
  const fresh=(id='ruins',lv=20,a=5,b=10)=>G=newDungeon(ps,id,45119,{auto:true,ks:{lv,aff:['jiuying'],trail:[a,b]}});
  const indexes=g=>groups.map((s,i)=>i).filter(i=>twGuardIndex(g,i)>=0);
  const enter=(g,i)=>{
    const q=g.tw,room=groups[i][0];
    q.beaten=groups.map((s,j)=>j<i);q.next=i;
    setupStage(g,0);
    check.equal(q.where,room);
    const group=g.units.filter(e=>e.twIdx===i&&e.alive);
    check.equal(group.length,groups[i][4].split(' ').length,'头领没有增加小怪');
    check.equal(group.filter(e=>e.twGuard).length,1);
    const e=group[twGuardIndex(g,i)];
    check(e.twGuard&&e.elite&&e.ksBig&&e.name.startsWith('头领'));
    check(e.def!==MOB[e.mob]&&e.def.art!==MOB[e.mob].art,'不能改动共用模板');
    return e;
  };
  for(const dg of KS_DG){
    const low=fresh(dg,4);check.equal(indexes(low).length,0,'低层不出头领');
    for(const a of [3,4,5])for(const b of [9,10]){
      const g=fresh(dg,15,a,b),list=indexes(g);
      check.deepEqual(list.map(i=>rooms[groups[i][0]].zone),[6,11,14],dg+' 头领分布');
      for(const i of list){
        check(!groups[i].extra&&!twRequired(i));
        const preview=twPullPack(g,i);
        check(preview[twGuardIndex(g,i)].elite,'预判时也要认出头领');
        const e=enter(g,i);check.equal(e.mob,preview[twGuardIndex(g,i)].mob);
        const before=e.hpMax;
        twGuardSpawn(g,e,i,twGuardIndex(g,i));check.equal(e.hpMax,before,'重复初始化不叠加');
      }
    }
  }
  {
    const g=fresh('xiong',10),i=indexes(g)[0],e=enter(g,i);
    const key=e.ksKey,hp=e.hpMax;
    check(twSkip(g)&&g.tw.skipped[i]);twVisit(g,3);
    check(!g.byId[e.id]&&!g.tw.beaten[i]&&!g.ks.dead[key],'绕过只会卸载，不能计击杀');
    check(twAimRoom(g,2));
    const back=g.units.filter(m=>m.alive&&m.twGuard);
    check.equal(back.length,1,'折返只恢复原来的一只头领');
    check.equal(back[0].ksKey,key);check.equal(back[0].hpMax,hp);
  }
  function combat(lv){
    const g=fresh('ruins',lv),i=indexes(g)[0],e=enter(g,i);
    twGuardTick(g,20);check(!e.bc&&!e.combat,'不得远程开怪');
    engage(g,e,g.tank);
    const peer=g.units.find(u=>u!==e&&u.twIdx===i);
    peer.bc={intr:1};twGuardTick(g,5);check(!e.bc,'已有打断条时应后移');
    peer.bc=null;
    g.ks.castT=12;twTick(g,TICK);
    check(e.bc?.twGuard&&e.bc.intr&&e.bc.n==='怒号'&&e.bc.dur===2.6);
    check.equal(g.intr.eid,e.id);check(!g.ev.some(v=>v.k==='ksCast'),'不能同时出九婴啼');
    check.equal(g.ev.filter(v=>v.k==='ksGuardCast').length,1);
    return {g,e,i}
  }
  {
    const {g,e,i}=combat(15);
    check(tryIntr(g,g.player,e));check(!e.bc&&e.stun===3&&e.ksSoftUntil===g.t+5);
    check.equal(g.ks.reviewCasts.kick,1);
    const hp=e.hp;ksExploit(g,e,100);check.equal(hp-e.hp,30,'五秒内易伤三成');
    g.t+=5;ksExploit(g,e,100);check.equal(hp-e.hp,30,'五秒后不再易伤');
    kill(g,e,g.player);check(g.ks.dead[e.ksKey]);
    retryStage(g);check(!g.units.some(u=>u.twIdx===i&&u.twGuard),'重整不能推举新头领');
  }
  for(const lv of [5,20]){
    const {g,e}=combat(lv),hp=g.party.map(p=>p.hp);
    mobAI(g,e,2.61);check(!e.bc);
    check.equal(g.ev.filter(v=>v.k==='ksGuardHit').length,1);
    check.equal(ksReview(g).leaks['怒号'],1);
    check(Math.abs(e.twGuard.pct-(lv===5?.24:.45))<1e-6);
    check(g.party.every((p,i)=>p.alive&&p.hp<hp[i]&&hp[i]-p.hp<=Math.ceil(p.hpMax*e.twGuard.pct)),'漏断不能重复乘层数');
  }
  console.log('五图共 30 条路线，头领数量、原有怪组、打断、易伤、怒号和重整均通过');
}
const disk=new Map(),localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
new Script(js.replace('/* party05-end */',()=>';('+exercise.toString()+')();'),{filename:file}).runInNewContext({
  check,console,localStorage,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}
},{timeout:60000});
