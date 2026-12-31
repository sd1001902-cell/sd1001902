'use strict';
// node tests/warlock-test.cjs [index.html]。术士双系专项：加点、逐跳、生魂、传染、三兽、号令、清场。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq,deepEqual:de}=assert, near=(a,b,e,why)=>ok(Math.abs(a-b)<=e,(why||'')+' '+a+' ≠ '+b);
  const hero=(ti,lv=40,skip='')=>{
    const c=newChar('seal','human','warlock','试魂');c.lv=lv;
    for(const j of botTrees('warlock',ti))for(const t of TREE.warlock[j].t)if(!skip.includes(t.id))while(talAdd(c,t.id)){}
    if(talSpent(c,ti)>=5)ok(khMainSet(c,ti));
    return c;
  };
  // 场上只留木桩。n 只排在主目标旁边，不还手
  const scene=(c,n=1,mode='five')=>{
    CH=c;const s=charStats(c);
    const g=G=mode==='field'?fieldSample(s,'seal',37):newDungeon(s,'ruins',37,{});
    const p=g.player;g.auto=false;g.khBasic=false;g.zones.length=0;
    for(const b of g.party)if(b!==p){b.alive=false;b.hp=0}
    for(const e of g.units)if(e.team===1){e.alive=false}
    const es=[];
    for(let i=0;i<n;i++){
      const e=mkMob(g,'wolf',40,p.x+(i?40*(i%3-1):0),p.y-200-(i?30*Math.ceil(i/3):0),{});
      e.hp=e.hpMax=1e9;e.pow=0;e.spd=0;e.combat=true;e.abil=[];e.aggro=0;es.push(e);
    }
    p.target=es[0].id;p.crit=0;p.res=0;g.rnd=()=>.99;
    return {g,p,es,e:es[0],led:id=>g.led?.m[p.id]?.d[id]||0};
  };
  const step=(o,sec,each)=>{for(let i=0;i<Math.round(sec*30);i++){for(const e of o.es)if(e.alive){e.combat=true;e.stun=9}
    unitUpdate(o.g,o.p,TICK);for(const e of o.es)if(e.alive)unitUpdate(o.g,e,TICK);
    for(let k=o.g.proj.length-1;k>=0;k--){const q=o.g.proj[k],t=o.g.byId[q.tid];o.g.proj.splice(k,1);if(t?.alive)khProjectileDamage(o.g,o.p,t,q)}
    o.g.t+=TICK;o.g.tick++;each?.(i)}};
  const cast=(o,id)=>{o.p.gcd=0;const r=castSk(o.g,o.p,id,true);eq(r,'ok',id+' '+r)};
  const T=(t,id,by)=>hasBuff(t,id,by);
  const hits=(o,id,fn)=>{let n=0,d=0;const old=dealDmg;dealDmg=function(g,s,t,a,q){const was=t.hp,r=old.apply(this,arguments);if(s===o.p&&(typeof id==='function'?id(q,t):q?.khPeriodic===id)){n++;d+=was-t.hp}return r};try{fn()}finally{dealDmg=old}return [n,d]};

  // —— 一、两系、39 点、技能栏 ——
  eq(CLS_ALL.length,7);eq(Object.values(TREE).reduce((n,t)=>n+t.length,0),20,'七职业二十主修');
  for(const ti of [0,1]){
    const c=hero(ti);
    eq(talSpent(c),39);eq(talLeft(c),0);eq(talSpent(c,ti),30);eq(talSpent(c,1-ti),9);eq(khEnhSpent(c,ti),8);
    eq(khSpec(c).ti,ti);eq(talDeepTree(c),ti);
    const top=TREE.warlock[ti].t.filter(t=>t.row===5);
    eq(c.tal[top[0].id],1,'招牌没被强化挤掉');eq(c.tal[top[1].id],4);eq(c.tal[top[2].id],4);ok(!c.tal[top[3].id]);
    de([...c.bar],[...KH_WL_KIT[ti],...KH_WL_BASE]);
    const s=charStats(c);eq(s.sk[SK_SLOTS],KH_BURST.warlock[ti][0]);eq(s.sk.filter(Boolean).length,8);
    ok(knownSkills(c).every(id=>!KH_WL_KIT[1-ti].includes(id)),'没有异系技能');
    ok(!talCan(c,TREE.warlock[1-ti].t.find(t=>t.row===2).id),'深层锁系');
    // 手动换位后洗点改系，位置原样对换
    ok(barSwap(c,0,KH_WL_KIT[ti][3]));eq(c.bar[0],KH_WL_KIT[ti][3]);
    c.gold=1e6;ok(talReset(c));eq(talSpent(c),0);
    ok(khTalTop(c,1-ti));eq(khSpec(c).ti,1-ti);eq(c.bar[0],KH_WL_KIT[1-ti][3]);eq(c.bar[3],KH_WL_KIT[1-ti][0]);
    eq(talSpent(c),39);
    // 存档来回一次
    const d=talFix(JSON.parse(JSON.stringify(c)));de([...d.bar],[...c.bar]);eq(talSpent(d),39);eq(d.cls,'warlock');
  }
  for(let lv=1;lv<=40;lv++)for(const ti of [0,1]){
    const c=hero(ti,lv),s=charStats(c);eq(talSpent(c),lv-1,'lv'+lv);
    ok(s.sk.every(id=>!id||SK[id]&&SK[id].lv<=lv));ok(s.sk[khBasicSlot(c)]!==undefined);
    if(lv>1)eq(khWlTi(c),ti);
  }
  function khBasicSlot(c){return c.bar.indexOf(khBasicId(c))}
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){eq(TREE[cls].length,3);de([...botTrees(cls,ti)].sort(),[0,1,2])}
  for(let i=0;i<30;i++)ok([0,1].includes(botTree('warlock','名字'+i)));

  // —— 二、折磨：跳数、成长、续咒 ——
  {
    let o=scene(hero(0)),n;
    [n]=hits(o,'wl_rot',()=>{cast(o,'wl_rot');step(o,18.2)});eq(n,19,'蚀骨首跳加 18 跳');ok(!T(o.e,'wl_rot'));
    o=scene(hero(0));[n]=hits(o,'wl_pain',()=>{cast(o,'wl_pain');step(o,15.2)});eq(n,15);
    o=scene(hero(0));[n]=hits(o,'wl_soul',()=>{cast(o,'wl_soul');step(o,12.2)});eq(n,12,'没有前两咒就没有追加');
    o=scene(hero(0));[n]=hits(o,'wl_soul',()=>{cast(o,'wl_soul');cast(o,'wl_pain');step(o,12.2)});eq(n,15,'苦痛 12 跳追加 3 跳');
    // 成长到五成封顶，断前续上不掉，断了重来
    o=scene(hero(0));cast(o,'wl_pain');const seen=[];
    const was=dealDmg;dealDmg=function(g,s,t,a,q){if(q?.khPeriodic==='wl_pain')seen.push(a);return was.apply(this,arguments)};
    step(o,14.5);const b=T(o.e,'wl_pain'),acc=b.acc;cast(o,'wl_pain');eq(b.acc,acc,'续咒不推迟下一跳');eq(b.g,10);step(o,2);
    dealDmg=was;near(seen[1]/seen[0],1.05,1e-9);near(seen[10]/seen[0],1.5,1e-9);near(seen[15]/seen[0],1.5,1e-9);
    step(o,20);ok(!T(o.e,'wl_pain'));cast(o,'wl_pain');eq(T(o.e,'wl_pain').g,0);
  }
  { // 加速：6 秒照样走 6 秒，跳 18 下，咒不提前没
    const o=scene(hero(0));cast(o,'wl_soul');step(o,6);const b=T(o.e,'wl_soul');near(b.t,6,.05);
    eq(castSk(o.g,o.p,'wl_frenzy',true),'ok');
    let [n]=hits(o,'wl_soul',()=>step(o,5.9));ok(T(o.e,'wl_soul'),'没被提前跳完');
    const [m]=hits(o,'wl_soul',()=>step(o,.3));near(n+m,18,1);ok(!T(o.e,'wl_soul'));
    // 爆发结束咒还在
    const q=scene(hero(0));cast(q,'wl_rot');eq(castSk(q.g,q.p,'wl_frenzy',true),'ok');step(q,10.1);near(T(q.e,'wl_rot').t,7.9,.1);
    [n]=hits(q,'wl_rot',()=>step(q,3));near(n,3,1,'爆发完恢复原速');
    eq(q.p.sk[SK_SLOTS],'wl_frenzy');ok(q.p.cds.wl_king>0,'两系爆发共用冷却');
  }
  { // 抽魂、七魄、生魂
    const o=scene(hero(0,40,'k17 k1b'));cast(o,'wl_rot');cast(o,'wl_pain');cast(o,'wl_soul');cast(o,'wl_drain');
    ok(o.p.cast.chan);let max=0,first=0,peel=0;const e0=ev;ev=function(g,x){if(x.k==='wlPeel')peel++;return e0.apply(this,arguments)};
    step(o,11,i=>{const h=khWlHusks(o.g,o.e,o.p.id);if(h&&!first)first=i/30;max=Math.max(max,h);ok(h<=3);ok(o.p.res<=7)});ev=e0;
    ok(first>1.5&&first<4,'首道生魂 '+first);eq(max,3);ok(peel>=4);ok(o.p.cast?.chan);
    // 移动断开，不清咒；魄留着
    o.p.mx=1;step(o,.1);o.p.mx=0;ok(!o.p.cast);ok(T(o.e,'wl_rot'));
    // 反馈：三道 20% × 3，不回魄不递归
    const h=T(o.e,'wl_husk',o.p.id);h.ends=[o.g.t+5,o.g.t+5,o.g.t+5];h.t=5;
    const res=o.p.res=0,b=T(o.e,'wl_pain');let d1=0,d2=0;
    const old=dealDmg;dealDmg=function(g,s,t,a,q){const w=s.dmg,r=old.apply(this,arguments);if(q?.khPeriodic==='wl_pain')d1+=s.dmg-w;if(q?.khPeriodic==='wl_husk')d2+=s.dmg-w;return r};
    khWlBite(o.g,o.p,o.e,b,2);dealDmg=old;near(d2/d1,.6,.02,'三道各 20%');eq(o.p.res,0);
    // 第四道刷新最早的
    h.ends=[o.g.t+1,o.g.t+4,o.g.t+6];khWlPeel(o.g,o.p,o.e);eq(h.ends.length,3);near(Math.min(...h.ends)-o.g.t,4,1e-6);
  }
  { // 引导中插咒，放完接回；绵延不绝；三魂俱裂
    const o=scene(hero(0));cast(o,'wl_drain');step(o,1.2);cast(o,'wl_rot');ok(!o.p.cast);step(o,1.3);ok(o.p.cast?.chan,'自动接回抽魂');
    eq(castSk(o.g,o.p,'wl_hush',true),'ok');ok(o.p.cast?.chan,'打断不断引导');eq(castSk(o.g,o.p,'wl_shell',true),'ok');near(o.p.shield,o.p.hpMax*.3,1);
    cast(o,'wl_pain');step(o,1.1);cast(o,'wl_soul');step(o,1.1);
    const t0=WL_IDS.reduce((n,id)=>n+T(o.e,id).t,0);step(o,6);const t1=WL_IDS.reduce((n,id)=>n+T(o.e,id).t,0);near(t1-t0,-18+6,3.2,'每 3 秒给最短的续 3 秒');
    const h=addBuff(o.e,'wl_husk',8,{by:o.p.id,ends:[1,2,3].map(x=>o.g.t+x+4),dur:8});h.t=8;
    const cnt=T(o.e,'wl_soul').cnt;o.p.res=0;
    const [n]=hits(o,q=>WL_CURSE[q?.khPeriodic],()=>khWlPeel(o.g,o.p,o.e));eq(n,3);eq(T(o.e,'wl_soul').cnt,cnt);eq(o.p.res,0);
    for(const id of WL_IDS)ok(T(o.e,id),'咒全留着');
  }
  { // 传染：最多 5 个、已交战的先占名额、不缩短也不续时
    const o=scene(hero(0),8);o.es[7].x+=900;const idle=mkMob(o.g,'wolf',40,o.e.x+30,o.e.y,{});idle.hp=idle.hpMax=1e9;idle.aggro=0;
    eq(castSk(o.g,o.p,'wl_plague',true),'nocurse');
    for(const id of WL_IDS)cast(o,id);step(o,5);T(o.e,'wl_pain').g=8;
    const near5=o.es[1];addBuff(near5,'wl_rot',17.5,{by:o.p.id,dur:18,acc:0,g:0,cnt:0});
    const left=T(o.e,'wl_rot').t;cast(o,'wl_plague');
    const got=o.es.slice(1).filter(e=>T(e,'wl_pain'));eq(got.length,5);ok(!T(idle,'wl_pain'));ok(!T(o.es[7],'wl_pain'));
    near(T(near5,'wl_rot').t,17.5,.01);for(const e of got){near(T(e,'wl_soul').t,T(o.e,'wl_soul').t,.01);eq(T(e,'wl_pain').g,8);ok(!T(e,'wl_husk'))}
    near(T(o.e,'wl_rot').t,left,.01);
    // 来回传不能延长
    const end=T(o.e,'wl_soul').t;o.p.target=got[1].id;o.p.cds.wl_plague=0;cast(o,'wl_plague');ok(T(o.e,'wl_soul').t<=end+1e-9);
    // 没交战的也传，传到就开打。电脑队友不替玩家拉怪
    const s=scene(hero(0),2,'field');for(const id of WL_IDS)cast(s,id);step(s,2);
    const lone=mkMob(s.g,'wolf',40,s.e.x+40,s.e.y,{}),far=mkMob(s.g,'wolf',40,s.e.x+900,s.e.y,{});
    for(const m of [lone,far]){m.hp=m.hpMax=1e9;m.aggro=0;m.combat=false;m.pack=-1}
    const mate=mkHero(s.g,{...charStats(hero(0)),name:'队友术士'},s.p.x+20,s.p.y,false);mate.target=s.e.id;castSk(s.g,mate,'wl_rot',true);khWlSpread(s.g,mate,s.e);
    ok(hasBuff(s.es[1],'wl_rot',mate.id)&&!hasBuff(lone,'wl_rot',mate.id)&&!lone.combat,'队友替玩家拉怪了');
    cast(s,'wl_plague');for(const id of WL_IDS)ok(T(lone,id),'没交战的没传到');ok(lone.combat,'传到了没开打');ok(!far.combat&&!T(far,'wl_rot'),'太远的也传了');
    // 副目标回魄少，六个人一起跳也不会每秒都满
    o.p.target=o.e.id;o.p.res=0;step(o,1);ok(o.p.res>0&&o.p.res<3,'一秒回魄 '+o.p.res);
    // 没有恶咒传承就从头涨
    const q=scene(hero(0,40,'k19'),3);for(const id of WL_IDS)cast(q,id);step(q,5);cast(q,'wl_plague');eq(T(q.es[1],'wl_pain').g,0);
  }
  { // 两个术士同一个目标互不顶掉；人死了自己的咒照旧走完
    const o=scene(hero(0)),m=mkHero(o.g,{...charStats(hero(0)),name:'另一个'},o.p.x+20,o.p.y,false);m.target=o.e.id;m.crit=0;
    cast(o,'wl_rot');castSk(o.g,m,'wl_rot',true);eq(o.e.buffs.filter(b=>b.id==='wl_rot').length,2);
    khWlPeel(o.g,m,o.e);eq(khWlHusks(o.g,o.e,o.p.id),0);
    kill(o.g,o.e,o.p);eq(o.e.buffs.length,0);
  }

  // —— 三、召唤 ——
  const kinds=p=>p.wl.beasts.map(b=>b.k).sort().join();
  {
    const o=scene(hero(1));eq(kinds(o.p),'qi');cast(o,'wl_zheng');eq(kinds(o.p),'qi,zheng');cast(o,'wl_bifang');eq(kinds(o.p),'bi,qi,zheng');
    o.p.cds.wl_zheng=0;step(o,5);cast(o,'wl_zheng');eq(o.p.wl.beasts.length,3);near(khWlHas(o.p,'zheng').left,20,.05);near(khWlHas(o.p,'bi').left,15,.1);
    eq(castSk(o.g,o.p,'wl_king',true),'ok');eq(o.p.wl.beasts.length,3);eq(o.p.res,7);near(khWlHas(o.p,'bi').left,20,.05);
    eq(khSkillCost(o.g,o.p,'wl_order'),4);
    const L=khWlHas(o.p,'bi').left;let order=[];const e0=khWlHit;khWlHit=function(g,u,b,t,a,k){if(k==='order')order.push(b.k);return e0.apply(this,arguments)};
    cast(o,'wl_order');eq(o.p.res,3);near(khWlHas(o.p,'bi').left,L+3,.01,'长契');step(o,1.25);khWlHit=e0;
    eq(order.join(),'bi,zheng,zheng,zheng,qi,qi');ok(!o.p.wl.combo.length);eq(o.p.wl.beasts.length,3,'号令不消耗异兽');
    step(o,40);eq(kinds(o.p),'qi','副兽到时离场，主兽常驻');eq(khSkillCost(o.g,o.p,'wl_order'),7);
  }
  { // 单兽、两种双兽都能下令
    for(const [add,want] of [[[],'qi'],[['wl_zheng'],'zheng,zheng,zheng,qi'],[['wl_bifang'],'bi,qi']]){
      const o=scene(hero(1));for(const id of add)cast(o,id);o.p.res=7;const got=[];const e0=khWlHit;
      khWlHit=function(g,u,b,t,a,k){if(k==='order')got.push(b.k);return e0.apply(this,arguments)};
      cast(o,'wl_order');o.p.mx=1;step(o,1.3);khWlHit=e0;eq(got.join(),want);ok(o.p.moving||o.p.mx);
    }
  }
  { // 中途目标死了转打下一个；突袭全员转火；号令追加不回魄
    const o=scene(hero(1),3);cast(o,'wl_zheng');cast(o,'wl_bifang');o.p.res=7;cast(o,'wl_order');step(o,.3);kill(o.g,o.e,null);
    let other=0;const e0=khWlHit;khWlHit=function(g,u,b,t,a,k){if(k==='order'&&t!==o.e)other++;return e0.apply(this,arguments)};step(o,1);khWlHit=e0;ok(other>=4);
    o.p.target=o.es[2].id;cast(o,'wl_pounce');ok(o.p.wl.beasts.every(b=>b.tid===o.es[2].id));eq(o.p.wl.prey,o.es[2].id);
    step(o,1);ok(o.p.wl.beasts.every(b=>b.tid===o.es[2].id));
  }
  { // 不替玩家开怪；切系、倒下、重进都不残留
    const o=scene(hero(1));o.e.combat=false;const hp=o.e.hp;
    for(let i=0;i<90;i++){o.e.combat=false;unitUpdate(o.g,o.p,TICK);o.g.t+=TICK}eq(o.e.hp,hp);ok(!o.e.combat);
    o.e.combat=true;cast(o,'wl_zheng');cast(o,'wl_bifang');o.p.res=7;cast(o,'wl_order');kill(o.g,o.p,null);
    eq(kinds(o.p),'qi');eq(o.p.wl.combo.length,0);
    const q=scene(hero(1));cast(q,'wl_zheng');refreshHero(q.g,charStats(hero(0)));eq(q.p.wl.beasts.length,0);eq(q.p.wl.ti,0);eq(castSk(q.g,q.p,'wl_bolt',true),'unknown');
    refreshHero(q.g,charStats(hero(1)));eq(kinds(q.p),'qi');
  }
  { // 三只兽共用一份回魄计数
    const o=scene(hero(1));cast(o,'wl_zheng');cast(o,'wl_bifang');o.p.res=0;step(o,6);const r=o.p.res;ok(r>=2&&r<=6,'六秒回魄 '+r);
    const x=scene(hero(1));x.p.res=0;cast(x,'wl_bolt');step(x,1.6);ok(x.p.res>=2,'摄魂弹命中回 2 魄');
  }
  // 余魂、先机、护身、强韧
  {
    const o=scene(hero(0),2);o.p.res=0;kill(o.g,o.e,o.p);eq(o.p.res,1);kill(o.g,o.es[1],o.p);eq(o.p.res,1,'五秒一次');
    const a=charStats(hero(1)),b=charStats(hero(1,40,'k22'));near(a.hpMax/b.hpMax,1.06,.01);eq(a.flags.wl_guard,3);
  }
  // —— 四、全自动、基础自动、队友 ——
  for(const ti of [0,1]){
    const o=scene(hero(ti),1,'five');o.g.auto=true;const used={};const e0=ev;
    ev=function(g,x){if(x.k==='sk'&&x.u===o.p.id)used[x.id]=(used[x.id]||0)+1;return e0.apply(this,arguments)};
    let ch=0;step(o,40,()=>{o.p.mx=o.p.my=0;if(o.p.cast?.chan)ch++;khWlAI(o.g,o.p,o.e,[o.e],true)});ev=e0;
    if(ti===0){ok(used.wl_rot>=2&&used.wl_pain>=2&&used.wl_soul>=1);ok(ch>600,'大半时间在抽魂 '+ch);ok(!used.wl_plague)}
    else{ok(used.wl_order>=6,'号令 '+used.wl_order);ok(used.wl_zheng>=1&&used.wl_bifang>=1&&used.wl_pounce>=3)}
    // 基础自动只补这一招
    const q=scene(hero(ti));q.g.khBasic=true;q.e.x=q.p.x;q.e.y=q.p.y-150;q.g.input.press.length=0;applyInput(q.g,q.p,q.g.input);
    eq(q.p.cast?.id,ti?'wl_bolt':'wl_drain');ok(q.p.cast.khBasic);
    if(!ti){step(q,1.1);cast(q,'wl_rot');step(q,1.2);applyInput(q.g,q.p,q.g.input);ok(q.p.cast?.chan)}
  }
  {
    const g=newDungeon(charStats(hero(0)),'ruins',37,{});g.auto=true;
    const s=botTalSheet({cls:'warlock',name:'幽烛',lv:40,fac:'seal',race:'human',pow:1,hpMax:3000,armor:.03,crit:.15,sk:CLS.warlock.sk.slice()});
    ok(s.sk.length>=6);ok(s.flags.wl_ti);
  }
  console.log('术士双系专项通过：39 点、逐跳加速、三魂、传染、三兽号令、清场和自动打法。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});
