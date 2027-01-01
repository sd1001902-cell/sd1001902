'use strict';
// 固定队与实际入场。独立内存档、模拟时钟。页面重载使用新脚本上下文。
// 旅人名单跟着本地日期走，固定时区，换台机器跑结果一样。
process.env.TZ='Asia/Ho_Chi_Minh';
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
  // 空位逐个点开，从旅人里自己挑一位。不点一键补齐，空位仍须手动邀请。
  function hire(){
    for(let j=0;j<5;j++){
      const s=q().K.S[j];
      if(s.self||q().K.B[j])continue;
      const k=MEET.visitors(q()).findIndex(m=>TREE[m.c].some(t=>(t.role||'dps')===s.r)&&!q().K.B.some(v=>v?.n===m.n));
      check.ok(k>=0,'有旅人可挑');
      press('ksseat',j);press('kstab','visitors');press('kssel','v'+k);press('kspick');
    }
  }
  const snapshot=()=>q().K.B.map(m=>m&&!m.self?[m.n,m.sp,khGuildOutfit(m,LV_CAP,true).il]:null);
  function verify(g,plan){
    check.deepEqual(g.party.map(u=>u.kind==='bot'?[u.name,u.tree,u.il]:null),plan);
    for(const [j,u] of g.party.entries()){
      if(u.kind!=='bot')continue;
      const m=q()?.K.B[j]||roster()[j];
      check.equal(u.meetSpec,TREE[m.c][m.sp].n);
      check.equal(roleOf(u),TREE[m.c][m.sp].role||'dps');
      if(roleOf(u)==='tank')check.equal(ksTankStyle(u),ksTankStyle(m),'集合石的拉怪风格与实际进本一致');
      // 进本技能按玩家默认栏核对，集合石旧版的强制补位栏仍供团本使用。
      const ch=newChar(CH.fac,m.r,m.c,'技能对照');ch.lv=LV_CAP;
      for(const j of botTrees(m.c,m.sp))for(const t of TREE[m.c][j].t)
        for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
      khMainSet(ch,m.sp);lvLearn(ch);khMainBarRefresh(ch);
      check.deepEqual(u.sk,charStats(ch).sk,'五人本使用本主修的玩家默认栏');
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
    press('kind','five');for(let i=0;i<4;i++)press('invite');press('save');
    check.equal(CH.meetStone['5_0'].filter(Boolean).length,4,'连点邀请，逐个空位入队');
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
    for(const kind of ['five','raid','ks']){
      press('kind',kind);
      check.equal(view().includes('一键补齐'),kind!=='five','只有满级团本与自组秘境可手动补位');
      check.equal(roster().filter(Boolean).length,1,'只切换活动不会替玩家招人')
    }
    check.match(view(),/data-ms-act="ksgo" data-v="" class="big" disabled/);
    press('ksgo');check.ok(!G&&CH.keystone.lv===11&&view().includes('已集结 2/5')&&view().includes('先选满五人'),'缺人不开、不塞人、不降层');
    hire();check.ok(view().includes('已集结 5/5'));
    const style=ksTankStyle(roster()[0])+'型';
    check.match(style,/^(稳健|均衡|激进)型$/);
    check.ok(view().split('class="ms-recruit"')[0].includes(style),'固定队列表显示坦克风格');
    press('kssel','m0');check.ok(view().includes('拉怪 · '+style),'选中固定队坦克查看风格');
    press('kssel','m1');check.ok(!view().includes('拉怪 · '),'治疗不显示拉怪风格');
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
  if(mode==='loans'){
    // 抽取同一批次的全部中档旅人，包含原装低于借装线的角色。看过候选不能写档。
    const visitors=MEET.visitors(q()).filter(m=>m.raidTier===1);
    let low=0;
    for(const m of visitors){
      const j=K.S.findIndex(s=>!s.self&&s.r===(TREE[m.c][m.sp].role||'dps'));
      const old=roster()[j];roster()[j]=m;
      if(Object.values(khGuildOutfit(m,LV_CAP).eq).some(id=>ITEM[id]?.il<ksIl(KS_MIN)))low++;
      const before=khGuildOutfit(m,LV_CAP,true);
      check.ok(khNewRaidRecruit(m,LV_CAP));
      const run=G=newDungeon(charStats(CH),'ruins',888,{ks:{lv:6,own:true}});
      check.ok(meetApply(run));
      const u=run.party[j];roster()[j]=old;
      check.equal(u.il,before.il);
      check.deepEqual(heroEq(u),before.eq);
    }
    check.ok(low>0);return;
  }
  if(mode==='week'){
    const now=Date.now();Date.now=()=>now+7*86400000;
    press('ksgo');check.ok(!G&&view().includes('已跨周')&&CH.keystone.lv===10);
    press('ksgo');check.equal(G.ks.lv,10);check.equal(CH.keystone.lv,9);return;
  }
  if(mode==='again'){press('ksgo');verify(G,JSON.parse(expected));return}
  let buttons=[],shown='';
  popup=(title,html,list)=>{buttons=list;shown=html};
  const action=re=>{
    const button=buttons.find(b=>re.test(b.t));
    check.ok(button,'缺少 '+re+'，当前按钮 '+buttons.map(b=>b.t));
    return button.fn;
  };
  function clear(inTime=true){
    G.result='win';G.state='done';G.ks.done=true;
    const time=G.ks.limit+(inTime?-1:1);
    G.ks.res={time,limit:G.ks.limit,inTime,up:inTime?1:-1,deaths:0,sup:KS_NEED};
    ksPayNow(G);ksShowResult();
  }
  if(['chain','fail','pack','change'].includes(mode)){
    press('ksgo');
    const party=()=>G.party.map(u=>[u.name,u.soc,u.tree,roleOf(u),u.ai.slot]);
    const original=party();
    if(mode==='fail'){
      const put=localStorage.setItem;
      localStorage.setItem=()=>{throw Error('满盘')};clear();
      check.ok(!G.ks.saved);
      const k=G.ks,tally=()=>JSON.stringify([CH.bag,CH.keystone,CH.crewMem,CH.khCrewGear,SAVE.soc.P.map(p=>p.kit)]);
      const old=tally();action(/重试保存/)();check.equal(tally(),old);
      localStorage.setItem=put;action(/重试保存/)();check.ok(k.saved);saved();
      const key=CH.keystone.lv;
      localStorage.setItem=()=>{throw Error('写入失败')};action(/下一把/)();
      check.equal(k,G.ks);check.equal(CH.keystone.lv,key);check.equal(tally(),old);
      localStorage.setItem=put;action(/重试保存/)();action(/下一把/)();
      check.notEqual(k,G.ks);check.equal(G.ks.lv,key);saved();return;
    }
    if(mode==='pack'){
      CH.bag=Array(khBagCap(CH)).fill('d1_hands');clear();
      check.equal(G.ks.out.got,'hold');check.match(shown,/待领取/);
      action(/去待领取/)();check.ok(!G&&CH.khStash.length);action(/返回背包/);return;
    }
    if(mode==='change'){
      clear();
      const before=CH.keystone.lv,now=Date.now(),resultButtons=buttons;
      const rewards=()=>JSON.stringify([CH.gold,CH.bag,CH.khStash,CH.kills,CH.xp]);
      const paid=rewards();
      check.equal(CH.lv,LV_CAP);check.equal(before,12);
      Date.now=()=>now+7*86400000;
      action(/下一把/)();
      check.equal(buttons,resultButtons,'满级跨周直返集合石，不应出现离线领奖弹窗');
      check.ok(!G&&q().kind==='ks');check.equal(CH.keystone.lv,before-1);
      check.equal(khRestLeft(CH),0);check.equal(rewards(),paid,'跨周不能额外发奖');
      saved();return;
    }
    const first=G.ks.lv;
    for(let i=0;i<5;i++){
      const old=G,k=G.ks,bag=CH.bag.length;
      clear(i!==2);check.equal(CH.bag.length,bag+1);
      const out=k.out, key=CH.keystone.lv;check.equal(key,k.lv+(i===2?-1:1));
      const go=action(/下一把/);go();go();ksPayNow(old);
      check.ok(G!==old);check.equal(G.ks.lv,key);check.equal(CH.keystone.lv,key-1);
      check.equal(k.out,out);check.equal(CH.bag.length,bag+1);
      check.deepEqual(party(),original);check.equal(JSON.stringify(CH.meetStone),data);
      for(const [j,m] of roster().entries())if(m)check.deepEqual(heroEq(G.party[j]),khGuildOutfit(m,40,true).eq);
      saved();
    }
    check.equal(G.ks.lv,first+3);
    // 模拟仅一名申请人在再开前掉线。预览确认后替补相同专精，不改甲乙队。
    const gone=G.party.findIndex(u=>Number.isInteger(u.soc)),id=G.party[gone].soc;
    check.ok(gone>=0);
    clear();const online=socOnline;socOnline=(w,p,t)=>p.i!==id&&online(w,p,t);
    action(/下一把/)();check.match(shown,/临时补位/);action(/继续出发/)();
    check.notEqual(G.party[gone].name,original[gone][0]);
    check.deepEqual(party()[gone].slice(2),original[gone].slice(2));
    check.equal(JSON.stringify(CH.meetStone),data);saved();
    console.log('连续5次按键，实名、职责、专精、站位、实装、同局防重发与临时补位通过');
    return;
  }
  if(mode==='join'){
    press('kstab','find');check.ok(!view().includes('"ksgo"'));
    const withTank=ksGroups().slice(0,5).find(g=>g.mem.some(m=>m.r==='tank'));
    if(withTank){
      const p=socWorld().P[withTank.mem.find(m=>m.r==='tank').i];
      press('kssel','c'+withTank.id);
      check.ok(view().includes('拉怪 · '+ksTankStyle(p)+'型'),'别人的队伍按在队坦克显示风格');
      press('kssel','c'+withTank.id);
    }
    const g=ksGroups().find(g=>g.low);check.ok(g);
    const i=ksGroups().indexOf(g);if(i>=5)press('kspage',1);
    press('kssel','c'+g.id);press('ksapply');
    check.ok(view().includes('"ksjoin"')&&!view().includes('"ksgo"'));
    press('ksjoin');check.ok(G&&!G.ks.own);check.equal(CH.keystone.lv,11);check.equal(G.ks.team.length,4);
    clear();action(/再找一辆/)();check.ok(!G&&q().kind==='ks'&&q().ksTab==='find');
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
  hire();check.equal(roster()[1].sp,h);
  const m=roster()[1];check.equal(m.n,'换职责');
  const namesake=ksApplicants()[0].i;
  const alt=newChar('star','zhong','mage',socWorld().P[namesake].n);alt.lv=40;alt.keystone={...CH.keystone};addChar(alt);open();
  check.ok(!CH.meetStone&&view().includes('已集结 1/5'));
  check.ok(!ksApplicants().some(a=>a.i===namesake)&&!ksGroups().some(g=>g.mem.some(m=>m.i===namesake)),'不能招募与玩家同名的队友');
  hire();check.equal(q().K.B.filter(m=>m.self).length,1);
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]
  .replace('return {open,apply,replace,chatSlots};','return {open,apply,replace,chatSlots,current:()=>session,sheet,visitors:ksTravelers};')
  .replace('/* party05-end */',()=>';globalThis.probe='+test+';');
let saved,expected,afterRun;
for(const mode of ['setup','join','start','again','week','talents','chain','fail','pack','change','loans']){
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
