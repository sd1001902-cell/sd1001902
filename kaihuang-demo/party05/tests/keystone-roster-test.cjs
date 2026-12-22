'use strict';
// 固定队与实际入场。独立内存档、模拟时钟。页面重载使用新脚本上下文。
const fs=require('node:fs'),vm=require('node:vm'),check=require('node:assert/strict');
function test(mode){
  loadGame();SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};popup=()=>{};
  const node=document.querySelector('#s-meet'),q=()=>MEET.current();
  function press(act,v=''){
    const args='data-ms-act="'+act+'" data-v="'+v+'"';
    check.ok(node.innerHTML.includes(args),'界面缺少 '+args);
    node.onclick({target:{closest:()=>({dataset:{msAct:act,v:String(v)},disabled:false})}});
  }
  const open=()=>openMeetKs(()=>{}), roster=()=>CH.meetStone.ks_0;
  const saved=()=>khCheckImport(JSON.parse(khReadDisk()));
  const view=()=>node.innerHTML;
  const snapshot=()=>q().K.B.map(m=>m&&!m.self?[m.n,m.sp,khGuildOutfit(m,LV_CAP,true).il]:null);
  function verify(g,plan){
    check.deepEqual(g.party.map(u=>u.kind==='bot'?[u.name,u.tree,u.il]:null),plan);
    for(const [j,u] of g.party.entries()){
      if(u.kind!=='bot')continue;
      const m=q()?.K.B[j]||roster()[j];
      check.equal(u.meetSpec,TREE[m.c][m.sp].n);
      check.equal(roleOf(u),TREE[m.c][m.sp].role||'dps');
      check.deepEqual(u.sk,MEET.sheet(m,LV_CAP).sk);
      check.equal(u.il,khGuildIl(heroEq(u)));
      check.deepEqual(heroEq(u),khGuildOutfit(m,LV_CAP,true).eq,'申请页与进本后的装备逐件一致');
      if(m.id===undefined)check.ok(u.il>=46,'临时旅人至少46装等');
    }
    check.deepEqual(g.party.map(roleOf),['tank','heal','dps','dps','dps']);
  }
  if(mode==='setup'){
    const ch=newChar('star','zhong','mage','秘境排查');ch.lv=LV_CAP;ch.qd.q11=1;
    ch.keystone={dg:'ruins',lv:11,wk:weekKey(Date.now())};addChar(ch);socWorld();open();
    check.match(view(),/已集结 1\/5/);
    press('kind','five');press('fill');press('save');
    const old=JSON.stringify(CH.meetStone['5_0']);
    press('kind','ks');check.match(view(),/已集结 1\/5/);
    press('ksteam',1);press('ksimport');press('kscopy',0);
    check.equal(JSON.stringify(CH.meetStone.ks_1),old,'导入不改变原名册');
    press('ksteam',0);check.match(view(),/已集结 1\/5/);
    const apps=ksApplicants(),a=apps.find(m=>m.r==='dps')||apps[0];
    check.ok(a);const p=socWorld().P[a.i],aff=ksAffixes(11);
    crewMem(p.n).ksm=Object.fromEntries(aff.map((id,i)=>['ruins_'+id,i+8]));
    press('kssel','a'+a.i);
    check.ok(!view().includes('"kskick"')&&view().includes('8/12')&&view().includes('9/12'));
    check.ok(view().includes('装等 '+a.il));
    const sp=TREE[p.c].findIndex((t,i)=>i!==botTree(p.c,p.n)&&(t.role||'dps')==='dps');
    if(sp>=0)press('ksspec',sp);
    press('kspick',a.i);
    const j=roster().findIndex(m=>m?.id===p.i);
    check.ok(j>=0);check.ok(view().includes('已集结 2/5'));
    const kicked=p.kick;press('kskick',a.i);check.equal(p.kick,kicked);
    press('kscancel');check.equal(p.kick,kicked);
    press('ksgo');check.ok(!G&&CH.keystone.lv===11&&view().includes('已集结 5/5'),'缺人先预览，不降层');
    check.equal(roster()[j].id,p.i);if(sp>=0)check.equal(roster()[j].sp,sp);
    const keep=snapshot();
    // 人满后指定替换另一个输出。不能为了收人自动顶掉第一人。
    press('kstab','visitors');
    const li=MEET.visitors(q());
    const r=li.findIndex(m=>['hunter','rogue','mage'].includes(m.c)&&!roster().some(v=>v?.n===m.n));
    check.ok(r>=0);press('kssel','v'+r);
    const val=(li[r].sp+1)%3;press('ksspec',val);press('kspick');
    check.deepEqual(snapshot(),keep);
    const dest=j===4?3:4;press('ksassign',dest);
    check.equal(roster()[dest].n,li[r].n);check.equal(roster()[dest].sp,val);
    check.equal(roster()[j].id,p.i);
    press('ksspec',li[r].sp);check.equal(roster()[dest].sp,li[r].sp);
    press('kssave');saved();const stable=snapshot();
    press('back');SOC.shift+=600000*5;open();
    check.deepEqual(snapshot(),stable,'换批后名单不变');
    press('ksteam',1);check.equal(JSON.stringify(CH.meetStone.ks_1),old);
    press('ksteam',0);check.equal(JSON.stringify(CH.meetStone['5_0']),old);
    check.deepEqual(snapshot(),stable);
    const bad=JSON.parse(khReadDisk());bad.chars[bad.cur].meetStone.ks_0[0].sp=9;
    check.throws(()=>khCheckImport(bad),/秘境固定队/);
    return JSON.stringify(stable);
  }
  pickChar(0);open();const K=q().K;
  check.equal(JSON.stringify(snapshot()),expected,'新脚本重登');
  const data=JSON.stringify(CH.meetStone);
  if(mode==='week'){
    const now=Date.now();Date.now=()=>now+7*86400000;
    press('ksgo');check.ok(!G&&view().includes('已跨周')&&CH.keystone.lv===10);
    press('ksgo');check.equal(G.ks.lv,10);check.equal(CH.keystone.lv,9);return;
  }
  if(mode==='again'){press('ksgo');verify(G,JSON.parse(expected));return}
  if(mode==='join'){
    press('kstab','find');check.ok(!view().includes('"ksgo"'));
    const g=ksGroups().find(g=>g.low);check.ok(g);
    const i=ksGroups().indexOf(g);if(i>=5)press('kspage',1);
    press('kssel','c'+g.id);press('ksapply');
    check.ok(view().includes('"ksjoin"')&&!view().includes('"ksgo"'));
    press('ksjoin');check.ok(G&&!G.ks.own);check.equal(CH.keystone.lv,11);check.equal(G.ks.team.length,4);
    check.equal(JSON.stringify(CH.meetStone),data);return;
  }
  if(mode==='start'){
    const plan=snapshot();
    for(const dg of KS_DG){
      const g=newDungeon(charStats(CH),dg,713,{ks:{lv:8,own:true}});
      check.ok(meetApply(g));verify(g,plan);
    }
    press('ksgo');check.equal(CH.keystone.lv,10);check.equal(G.ks.lv,11);
    verify(G,plan);check.equal(G.meetTeam.key,'ks_0');saveGame();saved();return;
  }
  // 职责可变的职业逐个验证。如果职责冲突，保持原队。
  let count=0;
  const original=K.B.slice();
  for(const c of CLS_LIST)for(let i=0;i<3;i++){
    const r=TREE[c][i].role||'dps',j=K.S.findIndex(s=>s.r===r&&!s.self);
    K.B=original.slice();const m=crewPerson('演练'+count,c);m.sp=i;K.B[j]=m;
    const plan=snapshot();press('kssave');
    const g=newDungeon(charStats(CH),'ruins',400+count,{ks:{lv:2,own:true}});
    check.ok(meetApply(g));verify(g,plan);count++;
  }
  check.equal(count,18);
  K.B[0]={...crewPerson('换职责','paladin'),sp:TREE.paladin.findIndex(t=>t.role==='tank')};
  const h=TREE.paladin.findIndex(t=>t.role==='heal');
  press('kssave');press('kssel','m0');press('ksspec',h);check.match(view(),/位已满/);
  press('kssel','m1');press('kspick',K.B[1].id??'');
  press('kssel','m0');press('ksspec',h);
  check.equal(roster()[0],null);check.equal(roster()[1].sp,h);check.equal(roster()[1].n,'换职责');
  press('ksfill');check.equal(roster()[1].sp,h);
  const m=roster()[1];check.equal(m.n,'换职责');
  const namesake=ksApplicants()[0].i;
  const alt=newChar('star','zhong','mage',socWorld().P[namesake].n);alt.lv=40;alt.keystone={...CH.keystone};addChar(alt);open();
  check.ok(!CH.meetStone&&view().includes('已集结 1/5'));
  check.ok(!ksApplicants().some(a=>a.i===namesake)&&!ksGroups().some(g=>g.mem.some(m=>m.i===namesake)),'不能招募与玩家同名的队友');
  press('ksfill');check.equal(q().K.B.filter(m=>m.self).length,1);
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]
  .replace('return {open,apply,replace,chatSlots};','return {open,apply,replace,chatSlots,current:()=>session,sheet,visitors:ksTravelers};')
  .replace('/* party05-end */',()=>';globalThis.probe='+test+';');
let saved,expected,afterRun;
for(const mode of ['setup','join','start','again','week','talents']){
  const disk=new Map(mode==='again'?afterRun:saved),math=Object.create(Math);let seed=998;
  math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},innerHTML:'',textContent:'',
    replaceChildren(){},appendChild(){},remove(){},querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
  const meet=el(),env={check,expected,console,Math:math,performance:{now:()=>0},
    Date:class extends Date{static now(){return new Date(2027,0,6,20,30).getTime()}},
    document:{hidden:true,head:el(),createElement:el,querySelector:s=>s==='#s-meet'?meet:el(),querySelectorAll(){return []}},
    window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
  vm.runInNewContext(src,env);const answer=env.probe(mode);
  if(mode==='start')afterRun=new Map(disk);
  if(mode==='setup'){saved=new Map(disk);expected=answer}
}
console.log('通过 · 秘境独立甲乙队，导入与重登、换批、换人、谢绝确认、熟练度、真实装等、五本实战阵容与18主修技能、加入别队、跨角色隔离');
