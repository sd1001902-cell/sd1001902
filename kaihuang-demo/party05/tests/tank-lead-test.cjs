'use strict';
// node tests/tank-lead-test.cjs [index.html]。坦克聚怪、接怪、一次拉几组、轮流念咒。只用内存角色。
const {readFileSync}=require('node:fs'),path=require('node:path'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function exercise(){
  loadGame();KS_ON=true;
  const {ok,equal:eq}=check;
  const hero=(cls,tree)=>CH=outfit('T3',cls,tree);
  const enter=(dg,lv=19,auto=true)=>{
    const g=G=newDungeon(charStats(CH),dg,7,{auto,ks:{lv,aff:[]}});
    g.bar=CH.bar;g.auto=auto;g.manual=!auto;return g
  };
  const mobs=g=>g.units.filter(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
  const pack=(g,n=1)=>[...g.tw.loaded].filter(i=>groups[i][3]&&g.tw.packs[i].length>2&&!g.tw.packs[i].some(e=>e.kind==='boss')).slice(0,n).map(i=>g.tw.packs[i]);

  // 全队挪到这组怪旁边，由指定的人开怪。
  const open=(g,who,list)=>{
    const at=list[0];for(const u of g.party)Object.assign(u,{x:at.x-170,y:at.y,px:at.x-170,py:at.y});
    who.target=at.id;list.forEach((e,i)=>{e.x=e.px=at.x+(i%4)*24;e.y=e.py=at.y+(i>>2)*20;engage(g,e,who,null,true);if(!e.combat){e.combat=true;e.combatT=g.t;e.threat={[who.id]:1};e.target=who.id}});
    g.pull=true
  };
  /* 拉几组 */
  hero('warlock',0);
  eq(khLeadCount(),2,'没选过就是两组');khLeadSet(3);eq(khLeadCount(),3);
  for(const dg of ['xiong','ruins','xuangong','liubo','tiangui']){
    const g=enter(dg);ok(khAtlas(g)&&khLeadOn(g),dg+' 电脑坦克带头');
    const e=khAtlas(g).plan(g);ok(e,'地图挑得出下一组');
    ok(khLeadStart(g,e,3),dg+' 开始拉');
    const c=g.tw.chain;ok(c.wild&&c.ids.length>=1&&c.ids.length<=3&&new Set(c.ids).size===c.ids.length);
    ok(c.ids.filter(i=>g.tw.packs[i].some(m=>m.kind==='boss')).length===0||c.ids.length===1,'首领不和别的组一起拉')
  }
  /* 全自动拉三组，聚好了坦克身边站满，仇恨都在坦克 */
  {
    const g=enter('xiong');let most=0,bind=0,packed=null;
    for(let n=0;n<30*60&&!packed;n++){
      tickG(g);for(const x of g.ev)if(x.e==='khBind')bind++;g.ev.length=0;
      most=Math.max(most,g.tw.chain?.count||0);
      if(g.tw.chain?.phase==='packed')packed=mobs(g)
    }
    eq(most,3,'接上三组');ok(packed&&packed.length>=10,'一波十只以上');
    ok(packed.filter(e=>e.target===g.tank.id).length>=packed.length*.8,'怪都打坦克');
    ok(packed.filter(e=>dist(e,g.tank)-e.r<130).length>=packed.length*.7,'怪都在坦克身边');
    ok(g.player.alive)
  }
  /* 选一组就只拉一组 */
  {
    khLeadSet(1);const g=enter('xiong');let most=0;
    for(let n=0;n<30*20;n++){tickG(g);g.ev.length=0;most=Math.max(most,g.tw.chain?.ids.length||0)}
    eq(most,1);khLeadSet(3)
  }
  /* 玩家一口气开两组：两秒内全到坦克身上 */
  for(const dg of ['xiong','tiangui','xuangong']){
    const g=enter(dg,19,false),p=g.player,[a,b]=pack(g,2),at=a[0];
    for(const u of g.party){u.x=u.px=at.x-(u===p?180:420);u.y=u.py=at.y}
    for(const [i,e] of [...a,...b].entries()){e.x=e.px=at.x+(i%4)*26;e.y=e.py=at.y+(i>>2)*26-20;e.hx=e.x;e.hy=e.y;engage(g,e,p,null,true)}
    const all=[...a,...b].filter(e=>e.combat);ok(all.length>=6);
    let t=null;for(let n=0;n<30*3&&t===null;n++){tickG(g);g.ev.length=0;if(all.every(e=>!e.alive||!e.combat||e.target===g.tank.id))t=n/30}
    ok(t!==null&&t<2.2,dg+' 两组都接走，用时 '+t)
  }
  /* 嘲讽接走正在念的那发，晕住的直接断掉 */
  {
    const g=enter('xiong',19,false),p=g.player,t=g.tank,[a]=pack(g,1),e=a[0];
    open(g,p,a);e.bc={id:'cast',n:'验收',t:0,dur:2,intr:1,ab:{dmg:1,eff:'bolt'},tid:p.id};
    t2taunt(g,t,e,5);eq(e.bc.tid,t.id,'转打坦克');eq(e.target,t.id);
    e.bc.tid=p.id;const o=g.party.find(u=>u!==t&&u!==p);t2taunt(g,o,e,5);eq(e.bc.tid,p.id,'不是坦克嘲讽就不改');
    a.forEach((m,i)=>{m.x=m.px=e.x+i*30;m.y=m.py=e.y;m.buffs.length=0;m.target=p.id});
    Object.assign(t,{x:e.x-150,y:e.y,px:e.x-150,py:e.y,dash:null,stun:0});t.cds.w_bind=0;
    ok(khBindCast(g,t));ok(!e.bc,'念到一半的被拽断');eq(t.cds.w_bind,KH_BIND.cd);
    ok(a.every(m=>m.target===t.id&&m.stun>0));ok(a.some(m=>m.khSlide));
    for(let n=0;n<15;n++){tickG(g);g.ev.length=0}
    ok(a.every(m=>!m.alive||dist(m,t)-m.r<110),'拽到身前');ok(!khBindReady(t))
  }
  /* 混战时一只念完下一只再念，单组照旧 */
  {
    const g=enter('xiong',19,false),all=pack(g,2).flat(),a={intr:1};
    open(g,g.player,all);
    const on=all.filter(e=>e.combat);ok(on.length>6);
    on[0].bc={id:'cast',intr:1,t:0,dur:2};ok(khCastWait(g,on[1],a));ok(!khCastWait(g,on[0],a));ok(!khCastWait(g,on[1],{}),'断不了的不排队');
    on[0].bc=null;ok(!khCastWait(g,on[1],a));
    on[0].bc={id:'cast',intr:1,t:0,dur:2};for(const e of on.slice(5))e.combat=false;ok(!khCastWait(g,on[1],a),'单组不排队')
  }
  /* 灭了先少拉一组，打过去就恢复 */
  {
    const g=enter('xiong');g.tw.haul=3;g.state='wipe';khLeadWipe(g);eq(g.tw.haulCap,2);eq(khLeadMany(g),2);
    g.state='play';g.tw.haul=2;khLeadTick(g);eq(g.tw.haulCap,0);eq(khLeadMany(g),3)
  }
  /* 打起来的小怪拖多远都不跑；掉队六秒才回家；回家回的是原位 */
  for(const dg of ['xiong','ruins','xuangong','liubo','tiangui']){
    const g=enter(dg,19,false),[a]=pack(g,1),from=a.map(e=>[e.hx,e.hy]),i=a[0].twIdx;
    open(g,g.player,a);for(const e of a)e.hpMax=e.hp=1e9;
    for(let n=0;n<3;n++){tickG(g);g.ev.length=0}
    const room=[...g.tw.loaded].map(j=>g.tw.packs[j]).filter(v=>v[0]&&dist(v[0],a[0])>1000).sort((x,y)=>dist(x[0],a[0])-dist(y[0],a[0]))[0]?.[0];
    ok(room,dg+' 有一千码外的落脚点');
    for(const u of g.party)u.hpMax=u.hp=1e9;
    const A={x:g.player.x,y:g.player.y},B={x:room.x,y:room.y};
    for(let k=1;k<=40;k++){      // 一步步带过去，不瞬移
      const X=A.x+(B.x-A.x)*k/40,Y=A.y+(B.y-A.y)*k/40;
      for(const u of [...g.party,...a])Object.assign(u,{x:X,y:Y,px:X,py:Y});
      tickG(g);g.ev.length=0
    }
    for(let n=0;n<30*4;n++){tickG(g);g.ev.length=0}
    ok(a.every(e=>e.combat&&!e.reset),dg+' 离原位一千码外还在打');
    a.forEach((e,k)=>Object.assign(e,{x:from[k][0],y:from[k][1],px:from[k][0],py:from[k][1],spd:0,stun:99}));
    let t=0;for(;t<30*12&&a.some(e=>e.combat);t++){tickG(g);g.ev.length=0;for(const e of a)if(e.combat)e.stun=99;for(const u of g.party){u.stun=9;u.dash=null}}
    ok(t>=30*5&&t<30*10,dg+' 掉队后过了 '+(t/30).toFixed(1)+' 秒才回家');
    khLeash(g);a.forEach((e,k)=>ok(Math.hypot(e.hx-from[k][0],e.hy-from[k][1])<1&&!e.khHome,dg+' 回的是原位'))
  }
  /* 指挥盘：命令、提示、按键位置 */
  {
    hero('warlock',0);khLeadSet(1);const g=enter('xiong',19,false),p=g.player;
    ok(khKsOrders(g)&&khOrderOn(g)&&!khOrderReady(g),'秘境能指挥，不冒充团本');
    G=g;SCREEN='play';PAUSED=false;LW=CSSW=711;LH=CSSH=400;hudLayout();HUD.mapBig=false;const L=khWheelLayout(g);eq(L.keys.map(k=>k.key).join(),'pull1,pull2,pull3,skip,focus,follow,cancel');
    for(const [n,key] of [[2,'pull2'],[3,'pull3'],[1,'pull1']]){ok(khRaidOrder(g,key),key);eq(khLeadCount(),n);ok(g.tw.chain?.wild&&g.tw.chain.ids.length<=n)}
    ok(khRaidOrder(g,'cancel'));ok(!g.tw.chain,'撤令就不去拉了');
    // 点牌子、点盘上的字，跟团本一样
    const P=toLog({clientX:0,clientY:0}),q=toLog({clientX:100,clientY:100}),k=100/(q.x-P.x);
    const at=(x,y)=>({pointerId:3,clientX:(x-P.x)*k,clientY:(y-P.y)*k,type:'pointerup'});
    const press=b=>{const e=at(b.x,b.y);ok(khOrderDown(g,{x:b.x,y:b.y},e));const r=PT.get(3);PT.delete(3);khOrderPointerUp(g,r,e)};
    press(L.btn);ok(g.khWheel,'盘打开');press(L.keys[2]);eq(khLeadCount(),3);ok(!g.khWheel);
    khRaidOrder(g,'cancel');
    // 集火要选中正在打的；输出听，坦克不听
    ok(!khRaidOrder(g,'focus'));const [a]=pack(g,1);open(g,p,a);p.target=a[1].id;ok(khRaidOrder(g,'focus'));
    const d=g.party.find(u=>u!==p&&roleOf(u)==='dps');eq(khOrderTarget(g,d,a[0],a),a[1]);eq(khOrderTarget(g,g.tank,a[0],a),a[0]);
    ok(khRaidOrder(g,'pull2')&&!g.tw.chain&&khLeadCount()===2,'打着的时候只改下一波');
    // 跟我走：全自动转基础自动
    const h=enter('xiong',19);ok(khRaidOrder(h,'pull3')&&h.tw.chain);ok(khRaidOrder(h,'follow'));ok(!h.tw.chain&&!h.auto&&h.khBasic);
    h.ks.done=true;ok(!khKsOrders(h));khLeadSet(3)
  }
  /* 绕行：点名的那组不拉，走路也躲开；走到跟前就作废；绕多了镇压不够不让绕 */
  for(const dg of ['xiong','ruins','xuangong','liubo','tiangui']){
    hero('warlock',0);const g=enter(dg,19,false),p=g.player,first=khLeadPick(g);ok(first);
    if(khLeadBoss(g.tw.packs[first.twIdx]))continue;
    p.target=first.id;ok(khRaidOrder(g,'skip'),dg+' 绕行');ok(khSkipped(g,first.twIdx));
    const next=khLeadPick(g);ok(next&&next.twIdx!==first.twIdx,dg+' 另找一组');
    p.target=0;ok(khRaidOrder(g,'pull3'),dg+' 照样能拉别的');ok(!g.tw.chain.ids.includes(first.twIdx));
    p.target=first.id;ok(khRaidOrder(g,'pull1'));ok(g.tw.chain.ids[0]===first.twIdx&&!khSkipped(g,first.twIdx),dg+' 点名要拉就不绕了');khRaidOrder(g,'cancel');
    // 穿过怪群的路被改道：全程不贴近它
    const e=first,[X,Y]=plane(e);g.tw.skip=new Set([e.twIdx]);g.tw.shun=null;khShun=khShunFor(g,p);ok(khShun?.spots.length,dg+' 有要躲的点');
    ok(khShunHit(X-300,Y,X+300,Y)&&!khShunHit(X-300,Y-900,X+300,Y-900));ok(khShunCost(X,Y)===KH_SHUN.fee&&khShunCost(X+2000,Y)===0);khShun=null;
    eq(khShunFor(g,g.party.find(u=>u!==p&&u!==g.tank)),null,'只有坦克和玩家要躲');
    p.x=p.px=e.x+40;p.y=p.py=e.y;khSkipTick(g);ok(!khSkipped(g,e.twIdx),dg+' 走到跟前就不算绕了');
    for(const i of g.tw.loaded)if(groups[i][3]&&!khLeadBoss(g.tw.packs[i])){p.x=p.px=-9e3;p.target=g.tw.packs[i][0].id;khRaidOrder(g,'skip')}
    let left=g.ks.sup;for(const i of g.tw.loaded)if(!khSkipped(g,i))left+=groups[i][3]||0;ok(left>=KS_NEED,dg+' 剩下的还够镇压')
  }
  /* 镇压明显领先：坦克直奔首领，一路不惊动小怪；没领先就照常拉 */
  for(const dg of ['xiong','xuangong','liubo','tiangui']){
    hero('warlock',0);khLeadSet(3);const g=enter(dg,19);ok(!khLeadAhead(g));g.ks.go=true;g.ks.sup=KS_NEED;ok(khLeadAhead(g));
    const e=khLeadPick(g);ok(e&&khLeadBoss(g.tw.packs[e.twIdx]),dg+' 挑的是首领');
    let boss=null,extra=new Set();
    for(let n=0;n<30*90&&!boss;n++){tickG(g);g.ev.length=0;for(const u of g.party)u.hp=u.hpMax;for(const m of mobs(g)){if(m.kind==='boss')boss=m;else if(m.twIdx!=null&&!m.sumBy)extra.add(m.twIdx)}}
    ok(boss,dg+' 走到首领开打');ok(extra.size<=1,dg+' 路上惊动 '+extra.size+' 组')
  }
  {
    const g=enter('xiong');g.ks.sup=4299;ok(!khLeadAhead(g));g.ks.sup=4300;ok(khLeadAhead(g));
    const b=Object.values(g.tw.bossGroups);g.tw.beaten[b[0]]=true;ok(!khLeadAhead(g));g.ks.sup=7700;ok(khLeadAhead(g));g.tw.beaten[b[1]]=true;ok(!khLeadAhead(g));g.ks.sup=1e4;ok(khLeadAhead(g))
  }
  /* 玩家自己当坦克：同一个盘，「跟我走」换成「打首领」；基础自动里点了才走，推摇杆就停；全自动替他连拉 */
  for(const cls of ['warrior','paladin']){
    hero(cls,0);khLeadSet(3);let g=enter('xiong',19,false),p=g.player;
    eq(g.tank,p);ok(khKsOrders(g)&&khOrderOn(g)&&khLeadOn(g),cls+' 当坦克也能指挥');
    LW=CSSW=711;LH=CSSH=400;hudLayout();eq(khWheelLayout(g).keys.map(k=>k.key).join(),'pull1,pull2,pull3,skip,focus,boss,cancel');
    const step=(g,n,f)=>{for(let i=0;i<n;i++){tickG(g);g.ev.length=0;if(f?.(i))return true}return false};
    const x0=p.x,y0=p.y;step(g,60);ok(!g.tw.chain&&Math.hypot(p.x-x0,p.y-y0)<5,'没点就站着不动');
    ok(khRaidOrder(g,'pull3')&&g.tw.chain.wild&&g.tw.chain.ids.length>1,'点了拉三组');
    step(g,20);ok(Math.hypot(p.x-x0,p.y-y0)>30,'自己走过去');
    const aim=khLeadAim(g,g.tw.chain),far=dist(p,aim),l=Math.hypot(p.x-x0,p.y-y0);
    for(let i=0;i<12;i++){g.input.mx=(x0-p.x)/l;g.input.my=(y0-p.y)/l;tickG(g);g.ev.length=0}ok(dist(p,aim)>far,'推摇杆马上听手');g.input.mx=g.input.my=0;ok(!g.tw.chain,'推摇杆就算自己接手');ok(khRaidOrder(g,'pull3')&&g.tw.chain.wild,'再点一下接着去');
    const most={n:0};ok(step(g,30*40,()=>{for(const u of g.party)u.hp=u.hpMax;most.n=Math.max(most.n,g.tw.chain?.count||0);return ['packed','hold'].includes(g.tw.chain?.phase)}),'拉齐了');
    ok(most.n>=2,'接上 '+most.n+' 组');ok(!p.cds.w_bind&&!p.cds.pl_bind,'基础自动不替他按聚怪');
    g=enter('xiong',19,true);p=g.player;most.n=0;let bind=0;
    step(g,30*50,()=>{most.n=Math.max(most.n,g.tw.chain?.count||0);bind=Math.max(bind,p.cds.w_bind||0,p.cds.pl_bind||0);return most.n===3&&bind});
    eq(most.n,3,cls+' 全自动拉三组');ok(bind>0,'全自动替他聚怪');
    // 去打首领
    g=enter('xiong',19,false);ok(khRaidOrder(g,'boss')&&g.tw.chain.rush&&khLeadBoss(g.tw.packs[g.tw.chain.ids[0]]),'打首领')
  }
  /* 打着的时候点「拉三组」：记住，打完自己去，不用再点。全自动本来就每波照拉 */
  {
    hero('warlock',0);khLeadSet(1);const g=enter('xiong',19,false),[a]=pack(g,1);
    open(g,g.player,a);ok(khRaidOrder(g,'pull3'));eq(g.tw.pullNext,3);ok(/打完就拉 3 组/.test(g.khOrder.note.msg)&&ksOrderNote(g).s==='打完就拉 3 组');
    for(const e of a)e.hp=1;let n=0;
    for(;n<30*25&&!g.tw.chain?.wild;n++){for(const u of g.party){u.hp=u.hpMax;u.res=u.resMax}tickG(g);g.ev.length=0}
    ok(g.tw.chain?.wild&&g.tw.chain.want===3&&!g.tw.pullNext,'打完自己去拉');
    khRaidOrder(g,'cancel');const [b]=pack(g,1).filter(v=>v[0].alive);open(g,g.player,b||a);g.pull=true;khRaidOrder(g,'pull2');eq(g.tw.pullNext,2);khRaidOrder(g,'cancel');eq(g.tw.pullNext,0,'撤令就忘掉');
    const h=enter('xiong',19,true),[c]=pack(h,1);open(h,h.player,c);khRaidOrder(h,'pull2');eq(h.tw.pullNext,0);khLeadSet(3)
  }
  /* 凑不满就说明白 */
  {
    hero('warlock',0);let short=0;
    for(const dg of ['xuangong','liubo']){const g=enter(dg,19,false);khRaidOrder(g,'pull3');const c=g.tw.chain,m=g.khOrder.note.msg;if(c.ids.length<3){short++;eq(m,'附近只够得着 '+c.ids.length+' 组');eq(ksOrderNote(g).s,m)}else eq(m,'坦克去拉 3 组')}
    ok(short,'这两张图有凑不满的');
    const g=enter('xiong',19,false);g.ks.sup=KS_NEED-100;khRaidOrder(g,'pull3');ok(/镇压够了|去开首领/.test(g.khOrder.note.msg),g.khOrder.note.msg)
  }
  /* 流波、玄宫的尾王：坦克奉命去就能开，路过、别的队友、没奉命的坦克都惊不动 */
  for(const dg of ['liubo','xuangong']){
    hero('warlock',0);const g=enter(dg,19,false),q=g.tw,last=q.bossGroups[15],b=q.packs[last].find(e=>e.kind==='boss'),t=g.tank;
    for(const k of [7,12]){const i=q.bossGroups[k];for(const e of q.packs[i]){e.alive=false;e.hp=0}q.beaten[i]=true}
    g.ks.sup=KS_NEED;g.ks.go=true;
    for(const u of g.party){u.x=u.px=b.x-90;u.y=u.py=b.y+30}
    for(let i=0;i<30;i++){tickG(g);g.ev.length=0;for(const u of g.party){u.x=u.px=b.x-90;u.y=u.py=b.y+30}}
    ok(!b.combat,dg+' 站在脚边也不会误开');engage(g,b,t);ok(!b.combat,'没奉命的坦克开不了');
    khRaidOrder(g,'pull3');ok(q.chain?.wild&&q.chain.rush,dg+' 奉命去开');
    const o=g.party.find(u=>u!==t&&u!==g.player);engage(g,b,o);ok(!b.combat,'别的队友还是不行');
    for(let i=0;i<30*12&&!b.combat;i++){tickG(g);g.ev.length=0}
    ok(b.combat&&b.threat[t.id]>0,dg+' 坦克开了尾王')
  }
  /* 饕餮周：集火听玩家的，不再被「一起压血线」盖掉；撤令以后照旧压血线 */
  {
    hero('warlock',0);const g=G=newDungeon(charStats(CH),'xiong',7,{auto:false,ks:{lv:14,aff:['taotie']}});g.bar=CH.bar;g.khBasic=true;
    const [a]=pack(g,1);open(g,g.tank,a);const d=g.party.filter(u=>u.kind==='bot'&&roleOf(u)==='dps'),e=a[0];
    for(const u of g.party)u.hp=u.hpMax=1e8;for(const m of a){m.hp=m.hpMax=1e8}e.hp=e.hpMax*.5;
    for(const u of d){u.ksFeastT=g.t+99;u.ksFeastMiss=false;ok(ksTarget(g,u,e,a)!==e,'平时先打血多的')}
    ok(khRaidOrder(g,'focus',e.id));for(const u of d)eq(ksTarget(g,u,a[1],a),e,'听集火');
    let on=0,all=0;for(let i=0;i<120;i++){tickG(g);g.ev.length=0;if(i>30)for(const u of d){all++;if(u.target===e.id)on++}}
    ok(on/all>.9,'四秒里 '+Math.round(on/all*100)+'% 在打点的那只');
    g.m5={foam:[1]};eq(ksTarget(g,d[0],a[1],a),null,'有泡泡先打泡泡');g.m5=null
  }
  /* 大蟹那种：只剩两个人慢慢磨，一分钟下来三分钟也打不完就收场重整；打得动、玩家自己在操作都不撤 */
  {
    hero('warlock',0);const g=enter('xiong',19,true),b=g.tw.packs[g.tw.bossGroups[7]].find(e=>e.kind==='boss');
    const set=(drop,auto,down=3)=>{g.state='play';g.tw.stall=null;g.auto=auto;g.manual=!auto;g.boss=b;b.combat=true;b.hpMax=1000;b.hp=900;g.party.forEach((u,i)=>{u.alive=i>=down||u===g.player&&!auto});
      for(let s=0;s<=61;s++){khStallTick(g);g.t+=1;b.hp-=drop/60}return g.state};
    eq(set(20,true),'wipe','一分钟只掉两成的十分之一，撤');eq(set(400,true),'play','打得动就不撤');eq(set(20,true,2),'play','还剩三个人不管');eq(set(20,false,3),'play','玩家自己站着操作时不替他撤')
  }
  /* 玩家当坦克：按钮变样，按下去就聚；野外没有 */
  for(const [cls,sk,name] of [['warrior','w_taunt','疏属锁'],['paladin','pl_taunt','羲和引']]){
    hero(cls,0);const g=enter('xiong',19,false),p=g.player;eq(g.tank,p,cls+' 当坦克');
    ok(khBindArmed(g));eq(khBarName(sk,SK[sk],p.flags),name);eq(khBarArt(sk,SK[sk],p.flags).ic,cls==='warrior'?'w_bind':'pl_bind');
    const [a]=pack(g,1);open(g,p,a);for(const e of a)e.target=g.party.find(u=>u!==p).id;
    p.cds={};
    eq(castSk(g,p,sk,true),'ok');ok(a.every(e=>!e.combat||e.target===p.id));ok(!khBindArmed(g));ok(khBarName(sk,SK[sk],p.flags)!==name,'冷却中变回原名');
    ok(skpSkillText(sk,charStats(CH)).includes(name))
  }
  /* 团本清小怪一样能聚，电脑坦克自己用；首领开打后不聚（用户 2027-01-02：团本里技能又没了） */
  for(const id of ['youdu','tianqing','night'])for(const heroic of [false,true]){
    const c=hero('warrior',0),start=(own,seed)=>G=newDungeon(charStats(own),id,seed,{heroic,courtOwner:id==='night'?own:undefined});
    const packs=g=>id==='night'?g.courtMarch.post.map(k=>g.ntLife.groups[k.life]).filter(t=>t?.length):g.landForces.post.map(k=>k.team);
    const spread=(g,u,team)=>team.forEach((e,i)=>{e.x=e.px=u.x+(i%2?-1:1)*(150+i*24);e.y=e.py=u.y-40+i*16;e.combat=true;e.combatT=g.t-1;e.stun=0;e.bc=null;e.target=g.party.find(v=>v!==u&&roleOf(v)==='dps').id});
    let g=start(c,517),p=g.player,team=packs(g)[0].filter(e=>!e.courtReserve);const tag=id+(heroic?' 英雄':' 普通');
    eq(g.tank,p,tag);ok(khBindArmed(g),tag+' 玩家坦克按钮没变');
    spread(g,p,team);p.target=team[0].id;p.cds={};eq(castSk(g,p,'w_taunt',true),'ok',tag);
    ok(team.every(e=>e.target===p.id),tag+' 没全部转过来');ok(p.cds.w_bind>0);
    for(let k=0;k<14;k++)for(const e of team)khBindSlide(g,e,TICK);
    ok(team.every(e=>dist(e,p)<130),tag+' 没拽到身前');
    p.cds={};g.boss=g.bossU[0];g.boss.combat=true;ok(!khBindArmed(g),tag+' 首领开打还能聚');g.boss.combat=false;ok(khBindArmed(g));
    g=start(hero('mage',0),518);const t=g.tank;ok(t.kind==='bot');team=packs(g)[0].filter(e=>!e.courtReserve);
    for(const u of g.party){u.x=u.px=team[0].x+(u.id%5-2)*20;u.y=u.py=team[0].y+70}
    spread(g,t,team);g.pull=true;t.cds={};let used=0;
    for(let k=0;k<150&&!used;k++){for(const u of g.party)u.hp=u.hpMax;tickG(g);used=t.cds.w_bind>0||t.cds.pl_bind>0;g.ev.length=0}
    ok(used,tag+' 电脑坦克五秒内没聚')
  }
  console.log('坦克聚怪通过：五图选组、三组聚拢、两组接走、转走读条、轮流念咒、灭后减一组、脱战跟队伍走、指挥盘、绕行、领先直奔首领、玩家坦克按钮和带头、打着先记下、凑不满说明白、两张图尾王、饕餮集火、磨不动就撤、三座团本清小怪')
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const store=new Map(),localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const sim=readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8'),suit=sim.slice(sim.indexOf('  function outfit('),sim.indexOf('  function fight('));
assert.ok(suit.includes('function outfit('));
new Script(js.replace('/* party05-end */',()=>'(()=>{const assert=check;'+suit+'('+exercise.toString()+')()})();'),{filename:file}).runInNewContext({
  check:assert,console,localStorage,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}
},{timeout:240000});
