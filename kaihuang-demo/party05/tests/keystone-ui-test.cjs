'use strict';
// node tests/keystone-ui-test.cjs [index.html]。山海秘境的界面流程：秘境碑入口、集合石的秘境一类、开本先降一层、计时条和地面画、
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
  openDgPick();check.equal(last.btns[0],'山海秘境','开了以后副本页第一个键是山海秘境');
  // 满级还没有镇石：第一次看到秘境碑就补一块 2 层的并存档（新号不会找不到车又开不了组）
  check.equal(CH.keystone,undefined);
  ksSpot();check.ok(ELS.has('sp-ks'),'主城出现秘境碑');
  check.ok(CH.keystone&&CH.keystone.lv===KS_MIN,'满级就送 2 层镇石');check.ok(ELS.get('sp-ks').innerHTML.includes(KS_MIN+' 层'));
  loadGame();check.ok(CH.keystone&&CH.keystone.lv===KS_MIN,'送的镇石存进了档');
  CH.keystone=null;

  // 秘境碑、副本页的山海秘境键都打开集合石的「秘境」一类；集合石顶上分五人本、团本、秘境
  const meetEl=document.createElement('div'),q0=document.querySelector;meetEl.replaceChildren=()=>{};
  document.querySelector=s=>s==='#s-meet'?meetEl:q0(s);
  const press=(act,v='')=>meetEl.onclick({target:{closest:()=>({dataset:{msAct:act,v},disabled:false})}});
  const on=k=>new RegExp('data-ms-act="kind" data-v="'+k+'" class="ms-on"').test(meetEl.innerHTML);
  const sh0=SOC.shift;SOC.shift=new Date(2027,0,6,21,30).getTime()-Date.now();      // 周三晚上，车和申请的人都多
  ksPanel();check.ok(on('ks'),'秘境碑打开集合石的秘境一类');
  check.ok(CH.keystone&&meetEl.innerHTML.includes('送你一块 2 层镇石')&&meetEl.innerHTML.includes('开始 · 2 层'),'打开秘境也补镇石，能直接开组');
  check.ok(meetEl.innerHTML.includes('首领生命 · 2 层基准'),'本人 2 层镇石显示首领加成');
  for(const a of ksAffixes(KS_TOP))check.ok(meetEl.innerHTML.includes(KS_AFF[a].n),'右边列出本周词缀 '+a);
  // 找队伍：点车看详情和申请键，申请以后收了显示进本、没收显示没收
  const cars=ksGroups();check.ok(cars.length>0,'周三晚上有车');
  press('kssel','c'+cars[0].id);check.ok(meetEl.innerHTML.includes(ksDgN(cars[0].dg))&&/data-ms-act="(ksapply|ksnone)"/.test(meetEl.innerHTML),'点车看到详情和申请键');
  check.ok(meetEl.innerHTML.includes('首领生命 · '+(cars[0].lv===2?'2 层基准':'约为 2 层的 '+ksBossHpRatio(cars[0].dg,cars[0].lv).toFixed(2)+' 倍')),'他人镇石按实际地图和层数显示首领加成');
  const fit=cars.find(g=>g.miss.includes(roleOfChar(CH)));
  if(fit){if(fit!==cars[0])press('kssel','c'+fit.id);press('ksapply');const a=KS_SOC.apl[fit.id];check.ok(a,'申请有结果');check.ok(meetEl.innerHTML.includes(a.ok?'data-ms-act="ksjoin"':'没收'),'收了显示进本，没收显示没收')}
  // 没分的新号：有车时总有一辆 2–3 层、不看分、缺自己位置的车，申请一定收
  const sc0=CH.ksBest;CH.ksBest=null;
  for(let h=0;h<24;h++){
    SOC.shift=new Date(2027,0,6,h,5).getTime()-Date.now();KS_SOC.gk='';
    const cs=ksGroups(),low=cs.find(g=>g.lv<=3&&g.miss.includes(roleOfChar(CH)));
    check.ok(!cs.length||low,h+' 点有车就有收新人的低层车');
    if(low){check.equal(low.req,0);const r=ksApplyTo(low);check.equal(r.ok,1,h+' 点低层车收 0 分的新号 '+JSON.stringify(r)+' '+charStats(CH).il+' '+ksScore(CH))}
  }
  CH.ksBest=sc0;SOC.shift=new Date(2027,0,6,21,30).getTime()-Date.now();KS_SOC.gk='';
  // 有镇石：能开车，来申请的人能收能移出，点空位只看这个职责，周宝箱在顶栏
  CH.keystone={dg:'ruins',lv:4,wk};CH.ksChest={lv:6,wk:wk-7};
  ksPanel();check.ok(meetEl.innerHTML.includes('开始 · 4 层')&&meetEl.innerHTML.includes(ksDgN('ruins'))&&meetEl.innerHTML.includes('周宝箱'));
  press('kstab','apps');const apps=ksApplicants();check.ok(apps.length>0,'有人来申请');
  press('kssel','a'+apps[0].i);press('kspick',String(apps[0].i));check.ok(CH.meetStone.ks_0.some(m=>m?.id===apps[0].i),'收进当前角色的秘境甲队');
  check.ok(meetEl.innerHTML.includes('已集结 2/5'),'左边队伍多了一个人');
  press('kspick',String(apps[0].i));check.ok(!CH.meetStone.ks_0.some(m=>m?.id===apps[0].i),'再点移出');
  press('ksseat','0');check.ok(meetEl.innerHTML.includes('只看坦克'),'点空位只看这个职责的申请');press('ksslot','');
  press('kschest');check.equal(last.title,'周宝箱 · 挑一个部位');last.fn[0]();check.ok(on('ks'),'周宝箱返回回到集合石的秘境');
  // 换类别：团本、五人本各列各的副本，选单里不再混着秘境
  press('kind','raid');check.ok(on('raid')&&meetEl.innerHTML.includes('data-ms-act="modal" data-v="dg"'));
  press('modal','dg');check.ok(meetEl.innerHTML.includes('十人团本')&&!meetEl.innerHTML.includes('>星陨遗迹<'),'团本选单只有团本');press('modal','');
  press('kind','five');check.ok(on('five'));press('modal','dg');check.ok(meetEl.innerHTML.includes('五人副本')&&!meetEl.innerHTML.includes('>永夜王庭<'),'五人本选单只有五人本');press('modal','');
  press('kind','ks');check.ok(on('ks'));
  // 没满级：秘境一类写明 40 级开放；关掉开关就没有这一类
  CH.lv=30;press('kind','five');press('kind','ks');check.ok(meetEl.innerHTML.includes('40 级开放'),'没满级说怎么开');CH.lv=LV_CAP;
  KS_ON=false;openMeetStone('ruins',()=>{});check.ok(!meetEl.innerHTML.includes('data-v="ks"'),'关掉开关集合石没有秘境一类');KS_ON=true;
  press('back');document.querySelector=q0;SOC.shift=sh0;KS_SOC.pick.length=0;
  ksSpot();check.ok(ELS.get('sp-ks').innerHTML.includes('4 层'));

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

  // 秘境信息在队伍栏右边、首领血条左边，不叠。拉怪进度写在指挥牌左边。
  {
    const g={...G,tw:{},t:0},tank=g.tank,left=SAFE.l,width=LW;
    const draw=()=>ksOrderNote(g)?.s||'';
    const box=()=>{const seen=[];const q=new Proxy({measureText:t=>({width:[...t].length*9}),moveTo(x){seen.push(x)},lineTo(x){seen.push(x)}},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>(t[k]=v,true)});ksHud(q,G,HUD.map);return [Math.min(...seen),Math.max(...seen)]};
    ksPullCue(g,tank,'plan',1);check.equal(draw(),'');
    ksPullCue(g,g.player,'plan',3);check.equal(draw(),'');
    for(const [w,safe] of [[874,55],[844,47],[711,0],[640,0]]){
      LW=w;SAFE.l=safe;hudLayout();
      const f=HUD.frames[0],[lo,hi]=box(),side=ksInfoSide();check.equal(side,w>640);
      if(side)check.ok(lo>f.x+f.w&&hi<=LW/2-157,'秘境信息夹在队伍栏和首领血条中间');else check.ok(lo>=HUD.map.x,'平板上贴在小地图下面');
      const l=khWheelLayout(G);check.ok(l.btn.y-17>=HUD.map.y+HUD.map.h+(side?0:30)&&l.btn.y+17<HUD.buff.y-HUD.buff.r,'指挥在小地图和大招之间');
      ksPullCue(g,tank,'plan',3);ksPullCue(g,tank,'gather',3);
      check.match(draw(),/拉三组/);
      g.t+=1.1;check.match(draw(),/聚怪中/);
      ksPullCue(g,tank,'ready',3);check.match(draw(),/聚好了/);
      ksPullCue(g,tank,'stop',1);check.match(draw(),/原地打/);
      g.t+=2.1;check.equal(draw(),'');
    }
    LW=width;SAFE.l=left;hudLayout();
    ksPullCue(g,tank,'plan',2);check.match(draw(),/拉两组/);
    g.state='wipe';check.equal(draw(),'');
    ksPullCue(g,tank,'clear');g.state='play';check.equal(draw(),'');
  }

  // 打一遍：首领不发普通战利品，团灭弹的是秘境的弹窗
  let wipes=0,guard=0,atKill=null,counts=0;
  const priorCrew=crewAfterRun;
  crewAfterRun=g=>{counts++;return priorCrew(g)};
  while(G.state!=='done'&&guard++<120000){
    tickG(G);metaEvents();
    if(!atKill&&G.ks?.res){
      check.equal(G.state,'ending');check.ok(G.ks.paid&&G.ks.out&&G.ks.out.item);
      const disk=JSON.parse(localStorage.getItem(SAVE_KEY)),c=disk.chars[disk.cur];
      check.ok(c.ksBest.ruins&&c.ksScore>0,'关页前进度已写入');
      check.equal(c.keystone.lv,CH.keystone.lv);
      check.ok(c.bag.includes(G.ks.out.item)||G.ks.out.got==='hold'||G.ks.out.got==='full');
      atKill=G.ks.out;
      const score=c.ksScore;ksPayNow(G);check.equal(CH.ksScore,score);
    }
    drainEvents(G);
    if(PEND){const p=PEND;PEND=null;
      if(p.fn===showWipe){p.fn();wipes++;check.equal(last.title,'团灭');check.deepEqual(last.btns,['本区重来','放弃 · 掉到 '+CH.keystone.lv+' 层']);last.fn[0]()}
      else p.fn();
    }
  }
  check.equal(G.state,'done','二层以上的本能打完');
  check.deepEqual(Object.keys(G.ks.khOr||{}),['badger','tusk','golem'],'星陨实战三场首领都应进入橙装判定');
  check.ok(!CH.khLoot||!CH.khLoot.length,'秘境首领不进普通战利品');
  check.ok(G.ks.res,'有结算');check.ok(G.ks.go&&G.ks.res.time>60,'开怪以后才开始计时');
  const res=G.ks.res;
  ksShowResult();
  check.ok(atKill&&G.ks.out===atKill);check.equal(counts,1,'结算页不重发队友经验');
  check.ok(last.title.includes('4 层'));check.equal(last.btns[0],'回城');check.match(last.btns.at(-1),/^下一把 · /);
  check.ok(last.html.includes(res.inTime?'限时打通':'超时打通')&&last.html.includes('class="ksit"'),'结算的装备一行横排');
  check.ok(CH.ksBest.ruins&&CH.ksBest.ruins.lv===4);
  check.equal(CH.keystone.lv,res.inTime?Math.min(KS_TOP,4+res.up):KS_MIN+1,'结算按原来的层数升降');
  check.ok(CH.ksScore>0);
  const lvAfter=CH.keystone.lv;
  last.fn[0]();check.ok(khTownField(G)&&G.pine.nativeGame===G,'回城');check.equal(CH.keystone.lv,lvAfter,'结算后回城不再扣层');

  // 半路回城：这把结束，镇石停在进本时降过的那一层
  CH.keystone={dg:'xiong',lv:6,wk};
  ksStart();check.equal(CH.keystone.lv,5);
  for(let i=0;i<600;i++){tickG(G);G.ev.length=0}
  showWipe();check.equal(last.title,'团灭');check.deepEqual(last.btns,['本区重来','放弃 · 掉到 '+CH.keystone.lv+' 层']);
  check.ok(!last.html.includes('class="ks-report" open'));check.match(last.html,/掉到 5 层/);
  // 秘境里点队友：只能看，不能踢
  const bot=G.party.find(u=>u.kind==='bot');
  openCrewCard(bot);check.ok(!last.btns.includes('踢出')&&!last.btns.includes('换人'));check.ok(last.html.includes('不能中途换人'));
  const g=G;last={fn:[]};enterCity();
  check.ok(g.ks.paid&&g.ks.done);check.equal(CH.keystone.lv,5,'半路回城不再多扣');
  loadGame();check.equal(CH.keystone.lv,5);

  // 打到一半网页被系统关掉：下次进城退回原层并说一声，同一把只退一次，每周最多两次。只记在这台设备，不进存档。
  {
    const says=[],real=toast,now=Date.now,book=()=>JSON.parse(localStorage.getItem(SAVE_KEY+'_ksrun'));
    toast=x=>says.push(x);
    const start=(lv=6,dg='xiong')=>{CH.keystone={dg,lv,wk:weekKey(Date.now())};says.length=0;check.ok(ksStart());check.equal(CH.keystone.lv,Math.max(KS_MIN,lv-1))};
    const tick=()=>{tickG(G);metaEvents();G.ev.length=0};
    const back=()=>{G=null;PEND=null;loadGame();enterCity();return CH.keystone.lv};      // 网页没了，重新打开进城
    const reset=()=>localStorage.removeItem(SAVE_KEY+'_ksrun');
    reset();
    start();check.ok(!khSerialize(SAVE).includes('ksrun'),'不进云存档');
    check.equal(back(),6);check.match(says.join(),/网页就关了。镇石退回 6 层/);
    check.equal(JSON.parse(DISK.get(SAVE_KEY)).chars[SAVE.cur].keystone.lv,6,'退回后写进了存档');
    says.length=0;check.equal(back(),6,'同一把只退一次');check.equal(says.length,0);
    // 团灭以后重来，再被关掉，照样算没打完
    start();
    for(const u of G.party)if(u.alive)kill(G,u,null);
    for(let i=0;i<300&&G.state!=='wipe';i++)tick();
    check.equal(G.state,'wipe');khRegroup();tick();
    check.equal(back(),6);check.equal(book().n,2);
    start();check.equal(back(),5,'一周最多两次');check.match(says.join(),/本周已退过 2 次，镇石停在 5 层/);
    says.length=0;check.equal(back(),5);check.equal(says.length,0);
    Date.now=()=>now()+7*864e5;
    start();check.equal(back(),6,'换周重新算');Date.now=now;
    // 自己离开、团灭放弃、超时、正常结算：都不退
    const quits={
      离开副本(){enterCity()},
      团灭放弃(){showWipe();last.fn[1]()},
      打过限时(){G.ks.go=true;G.ks.t0=G.t-G.ks.limit-1;tick()},
      倒地罚时超过限时(){G.ks.go=true;G.ks.t0=G.t;G.ks.deaths=Math.ceil(G.ks.limit/KS_DEATH_S)+1;tick()},
      超时打通(){G.ks.done=true;G.ks.res={time:G.ks.limit*1.2,inTime:false,up:-1,limit:G.ks.limit,deaths:0,sup:KS_NEED};metaEvents();check.ok(G.ks.paid)},
    };
    for(const [n,quit] of Object.entries(quits)){
      reset();start();tick();quit();says.length=0;
      check.equal(back(),5,n+'不该退镇石');check.equal(says.length,0,n);
    }
    // 限时打通已经升过层，不能再被改回去
    reset();start();G.ks.done=true;G.ks.res={time:60,inTime:true,up:3,limit:G.ks.limit,deaths:0,sup:KS_NEED};metaEvents();
    check.equal(back(),9);check.equal(says.length,0);
    // 去别的设备又打过，镇石已经变了，以那边为准
    reset();start();CH.keystone={dg:'ruins',lv:8,wk:weekKey(Date.now())};check.ok(saveGame());
    check.equal(back(),8);check.equal(says.length,0);check.equal(book().run,undefined);
    // 跨到下一周才回来：先退回再按周降一层
    reset();start();G=null;PEND=null;Date.now=()=>now()+7*864e5;loadGame();enterCity();
    check.notEqual(last.title,'休息经验');check.equal(khRestLeft(CH),0); // 满级无休息弹窗，直接显示退回消息。
    check.equal(CH.keystone.lv,5);check.match(says.join(),/镇石退回 5 层/);Date.now=now;
    // 换个角色进城不算，原来那个回来再退
    const alt=newChar('star','zhong','mage','另一个');alt.lv=LV_CAP;alt.qd.q11=1;
    const mine=SAVE.cur;addChar(alt);pickChar(mine);
    reset();start();G=null;PEND=null;loadGame();pickChar(SAVE.chars.length-1);enterCity();
    check.equal(SAVE.chars[mine].keystone.lv,5);check.equal(says.length,0);
    pickChar(mine);enterCity();check.equal(CH.keystone.lv,6);
    delChar(SAVE.chars.length-1);pickChar(mine);
    // 坐别人的车、2 层镇石本来就不掉层，不记
    reset();start(2);check.equal(back(),2);check.equal(says.length,0);
    toast=real;
  }
  // 没打完就走：离开、放弃、团灭三处照实说镇石会怎样，说的层数就是走了以后的层数。坐别人的车、2 层不掉层
  {
    const says=text=>{
      const saw=[];
      khAskExit();saw.push(last.html);
      const pull=khCanRetreat;khCanRetreat=()=>true;PAUSED=false;SCREEN='play';khRetreatPrompt();khCanRetreat=pull;
      check.equal(last.title,'放弃本次战斗？');saw.push(last.html);
      showWipe();saw.push(last.html);
      for(const h of saw)check.ok(h.includes(text)&&!h.includes('不会升层'),text+' ← '+h.slice(0,200));
    };
    CH.keystone={dg:'xiong',lv:12,wk};ksStart();says('镇石从 12 层掉到 11 层');enterCity();check.equal(CH.keystone.lv,11);
    CH.keystone={dg:'xiong',lv:KS_MIN,wk};ksStart();says('2 层是最低的，镇石不会再掉');enterCity();check.equal(CH.keystone.lv,KS_MIN);
    CH.keystone={dg:'xiong',lv:9,wk};ksLaunch('ruins',6,{aff:ksAffixes(6),own:false,host:'小<雨'});
    says('用的是小&lt;雨的镇石，你的不掉层');enterCity();check.equal(CH.keystone.lv,9);
  }
  // 坦克没点群体嘲讽时提示去哪一层点，层数和天赋页一致
  {
    const layer=flag=>'第'+TAL_LAYER_N[Object.values(TAL).find(t=>t.flag===flag).row]+'层',real=toast;let said='';toast=s=>{said=s};
    ksTankTip({player:{cls:'warrior',role:'tank',flags:{}}});
    check.ok(said.includes(layer('t_bashaoe')+'「震怒」')&&said.includes(layer('t_throwtaunt')+'「回旋盾」'),said);
    ksTankTip({player:{cls:'paladin',role:'tank',flags:{}}});check.ok(said.includes(layer('t_masstaunt')+'「号令」'),said);
    toast=real;
  }
  // 主城「城内」展开：六个入口按样式排出来互不重叠，手指点得到，上面让开「收起」键，下面让开工具栏（主城设计高最少 400）
  {
    cityCss();ksCss();const box={};
    for(const [,sel,body] of STYLES.join('').replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)){
      if(!sel.includes('.expanded')||/::after|canvas|first-gate/.test(sel))continue;
      for(const [id] of sel.matchAll(/sp-\w+/g))for(const d of body.split(';')){
        const [k,v='']=d.split(':'),b=box[id]||(box[id]={});
        if(['top','width','height'].includes(k))b[k]=parseFloat(v);
        if(k==='right')b.right=+(v.match(/\+ (\d+)px/)?.[1]||0);
        if(k==='left')check.equal(v,'auto!important',id+' 要脱开街景里的位置');
      }
    }
    const all=Object.entries(box);
    check.deepEqual(all.map(x=>x[0]).sort(),['sp-arena','sp-bg','sp-dg','sp-gate','sp-ks','sp-shop']);
    for(const [id,b] of all){
      check.ok(b.width>=60&&b.height>=40&&b.top>=44+29&&b.top+b.height<=400-56,id+' '+JSON.stringify(b));
      for(const [other,o] of all)if(other!==id)check.ok(b.top+b.height<=o.top||o.top+o.height<=b.top||b.right+b.width<=o.right||o.right+o.width<=b.right,id+' 压住 '+other);
    }
    check.ok(all.every(([id,b])=>/gate|dg/.test(id)||b.top>box['sp-dg'].top),'出城、副本排最上面');
  }

  // 旧档不保存战斗现场。试跑低层和顶层，半路换道、团灭、刷新、重新开本和回城。
  // 读档后直接重新开本也要核对未结局。分别验证周补偿已用满和仍有名额。
  for(const id of KS_DG)for(const lv of [KS_MIN,KS_TOP])for(const used of [KS_BACK_MAX,0]){
    check.ok(ksRunNote(wk,used));
    CH.keystone={dg:id,lv,wk};
    check.ok(ksStart());
    const run=G,k=run.ks,q=run.tw,drop=Math.max(KS_MIN,lv-1);
    check.ok(q && twChoose(run,4,9));
    const pack=i=>run.units.filter(e=>e.team===1&&e.alive&&e.twIdx===i);
    const fight=i=>{
      const mob=pack(i);check.ok(mob.length);
      engage(run,mob[0],run.tank);tickG(run);run.ev.length=0;
      return mob;
    };
    const first=fight(0);
    for(const e of first)kill(run,e,run.tank);
    tickG(run);
    check.equal(k.sup,groups[0][3]);check.equal(q.beaten[0],true);
    const next=fight(1);kill(run,next[0],run.tank);
    const got=k.sup,elapsed=ksTime(run),down=k.deaths;
    for(const u of run.party)if(u.alive)kill(run,u,null);
    for(let j=0;j<300&&run.state!=='wipe';j++)tickG(run);
    check.equal(run.state,'wipe');check.ok(k.deaths>down);
    retryStage(run);
    check.ok(ksTime(run)>=elapsed&&k.go,'重试清掉了计时或罚时');
    check.deepEqual([q.a,q.b],[4,9]);check.equal(k.sup,got);
    check.equal(pack(0).length,0);check.equal(pack(1).length,next.length-1);
    for(const e of fight(1))kill(run,e,run.tank);
    tickG(run);
    check.equal(k.sup,got+groups[1][3]);check.equal(q.beaten[1],true);
    check.equal(groups[q.next][0],1,'进入第一处分岔');
    check.equal(rooms[1].zone,4,'团灭后选路不变');
    check.ok(saveGame());G=null;loadGame();
    check.deepEqual(CH.keystone,{dg:id,lv:drop,wk},'刷新时不重复扣层');
    check.ok(ksStart());
    const returned=lv>KS_MIN&&used<KS_BACK_MAX,openAt=returned?lv:drop;
    check.equal(G.ks.lv,openAt,'重新开本先核对上一趟断线补偿');
    check.equal(ksRunBook().n,used+Number(returned));
    check.equal(G.ks.sup,0);
    check.equal(G.tw.where,0);check.equal(G.tw.next,0);check.ok(!G.tw.beaten.some(Boolean));
    check.ok(!G.tw.skipped.some(Boolean));check.ok(!G.tw.wall);
    check.deepEqual(G.ks.dead,{});check.equal(G.ks.deaths,0);check.equal(G.ks.go,false);
    enterCity();loadGame();
    check.deepEqual(CH.keystone,{dg:id,lv:Math.max(KS_MIN,openAt-1),wk},'每次新开只扣一次');
    check.equal(ksRunBook().n,used+Number(returned),'主动回城不增加退层次数');
  }

  // 普通五人本打通：没镇石的满级角色在结算里得到一块
  CH.keystone=null;
  G={kind:'dungeon',dgId:'tiangui',result:'win',party:[]};
  ksNormalNote(G);check.ok(CH.keystone&&CH.keystone.lv===KS_MIN);check.ok(NOTES.some(s=>s.includes('得到一块镇石')));
  G=null;
  // 存档里其他角色没被动过
  check.equal(SAVE.chars.filter(c=>c.keystone).length,1);
}
const file=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=907;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// 假页面：热点按 id 记下来，其他节点都是能写属性的空壳
const ELS=new Map(), NOTES=[], STYLES=[];
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(e){if(e.id)ELS.set(e.id,e)},appendChild(){},replaceChildren(){},remove(){ELS.delete(this.id)},querySelector(s){return /^\[data-k="\w+"\]$/.test(s)&&this.innerHTML.includes(s.slice(1,-1))?el():null},querySelectorAll(){return []},
  insertAdjacentHTML(_,h){NOTES.push(h)},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(e){STYLES.push(e.textContent)},insertAdjacentHTML(){}},createElement:()=>el(),
  querySelector:s=>/^#(sp-ks|ks-css|city-css)$/.test(s)?ELS.get(s.slice(1))||null:el(),querySelectorAll(){return []}};
const env={setTimeout,clearTimeout,Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},clearInterval(){},check:assert,console,Math:math,localStorage,performance:{now:()=>0},ELS,NOTES,STYLES,DISK:disk,
  SAVE_KEY_PROBE:()=>[...disk.keys()].find(k=>{try{return Array.isArray(JSON.parse(disk.get(k)).chars)}catch{return false}}),
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
console.log('通过 · 秘境碑入口与开关、面板按钮、开本先降层并存档、计时条与地面画、首领不发普通战利品、团灭弹窗、结算升降层、半路回城、秘境里不能换人、普通本结算给镇石、网页被关退回镇石、集合石的秘境一类（找队伍、来申请、周宝箱、换类别）');
