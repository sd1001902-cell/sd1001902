'use strict';
// node tests/keystone-ui-test.cjs [index.html]。山海秘境的界面流程：秘境碑入口、面板按钮、开本先降一层、计时条和地面画、
// 不掉普通首领战利品、团灭弹窗、结算、半路回城、秘境里不能换人、普通五人本结算提示。只用内存存档、临时角色和假页面。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','mage','秘境碑试跑');
  ch.lv=LV_CAP;ch.qd.q11=1;ch.eq={weapon:KH_LEGEND.mage};
  for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_mage_'+part;
  addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let last=null;
  popup=(title,html,btns)=>{last={title,html,btns:btns.map(b=>b.t),fn:btns.map(b=>b.fn)};uiShow('pop')};
  const wk=weekKey(Date.now());

  // 开关（线上默认开，?ks=0 关）关着时：副本页没有秘境碑，主城不放热点
  check.equal(KS_ON,true,'线上默认打开');KS_ON=false;
  openDgPick();check.equal(last.btns[0],'集合石');
  ksSpot();check.equal(ELS.has('sp-ks'),false);
  KS_ON=true;
  openDgPick();check.equal(last.btns[0],'秘境碑','开了以后副本页第一个键是秘境碑');
  ksSpot();check.ok(ELS.has('sp-ks'),'主城出现秘境碑');
  check.ok(ELS.get('sp-ks').innerHTML.includes('还没有镇石'));

  // 面板：没有镇石只能找队伍；有镇石能开始、组人，有周宝箱能开
  ksPanel();check.deepEqual(last.btns,['找队伍','返回']);check.ok(last.html.includes('满级打通'));
  CH.keystone={dg:'ruins',lv:4,wk};CH.ksChest={lv:6,wk:wk-7};
  ksPanel();check.deepEqual(last.btns,['开始 · 4 层','组人','找队伍','开周宝箱','返回']);
  check.ok(last.html.includes('4 层')&&last.html.includes(ksDgN('ruins')));
  for(const a of ksAffixes(KS_TOP))check.ok(last.html.includes(KS_AFF[a].n),'面板列出本周词缀 '+a);
  last.fn[3]();check.equal(last.title,'周宝箱 · 挑一个部位');check.deepEqual(last.btns,['返回']);
  ksSpot();check.ok(ELS.get('sp-ks').innerHTML.includes('4 层'));
  // 找队伍和组人能互相跳，返回回到秘境碑
  ksPanel();last.fn[2]();check.equal(last.title,'找队伍');check.deepEqual(last.btns,['刷新','用我的镇石组人','返回']);
  last.fn[1]();check.equal(last.title,'组人');check.deepEqual(last.btns,['开始 · 4 层','找队伍','返回']);
  last.fn[2]();check.equal(last.title,'秘境碑');

  // 集合石顶栏的「山海秘境」：没满级也看得到，点了在底栏说 40 级开放；满级点了打开秘境碑面板，返回回到集合石
  const meetEl=document.createElement('div'),q0=document.querySelector;meetEl.replaceChildren=()=>{};
  document.querySelector=s=>s==='#s-meet'?meetEl:q0(s);
  const press=(act,v='')=>meetEl.onclick({target:{closest:()=>({dataset:{msAct:act,v},disabled:false})}});
  CH.lv=30;openMeetStone('ruins',()=>{});
  check.ok(meetEl.innerHTML.includes('>山海秘境<'),'没满级集合石也有山海秘境键');
  press('ksfind');check.ok(meetEl.innerHTML.includes('40 级开放'),'没满级点了说怎么开');
  press('modal','dg');check.ok(/山海秘境<\/b>.*40 级开放/.test(meetEl.innerHTML),'选择副本里也有山海秘境');
  press('ksfind');check.ok(!meetEl.innerHTML.includes('选择副本')&&meetEl.innerHTML.includes('满级打通任意五人本'),'点了关掉选单、底栏说怎么开');
  CH.lv=LV_CAP;openMeetStone('ruins',()=>{});last=null;
  press('modal','dg');check.ok(meetEl.innerHTML.includes('镇石 '+ksDgN(CH.keystone.dg)),'满级选单写着自己的镇石');press('modal','');
  press('ksfind');check.equal(last.title,'秘境碑','满级从集合石打开秘境碑');check.ok(last.btns.includes('找队伍')&&last.btns.includes('组人'));
  meetEl.innerHTML='';last.fn[last.btns.indexOf('返回')]();check.ok(meetEl.innerHTML.includes('集合石'),'返回回到集合石');
  KS_ON=false;openMeetStone('ruins',()=>{});check.ok(!meetEl.innerHTML.includes('山海秘境'),'关掉开关集合石不显示');KS_ON=true;
  press('back');document.querySelector=q0;

  // 开本：镇石先降一层并存档，进本按原来的层数
  ksStart();
  check.ok(G&&G.ks&&G.ks.lv===4&&G.ks.pre&&G.ks.own&&G.dgId==='ruins');
  check.equal(CH.keystone.lv,3,'进本先降一层');
  check.equal(JSON.parse(DISK.get(SAVE_KEY_PROBE())).chars.find(c=>c.name==='秘境碑试跑').keystone.lv,3,'降层写进了存档');
  check.deepEqual(G.ks.aff,ksAffixes(4));
  check.equal(G.ks.go,false);check.equal(ksTime(G),0,'开怪前不计时');
  setAuto(true);

  // 右上角计时条、地上的毒滩和火圈画得出来
  const ctx=new Proxy({measureText:()=>({width:20})},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});
  G.ks.pools.push({x:G.player.x,y:G.player.y,r:70,t:3,acc:0});G.ks.fire={u:G.player.id,end:G.t+3,acc:0};
  ksHud(ctx,G,HUD.map);ksDraw(ctx,G,1);
  G.ks.pools.length=0;G.ks.fire=null;

  // 打一遍：首领不发普通战利品，团灭弹的是秘境的弹窗
  let wipes=0,guard=0;
  while(G.state!=='done'&&guard++<120000){
    tickG(G);metaEvents();drainEvents(G);
    if(PEND){const p=PEND;PEND=null;
      if(p.fn===showWipe){p.fn();wipes++;check.equal(last.title,'团灭');check.deepEqual(last.btns,['本区重来','放弃秘境']);last.fn[0]()}
      else p.fn();
    }
  }
  check.equal(G.state,'done','二层以上的本能打完');
  check.ok(!CH.khLoot||!CH.khLoot.length,'秘境首领不进普通战利品');
  check.ok(G.ks.res,'有结算');check.ok(G.ks.go&&G.ks.res.time>60,'开怪以后才开始计时');
  const res=G.ks.res;
  ksShowResult();
  check.ok(last.title.includes('4 层'));check.deepEqual(last.btns,['回城']);
  check.ok(last.html.includes(res.inTime?'限时打通':'超时打通')&&last.html.includes('class="ksit"'),'结算的装备一行横排');
  check.ok(CH.ksBest.ruins&&CH.ksBest.ruins.lv===4);
  check.equal(CH.keystone.lv,res.inTime?Math.min(KS_TOP,4+res.up):KS_MIN+1,'结算按原来的层数升降');
  check.ok(CH.ksScore>0);
  const lvAfter=CH.keystone.lv;
  last.fn[0]();check.equal(G,null,'回城');check.equal(CH.keystone.lv,lvAfter,'结算后回城不再扣层');

  // 半路回城：这把结束，镇石停在进本时降过的那一层
  CH.keystone={dg:'xiong',lv:6,wk};
  ksStart();check.equal(CH.keystone.lv,5);
  for(let i=0;i<600;i++){tickG(G);G.ev.length=0}
  showWipe();check.equal(last.title,'团灭');check.deepEqual(last.btns,['本区重来','放弃秘境']);
  // 秘境里点队友：只能看，不能踢
  const bot=G.party.find(u=>u.kind==='bot');
  openCrewCard(bot);check.ok(!last.btns.includes('踢出')&&!last.btns.includes('换人'));check.ok(last.html.includes('不能中途换人'));
  const g=G;last={fn:[]};enterCity();
  check.ok(g.ks.paid&&g.ks.done);check.equal(CH.keystone.lv,5,'半路回城不再多扣');
  loadGame();check.equal(CH.keystone.lv,5);

  // 普通五人本打通：没镇石的满级角色在结算里得到一块
  CH.keystone=null;
  G={kind:'dungeon',dgId:'tiangui',result:'win',party:[]};
  ksNormalNote(G);check.ok(CH.keystone&&CH.keystone.lv===KS_MIN);check.ok(NOTES.some(s=>s.includes('得到一块镇石')));
  G=null;
  // 存档里其他角色没被动过
  check.equal(SAVE.chars.filter(c=>c.keystone).length,1);
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=907;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// 假页面：热点按 id 记下来，其他节点都是能写属性的空壳
const ELS=new Map(), NOTES=[];
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(e){if(e.id)ELS.set(e.id,e)},appendChild(){},remove(){ELS.delete(this.id)},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(_,h){NOTES.push(h)},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el(),
  querySelector:s=>/^#(sp-ks|ks-css)$/.test(s)?ELS.get(s.slice(1))||null:el(),querySelectorAll(){return []}};
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},ELS,NOTES,DISK:disk,
  SAVE_KEY_PROBE:()=>[...disk.keys()].find(k=>{try{return Array.isArray(JSON.parse(disk.get(k)).chars)}catch{return false}}),
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
console.log('通过 · 秘境碑入口与开关、面板按钮、开本先降层并存档、计时条与地面画、首领不发普通战利品、团灭弹窗、结算升降层、半路回城、秘境里不能换人、普通本结算给镇石、集合石的山海秘境入口');
