'use strict';
// node tests/orange2-mage-test.cjs [index.html]。法师三件核心橙装和通用护腕：三阶效果、文字里的数字、变招优先级和过期、打断、清进度、队友、竞技场。
// 只用内存里的临时角色，不写真实存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  const realMob=mobAI,realPos=botPos;mobAI=()=>{};
  const near=(a,b,m,e=1e-6)=>check.ok(Math.abs(a-b)<=e,m+'：'+a+' 应为 '+b);
  function hero(ti){
    const ch=newChar('seal','human','mage','法师'+ti);ch.lv=40;
    for(const b of botTrees('mage',ti))for(const t of TREE.mage[b].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,ti));
    for(const s of SLOTS)ch.eq[s]=ITEM['set3_mage_'+s]?'set3_mage_'+s:greenFor('mage',s,19);
    return ch;
  }
  function sheet(ti,core,com){
    const st=charStats(hero(ti)),f={...st.flags};
    for(const k of ['khSuC','khSu2','khSu4','khSu6','khLegend','khForm','khWeapon'])delete f[k];
    if(core){f.khOrange='mage'+ti;f.khOrT=core}
    if(com){f.khOrCom='mage';f.khOrComT=com}
    return {...st,flags:f};
  }
  function stage(ti,core=1,com=0,o={}){
    const g=baseG(o.kind||'field',o.seed||45119,{auto:!!o.auto});
    g.khBasic=!!o.basic;g.pull=true;g.pullT=-9;g.calm=0;g.manual=!o.auto;g.led=ledNew();
    const p=mkHero(g,sheet(ti,core,com),-200,0,true),e=foe(g,0,0,'t_fei');
    p.target=e.id;g.boss=e;seen.length=0;
    if(!o.luck)g.rnd=()=>.999;      // 不暴击，好核对比例
    return {g,p,e};
  }
  function foe(g,x,y,mob='tq_panzu',combat=true){const e=mkMob(g,mob,40,x,y,{face:0});e.combat=combat;e.hp=e.hpMax=1e9;return e}
  const seen=[];
  function run(g,n,each){for(let i=0;i<n;i++){if(each)each(i);tickG(g);seen.push(...g.ev);g.ev.length=0}}
  const sec=s=>Math.ceil(s/TICK-1e-6);
  const kinds=k=>seen.filter(o=>o.k==='khOr'&&o.kind===k);
  const dmg=(u,t)=>seen.filter(o=>o.k==='dmg'&&o.s===u.id&&o.t===t.id).map(o=>o.v+(o.abs||0));
  const shot=(g,p,from)=>g.proj.filter(q=>q.s===p.id&&q.khFrom===from).at(-1);
  const free=p=>{p.gcd=0;p.res=p.resMax};
  const S=p=>khOrState(p),C=p=>khOrCState(p);

  // —— 文字和数字对得上 ——
  {
    const M=KH_ORANGE_DEF.mage,ten=['零','一','两','三','四'],has=(s,...a)=>{for(const x of a)check.ok(s.includes(x),'文字应写明「'+x+'」：'+s)};
    has(M[0][5],'每打出 '+KH_MG.need[0]+' 发','留 '+KH_MG.keep[0]+' 秒','读条 '+KH_MG.read+' 秒','瞬发炎爆的 '+KH_MG.times+' 倍');
    has(M[0][6][1],'改为 '+KH_MG.need[1]+' 发');check.equal(KH_MG.need[1],KH_MG.need[2]);
    has(M[0][7][1],'溅射'+ten[KH_MG.splash*10]+'成','飞 '+KH_MG.bird+' 秒','每秒');
    has(M[1][5],'最多存 '+KH_MG.cap+' 层','留 '+KH_MG.hold+' 秒','多打 '+KH_MG.chain*100+'%','最多'+ten[KH_MG.chain*KH_MG.links*10]+'成','每放出 '+KH_MG.lances+' 发','读条 '+KH_MG.spikeRead+' 秒','普通冰刺的 '+KH_MG.spike+' 倍','各受'+ten[KH_MG.side*10]+'成');
    has(M[1][6][1],KH_MG.field+' 秒冰面','最多'+ten[KH_MG.fields]+'条','快 '+Math.round((1-KH_MG.slick)*100)+'%','再挨'+ten[Math.floor(KH_MG.crack*10)]+'成半');
    has(M[1][7][1],'打出'+ten[KH_MG.kun*10]+'成','攒 '+KH_MG.winter+' 发');
    const B=KH_BALL;check.equal(B.need[0],B.need[1]);
    has(M[2][5],'每放电 '+B.need[0]+' 次','满层放电的 '+B.mul[0]+' 倍','各受'+ten[B.side*10]+'成','不看冷却','不耗法力');
    has(M[2][6][1],B.mul[1]+' 倍',B.free+' 发炎弹');has(M[2][7][1],'每 '+B.need[2]+' 次',B.mul[2]+' 倍');
    const K=KH_ORANGE_COMMON.mage;has(K[5],KH_MG.land[0]+' 秒内');has(K[6][1],KH_MG.land[1]+' 秒','回 '+KH_MG.back+' 点');has(K[7][1],KH_MG.again+' 秒内');
  }

  /* ---------- 朱雀翎羽 ---------- */
  const pop=(g,p)=>{khArcFire(g,p,1);free(p);check.equal(castSk(g,p,'m_pyro',true),'ok');check.ok(!p.cast,'焰心炎爆是瞬发')};
  {
    const {g,p,e}=stage(0);run(g,1);
    let one=0;
    for(let i=1;i<=KH_MG.need[0];i++){
      check.ok(!(S(p).until>g.t),'第 '+i+' 发之前没有凤羽');pop(g,p);one=shot(g,p,'m_pyro').dmg;
      if(i<KH_MG.need[0])check.equal(S(p).n,i);
    }
    near(S(p).until-g.t,KH_MG.keep[0],'凤羽时长');check.equal(S(p).n,0);
    // 不耗法力、不看本体冷却、按键改名
    check.ok(p.cds.m_pyro>5);run(g,1);check.equal(khSkillCost(g,p,'m_pyro'),0);
    const h=khOrStatus(g,p);check.equal(khOrKeys(g,p).swap.m_pyro.n,'焚天炎爆');check.ok(khOrHot(g,p).has('m_pyro'));check.match(h.value,/秒/);
    // 同时有焰心：先打瞬发，照常耗蓝，凤羽留着，计数继续
    khArcFire(g,p,1);check.ok(khSkillCost(g,p,'m_pyro')>0);check.equal(Object.keys(khOrKeys(g,p).swap).length,0);
    free(p);check.equal(castSk(g,p,'m_pyro',true),'ok');check.ok(!p.cast);check.equal(S(p).n,1);check.ok(S(p).until>g.t);
    // 站住读一发：吃急速，读完才扣凤羽，直伤正好四倍，法力不动
    run(g,1);p.gcd=0;p.res=0;check.equal(castSk(g,p,'m_pyro',true),'ok');
    near(p.cast.dur,KH_MG.read*p.sec.speed,'焚天炎爆读条');check.equal(p.cast.sk.n,'焚天炎爆');check.equal(SK.m_pyro.n,'炎爆');
    run(g,sec(p.cast.dur)-2);check.ok(p.cast&&S(p).until>g.t,'读条途中凤羽还在');
    g.proj.length=0;seen.length=0;run(g,3);
    const big=shot(g,p,'m_pyro');near(big.dmg/one,KH_MG.times,'焚天炎爆是瞬发的几倍',1e-9);
    check.ok(!(S(p).until>g.t)&&!S(p).big,'放出后扣掉凤羽');check.equal(S(p).n,1,'自己不算一发瞬发');
    const cost=khSkillCost(g,p,'m_pyro');check.ok(cost>0);
    run(g,30);check.equal(kinds('phoenix').length,1);check.equal(kinds('phoenix')[0].pts,Math.max(...dmg(p,e)));check.ok(g.led.m[p.id].d.khor_mage_0>0);
    check.ok(!S(p).bird,'一阶没有朱雀');
    // 普通手读炎爆不算数，也没有四倍
    free(p);p.cds.m_pyro=0;check.equal(castSk(g,p,'m_pyro',true),'ok');check.equal(p.cast.sk.n,'炎爆');run(g,sec(p.cast.dur)+1);
    check.equal(S(p).n,1);near(shot(g,p,'m_pyro').dmg/one,1/KH_PYRO_PROC_DMG,'普通手读',1e-9);
  }
  {
    // 过期。读到一半到时间也让它读完
    const {g,p}=stage(0);S(p).until=g.t+KH_MG.keep[0];run(g,sec(KH_MG.keep[0])+1);check.ok(khSkillCost(g,p,'m_pyro')>0,'过期就没了');check.equal(Object.keys(khOrKeys(g,p).swap).length,0);
    S(p).until=g.t+.3;run(g,1);p.gcd=0;check.equal(castSk(g,p,'m_pyro',true),'ok');const c=p.cast;run(g,sec(c.dur)-1);check.ok(g.t>S(p).until&&p.cast===c);
    seen.length=0;run(g,30);check.equal(kinds('phoenix').length,1,'到时间前起手的能读完');
  }
  for(const tier of [1,2]){
    // 被打断：各阶凤羽都还在。目标半路没了也不扣
    const {g,p,e}=stage(0,tier);S(p).until=g.t+KH_MG.keep[0];run(g,1);p.gcd=0;castSk(g,p,'m_pyro',true);run(g,10);check.ok(S(p).big);
    g.input.mx=1;run(g,1);g.input.mx=0;run(g,1);check.ok(!p.cast);check.ok(S(p).until>g.t,tier+' 阶打断后的凤羽');
    S(p).until=g.t+KH_MG.keep[0];run(g,1);p.gcd=0;check.equal(castSk(g,p,'m_pyro',true),'ok');run(g,sec(p.cast.dur)-1);e.reset=true;run(g,2);e.reset=false;
    check.ok(!p.cast&&S(p).until>g.t,'目标没了，凤羽留着');
  }
  {
    // 三阶：七发、溅射两名近处的、朱雀每秒啄一下，追加伤害不再触发橙装
    const {g,p,e}=stage(0,3),a=foe(g,60,0),b=foe(g,0,90),c=foe(g,0,200);run(g,1);
    for(let i=0;i<KH_MG.need[2];i++)pop(g,p);check.ok(S(p).until>g.t);g.proj.length=0;run(g,1);
    p.gcd=0;castSk(g,p,'m_pyro',true);run(g,sec(p.cast.dur));seen.length=0;run(g,20);
    const v=kinds('phoenix')[0].pts;check.equal(kinds('phoenix').length,1);
    near(dmg(p,a)[0],v*KH_MG.splash,'溅射',1);near(dmg(p,b)[0],v*KH_MG.splash,'溅射',1);check.equal(dmg(p,c).length,0,'只溅两名');
    check.equal(S(p).bird.tid,e.id);rmBuff(e,'pyro',p.id);seen.length=0;run(g,sec(KH_MG.bird)+3);
    check.equal(dmg(p,e).filter(x=>Math.abs(x-v*KH_MG.peck)<=1).length,KH_MG.bird,'朱雀啄八下');check.ok(!S(p).bird);check.equal(S(p).n,0);check.equal(kinds('phoenix').length,0);
  }
  /* ---------- 玄冥寒髓 ---------- */
  const lance=(g,p)=>{khArcIce(g,p,khPath(g,p));free(p);check.equal(castSk(g,p,'m_ice',true),'ok');return shot(g,p,'m_shatter').dmg};
  {
    // 玄霜：五层、留十五秒。不穿是两层八秒，凛冬照旧五层
    for(const core of [1,0]){
      const {g,p}=stage(1,core);run(g,1);for(let i=0;i<8;i++)khArcIce(g,p,khPath(g,p));
      check.equal(khReady(g,'m_ice').stacks,core?KH_MG.cap:2);near(khReady(g,'m_ice').until-g.t,core?KH_MG.hold:8,'玄霜时长');
      khClear(g,'m_ice');check.equal(castSk(g,p,p.sk[SK_SLOTS]),'ok');check.equal(khReady(g,'m_ice').stacks,5);
      g.khBurst=null;khArcIce(g,p,khPath(g,p));check.equal(khReady(g,'m_ice').stacks,core?5:2);
    }
  }
  {
    const {g,p,e}=stage(1);run(g,1);const list=[];
    for(let i=0;i<6;i++)list.push(lance(g,p));
    list.forEach((v,i)=>near(v/list[0],1+KH_MG.chain*Math.min(KH_MG.links,i),'连放第 '+(i+1)+' 发',1e-9));
    p.cds.m_counter=p.cds.m_blink=0;castSk(g,p,'m_counter',true);castSk(g,p,'m_blink',true);near(lance(g,p)/list[0],1.4,'不占公共冷却的不断',1e-9);
    releaseSkill(g,p,'m_bolt',e);near(lance(g,p)/list[0],1,'放了寒弹就断',1e-9);
    // 攒满亮起，亮了接着攒，放出才扣
    S(p).n=KH_MG.lances-1;check.equal(Object.keys(khOrKeys(g,p).swap).length,0);lance(g,p);
    const h=khOrStatus(g,p);check.equal(khOrKeys(g,p).swap.m_bolt.n,'巨型冰刺');check.ok(khOrHot(g,p).has('m_bolt'));
    lance(g,p);lance(g,p);check.equal(S(p).n,KH_MG.lances+2);
    // 套装的瞬发寒弹不能让它不读条，也不被它用掉
    Object.assign(p.flags,{khSuC:[0,0,0,4],khSu2:3,khSu4:3});khSuState(p).instant=2;
    p.x=-200;p.y=0;p.face=0;free(p);g.proj.length=0;check.equal(castSk(g,p,'m_bolt',true),'ok');near(p.cast.dur,KH_MG.spikeRead*p.sec.speed,'巨型冰刺读条');check.equal(p.cast.sk.n,'巨型冰刺');
    g.input.mx=1;run(g,1);g.input.mx=0;run(g,1);check.ok(!p.cast);check.equal(S(p).n,KH_MG.lances+2,'打断不扣');
    check.equal(khSuState(p).instant,2);khSuReset(g,p);for(const k of ['khSuC','khSu2','khSu4'])delete p.flags[k];
    // 打穿一条直线：旁边的四成，线外的、没交战的不挨，锁定的目标挪开也算中
    p.x=-200;p.y=0;const back=foe(g,150,10),off=foe(g,0,160),calm=foe(g,100,0,'tq_panzu',false);
    khClear(g,'m_ice');khClearAll(g,p);free(p);castSk(g,p,'m_bolt',true);run(g,sec(p.cast.dur)-1);seen.length=0;const n=S(p).n;
    while(p.cast)run(g,1);
    check.equal(kinds('spike').length,1);near(kinds('spike')[0].fx,p.x,'出手位置');check.equal(S(p).n,n-KH_MG.lances,'只扣一根的数');check.equal(dmg(p,e).length,0,'飞到才算');
    e.y=140;run(g,sec(1));
    for(const u of [e,back])rmBuff(u,'chill');
    const main=dmg(p,e)[0],side=dmg(p,back)[0];check.equal(dmg(p,e).length,1,'每人只挨一次');check.equal(dmg(p,off).length+dmg(p,calm).length,0);check.ok(!calm.combat);
    check.equal(S(p).n,n-KH_MG.lances,'不算放了冰刺');check.ok(!khReady(g,'m_ice'),'不给玄霜');check.equal(S(p).list.length,0,'一阶没有冰面');
    check.ok(g.led.m[p.id].d.khor_mage_1>=main);
    // 和当场打一发普通冰刺比
    p.stk=null;addBuff(e,'chill',5);const one=dealDmg(g,p,e,190*(1+skb(p,'m_ice','dmg')),{khFrom:'m_ice',khExtra:1}),ch=main/one/KH_MG.spike;
    check.ok(ch>.8&&ch<1.45,'主目标约为普通冰刺的 '+KH_MG.spike+' 倍 '+(main/one).toFixed(2));
    check.ok(side/main>KH_MG.side*.8&&side/main<KH_MG.side*1.25,'旁边的约四成 '+(side/main).toFixed(2));
  }
  function khClearAll(g,p){g.proj.length=0;for(const u of g.units)if(u.team===1)u.buffs.length=0;p.stk=null}
  const spike=(g,p)=>{S(p).n=Math.max(S(p).n,KH_MG.lances);p.mx=p.my=0;free(p);check.equal(castSk(g,p,'m_bolt',true),'ok');check.equal(p.cast.sk.n,'巨型冰刺');while(p.cast)run(g,1)};
  {
    // 二阶：冰面两条、六秒、边走边读快一成，走出去才断
    const {g,p}=stage(1,2);run(g,1);for(let i=0;i<3;i++)spike(g,p);check.equal(S(p).list.length,KH_MG.fields);
    near(S(p).list.at(-1).until-g.t,KH_MG.field,'冰面时长',TICK*2);near(S(p).list.at(-1).dx,1,'方向');
    S(p).n=0;p.y=0;free(p);g.input.mx=1;run(g,1);check.equal(castSk(g,p,'m_bolt',true),'ok','冰面上走着起手');
    const fast=p.cast.dur;run(g,8);check.ok(p.cast,'走着读不断');cancelCast(g,p);S(p).list=[];S(p).edge=0;g.input.mx=0;run(g,1);free(p);castSk(g,p,'m_bolt',true);near(fast/p.cast.dur,KH_MG.slick,'读条快一成',1e-9);
    cancelCast(g,p);spike(g,p);S(p).n=0;free(p);castSk(g,p,'m_bolt',true);p.y=90;g.input.mx=1;run(g,10);check.ok(!p.cast,'走出冰面照常打断');g.input.mx=0;
    p.y=0;khClear(g,'m_ice');g.rnd=()=>0;spike(g,p);run(g,sec(.6));check.ok(dmg(p,g.boss).length>0&&!khReady(g,'m_ice'),'巨型冰刺不给玄霜');
    run(g,sec(KH_MG.field)+2);check.equal(S(p).list.length,0,'到时间收掉');
  }
  for(const tier of [1,2,3]){
    // 冰面炸开：到时间，站在上面的挨巨型冰刺的两成半。走开的不挨，后来站上来的按副目标算，第三条会把最早那条提前挤炸
    const {g,p,e}=stage(1,tier),b=foe(g,150,0),late=foe(g,300,300);run(g,1);spike(g,p);run(g,sec(1.5));
    const main=dmg(p,e)[0],side=dmg(p,b)[0];late.y=late.py=20;b.y=b.py=300;
    run(g,sec(KH_MG.field-1.7));seen.length=0;check.equal(kinds('shatter').length,0);run(g,sec(.5));
    if(tier===1){check.equal(kinds('shatter').length+dmg(p,e).length,0,'一阶没有冰面');continue}
    const k=kinds('shatter');check.equal(k.length,1);check.equal(k[0].fx,-200);check.equal(k[0].x,0,'字出在挨打的敌人那里');check.equal(k[0].y,0);check.equal(k[0].pts,2);
    near(dmg(p,e)[0],main*KH_MG.crack,'主目标',1);near(dmg(p,late)[0],main*KH_MG.side*KH_MG.crack,'后来站上来的',1);check.equal(dmg(p,b).length,0,'走开的不挨');check.ok(side>0);
    check.ok(!seen.some(o=>o.k==='dmg'&&o.crit));
    for(let i=0;i<3;i++)spike(g,p);run(g,2);check.equal(kinds('shatter').length,2,'第三条挤炸最早那条');check.equal(S(p).list.length,KH_MG.fields);
  }
  {
    // 三阶：小鲲晚一点沿原路补两成，凛冬期间少攒
    const {g,p,e}=stage(1,3),b=foe(g,150,0);run(g,1);spike(g,p);const at=g.t;seen.length=0;run(g,sec(.3));check.equal(kinds('echo').length,0);
    p.y=70;run(g,sec(1.2));const k=kinds('echo')[0];check.ok(k&&k.fy===0&&k.fx===-200,'小鲲走原路');
    for(const u of [e,b]){const d=dmg(p,u);check.equal(d.length,2);near(d[1],d[0]*KH_MG.kun,'补刺',1)}
    S(p).n=KH_MG.winter;check.equal(Object.keys(khOrKeys(g,p).swap).length,0);g.khBurst={id:'m_winter',owner:p.id,until:g.t+6};check.ok(khOrKeys(g,p).swap.m_bolt,'凛冬期间提前亮');
    p.y=0;free(p);castSk(g,p,'m_bolt',true);g.khBurst=null;while(p.cast)run(g,1);check.equal(S(p).n,0,'起手时亮着就按那时的数扣');
  }
  /* ---------- 九霄雷环 ---------- */
  // 充能叠满再出手：放电一次
  const shock=(g,p,e)=>{p.stk={id:'charge',n:t2charge(p),t:8};p.t2s.dis=1;p.res=100;const was=seen.length;releaseSkill(g,p,'m_bolt',e);seen.push(...g.ev);g.ev.length=0;return seen.slice(was).filter(o=>o.k==='dmg').map(o=>[o.t,o.v])};
  // 等雷球落地。飞的时候充能补满，好和满层放电直接比
  const fly=(g,u)=>{for(let i=0;i<sec(1);i++){u.stk={id:'charge',n:t2charge(u),t:8};run(g,1)}};
  {
    // 放电本身和不穿一样，不再加伤也不回蓝。打中两个只算一次，没攒满时连环电照旧
    const base=stage(2,0),b1=foe(base.g,40,0);run(base.g,1);const old=new Map(shock(base.g,base.p,base.e));
    const {g,p,e}=stage(2),b=foe(g,40,0);run(g,1);const hit=new Map(shock(g,p,e));
    near(hit.get(e.id),old.get(base.e.id),'主目标');near(hit.get(b.id),old.get(b1.id),'旁边的');near(p.res,100,'不回蓝');
    check.equal(S(p).n,1,'打中两个也只算一次');check.match(khOrStatus(g,p).tip,new RegExp('再放电 '+(KH_BALL.need[0]-1)+' 次'));
    check.ok(khSkillCost(g,p,'m_chain')>0);check.equal(Object.keys(khOrKeys(g,p).swap).length,0);
  }
  for(const tier of [1,2,3]){
    const {g,p,e}=stage(2,tier),b=foe(g,150,0),off=foe(g,0,220),calm=foe(g,280,0,'tq_panzu',false),need=KH_BALL.need[tier-1];run(g,1);
    let v=0;for(let i=1;i<=need;i++){check.ok(!khOrKeys(g,p).swap.m_chain,'第 '+i+' 次之前没亮');p.cds.m_chain=6;v=new Map(shock(g,p,e)).get(e.id);check.equal(S(p).n,i)}
    // 亮了不会自己飞出去，再放电也不多攒。不看冷却、不耗法力
    shock(g,p,e);run(g,sec(1));check.equal(kinds('orb').length,0,'等玩家自己甩');check.equal(S(p).n,need);
    const h=khOrStatus(g,p);check.equal(h.value,'已亮');check.match(h.tip,/已变成雷球/);check.equal(khOrKeys(g,p).swap.m_chain.n,'雷球');check.ok(khOrHot(g,p).has('m_chain'));
    check.equal(p.cds.m_chain,0);check.equal(khSkillCost(g,p,'m_chain'),0);
    // 走着就能甩，甩完把连环电剩下的冷却还回去
    g.proj.length=0;seen.length=0;p.gcd=0;p.res=0;p.stk=null;p.mx=1;check.equal(castSk(g,p,'m_chain',true),'ok');p.mx=0;
    check.equal(p.res,0);check.equal(S(p).n,0);check.equal(p.stk.n,1,'照样叠一层充能');near(p.cds.m_chain,5,'剩下的冷却',.1);
    seen.push(...g.ev);g.ev.length=0;check.equal(kinds('orb').length,1);check.equal(kinds('orb')[0].fx,p.x);check.equal(kinds('orb')[0].t,e.id);
    fly(g,p);check.equal(dmg(p,e).length,1);near(dmg(p,e)[0]/v,KH_BALL.mul[tier-1],'雷球是满层放电的几倍',.01);near(dmg(p,b)[0]/dmg(p,e)[0],KH_BALL.side,'穿过去的',.001);
    check.equal(dmg(p,off).length+dmg(p,calm).length,0);check.ok(!calm.combat);check.equal(S(p).n,0,'雷球不算放电');check.ok(g.led.m[p.id].d.khor_mage_2>=dmg(p,e)[0]);
    // 二阶起，接下来两发炎弹瞬发，走着也能放，之后照常读条
    check.equal(S(p).free||0,tier>1?KH_BALL.free:0);check.equal(khOrHot(g,p).has('m_bolt'),tier>1);
    for(let i=S(p).free||0;i>0;i--){free(p);p.mx=1;check.equal(castSk(g,p,'m_bolt',true),'ok');check.ok(!p.cast);check.equal(S(p).free,i-1)}
    free(p);p.mx=1;check.equal(castSk(g,p,'m_bolt',true),'moving');p.mx=0;check.equal(castSk(g,p,'m_bolt',true),'ok');check.ok(p.cast);
  }
  {
    // 过载的连环电在手：先打它，照常耗蓝，雷球还亮着，马上就能接着甩
    const {g,p,e}=stage(2);run(g,1);S(p).n=KH_BALL.need[0];khArcOverload(g,p,e,khPath(g,p));
    check.ok(khSkillCost(g,p,'m_chain')>0);check.ok(!khOrKeys(g,p).swap.m_chain);free(p);check.equal(castSk(g,p,'m_chain',true),'ok');check.ok(p.res<p.resMax);
    seen.length=0;run(g,1);check.equal(kinds('orb').length,0);check.equal(khOrKeys(g,p).swap.m_chain.n,'雷球');
    free(p);check.equal(castSk(g,p,'m_chain',true),'ok','亮着就按得动');run(g,1);check.equal(kinds('orb').length,1);check.ok(p.cds.m_chain>1,'连环电的冷却还回去');
  }
  /* ---------- 时空行者护腕 ---------- */
  const push=(g,on)=>{g.input.mx=on?-1:0;g.input.my=0};
  const blink=(g,p)=>g.input.press.push(p.sk.indexOf('m_blink'));
  const read=(g,p,id='m_bolt')=>{free(p);p.x=-200;p.y=0;return castSk(g,p,id,true)};
  const sent=id=>seen.filter(o=>o.k==='sk'&&o.id===id).length;
  {
    const {g,p}=stage(2,0,0);run(g,1);read(g,p);push(g,1);blink(g,p);run(g,1);check.ok(!p.cast,'不穿的时候照旧打断');
  }
  {
    // 推摇杆先让 0.4 秒，没按瞬步就打断，每条读条只让一次
    const {g,p}=stage(2,0,1);run(g,1);read(g,p);push(g,1);run(g,sec(KH_MG.grace)-1);check.ok(p.cast,'刚推不打断');run(g,2);check.ok(!p.cast,'没按瞬步就打断');
    push(g,0);run(g,1);p.gcd=0;p.cast=null;read(g,p,'m_bolt');p.cast.dur=3;push(g,1);run(g,3);push(g,0);run(g,sec(KH_MG.grace));check.ok(p.cast);push(g,1);run(g,1);check.ok(!p.cast,'同一条不让第二次');
    push(g,0);run(g,1);p.cds.m_blink=5;read(g,p);push(g,1);run(g,1);check.ok(!p.cast,'瞬步没好就照旧打断');
  }
  {
    // 推着摇杆瞬步：读条不断，走着放完，只算一次
    const {g,p}=stage(2,0,1);run(g,1);read(g,p);push(g,1);run(g,4);const x=p.x;blink(g,p);seen.length=0;run(g,1);check.ok(p.cast&&x-p.x>150,'读条中瞬步');check.equal(kinds('haste').length,1);
    run(g,sec(p.cast.dur));check.equal(sent('m_bolt'),1);check.equal(read(g,p),'moving','一次用完');
  }
  {
    // 落地后的下一条：窗口内起手，过了窗口也能走着放完；窗口外不行；站着读完不算用掉
    const {g,p}=stage(2,0,1);run(g,1);push(g,1);blink(g,p);run(g,1);near(C(p).until-g.t,KH_MG.land[0],'窗口',TICK*1.5);
    run(g,sec(KH_MG.land[0])-4);check.equal(read(g,p),'ok');run(g,12);check.ok(g.t>C(p).until&&p.cast);run(g,40);check.ok(!p.cast);check.equal(sent('m_bolt'),1);
    p.cds.m_blink=0;blink(g,p);run(g,sec(KH_MG.land[0])+2);check.equal(read(g,p),'moving');
    p.cds.m_blink=0;push(g,0);blink(g,p);run(g,1);read(g,p);while(p.cast)run(g,1);push(g,1);run(g,1);check.equal(read(g,p),'ok','站着读完不算用掉');
  }
  {
    // 二阶五秒、回十二点法力。三阶放出后还有一次，再没有第三次
    for(const tier of [2,3]){
      const {g,p}=stage(2,0,tier);run(g,1);push(g,1);blink(g,p);run(g,1);near(C(p).until-g.t,KH_MG.land[1],'窗口',TICK*1.5);
      p.resRegen=0;check.equal(read(g,p),'ok');const c=p.cast.cost,r=p.res=500;while(p.cast)run(g,1);near(p.res,r-c+KH_MG.back,'回蓝');
      check.equal(read(g,p),tier>2?'ok':'moving');if(tier<3)continue;
      near(C(p).until-g.t,KH_MG.again,'第二次',TICK*1.5);while(p.cast)run(g,1);check.equal(read(g,p),'moving','没有第三次');
    }
  }
  {
    // 自动炎弹：闪出射程也放完。凤羽在手时不抢走着读的那一次，留给焚天炎爆
    const {g,p}=stage(0,1,1,{basic:true});p.x=-380;run(g,2);check.ok(p.cast?.khBasic);push(g,1);run(g,2);blink(g,p);seen.length=0;run(g,1);check.ok(p.cast&&dist(p,g.boss)-g.boss.r>440,'闪出射程');
    while(p.cast)run(g,1);check.equal(sent('m_bolt'),1);
    push(g,0);p.x=-200;p.cast=null;p.queue=null;S(p).until=g.t+KH_MG.keep[0];p.cds.m_blink=0;push(g,1);blink(g,p);run(g,3);check.ok(!p.cast,'自动炎弹让开');
    free(p);g.input.press.push(p.sk.indexOf('m_pyro'));run(g,1);check.equal(p.cast?.sk.n,'焚天炎爆');seen.length=0;run(g,120);check.equal(kinds('phoenix').length,1,'走着放完焚天炎爆');
  }
  /* ---------- 清进度、互不影响、竞技场、队友、全自动 ---------- */
  {
    const {g,p,e}=stage(0,2),st=sheet(0,2,0);S(p).n=5;S(p).until=g.t+9;
    refreshHero(g,st);run(g,1);check.equal(S(p).n,5,'同一身装备不清');
    refreshHero(g,sheet(0,3,0));check.equal(p.khOr,null,'升阶清掉');S(p).n=5;refreshHero(g,sheet(1,1,0));check.equal(p.khOr,null);check.equal(S(p).key,'mage1');
    S(p).n=9;kill(g,p,e);run(g,1);check.equal(p.khOr,null,'倒下清掉');
    p.alive=true;p.hp=9;S(p).n=9;ev(g,{k:'wipe'});check.equal(p.khOr,null,'重打清掉');
  }
  for(const kind of ['arena','bg']){
    const {g,p}=stage(1,3,3);S(p).n=99;C(p).left=1;C(p).until=g.t+9;S(p).list=[{x:p.x,y:p.y,dx:1,dy:0,until:g.t+9}];check.ok(khOrSkate(g,p,'m_bolt'));
    g.kind=kind;check.equal(khIceCap(g,p),KH_ICE.cap);check.equal(khIceKeep(g,p),8);check.ok(!khOrSkate(g,p,'m_bolt'));check.equal(khOrCall(g,p,'read','m_bolt'),undefined);check.equal(khOrStatus(g,p),undefined);
    const G2=stage(0,3).g;G2.kind=kind;S(G2.player).until=99;check.ok(khSkillCost(G2,G2.player,'m_pyro')>0,'竞技场没有焚天炎爆');
    const G3=stage(2,3).g;G3.kind=kind;S(G3.player).n=99;check.ok(khSkillCost(G3,G3.player,'m_chain')>0,'竞技场没有雷球');
  }
  botPos=()=>true;
  const mate=(g,ti,x)=>{const r=botTalOf('mage',40,ti,'seal','human'),u=mkHero(g,{...botClone(r),name:'友'+ti,cls:'mage',lv:40,race:'human',fac:'seal',pow:lvK(40),hpMax:9000,armor:.1,crit:.2+r.crit,sk:r.sk.slice()},x,30,false);u.flags={...u.flags,khOrange:'mage'+ti,khOrT:1};u.target=g.boss.id;return u};
  // 队友躲圈时，护腕借用瞬步的冷却保住读条。仍按原方向走，不能闪进别的区域。
  function dodge(ti,tier){
    const {g}=stage(ti),u=mate(g,ti,-240);
    if(tier)Object.assign(u.flags,{khOrCom:'mage',khOrComT:tier});
    u.res=500;u.resRegen=0;
    check.equal(castSk(g,u,'m_bolt'),'ok');
    const cast=u.cast,x=u.x;
    addZone(g,{kind:'circle',s:g.boss.id,x:x+20,y:u.y,r:50,t:2,dmg:1});
    u.ai.dz=2;u.ai.react=0;
    return {g,u,cast,x};
  }
  for(const ti of [0,1,2]){
    const {g,u,cast,x}=dodge(ti,ti+1);
    botAI(g,u,TICK);
    check.equal(u.cast,cast,'躲圈不中断');
    check.ok(u.mx<0&&u.x===x,'沿原路线躲圈');
    near(u.cds.m_blink,khOrCd(g,u,'m_blink'),'使用瞬步实际冷却');
    unitUpdate(g,u,TICK);check.ok(u.x<x&&x-u.x<20,'没有额外位移');
    check.equal(g.ev.filter(v=>v.kind==='haste').length,1);
    u.mx=0;while(u.cast)unitUpdate(g,u,TICK);
    near(u.res,500-cast.cost+(ti?KH_MG.back:0),'只在读完后回蓝');
    check.equal(C(u).left,ti===2?1:0,'三阶才保留第二次');
  }
  for(const why of ['none','cd','bar','mana','arena','bg']){
    const {g,u,x}=dodge(2,why==='none'?0:2);
    if(why==='cd')u.cds.m_blink=2;
    if(why==='bar')u.sk=u.sk.filter(id=>id!=='m_blink');
    if(why==='mana')u.res=0;
    if(why==='arena'||why==='bg')g.kind=why;
    botAI(g,u,TICK);
    check.ok(!u.cast&&u.mx<0&&u.x===x,'未生效照常取消读条并躲圈 '+why);
    check.equal(u.cds.m_blink||0,why==='cd'?2:0);
  }
  {
    const {g,u}=dodge(1,3);
    u.flags.khOrT=2;S(u).list.push({x:u.x,y:u.y,dx:1,dy:0,until:g.t+5});
    botAI(g,u,TICK);check.ok(u.cast&&!(u.cds.m_blink>0),'冰面已经能走，不交瞬步');
  }
  {
    const {g,u,cast}=dodge(2,3);
    g.kind='dungeon';unitUpdate(g,u,TICK);
    check.ok(u.cast===cast&&!(u.cds.m_blink>0),'站着读条不交瞬步');
    u.mx=-1;u.stun=1;
    check.ok(!khOrSkate(g,u)&&!(u.cds.m_blink>0),'昏迷期间不能交瞬步');
    u.stun=0;unitUpdate(g,u,TICK);
    check.ok(u.cast===cast&&u.cds.m_blink>0,'副本内主动走位同样保留读条');
  }
  {
    // 两个炎系同场：各攒各的
    const {g,p,e}=stage(0,1,0,{luck:1}),u=mate(g,0,-240);S(u).n=KH_MG.need[0]-1;S(p).n=3;u.res=1000;
    run(g,sec(60),()=>{u.res=Math.max(u.res,300)});
    const by=kinds('phoenix').map(o=>o.u);check.ok(by.includes(u.id)&&!by.includes(p.id),'队友放出焚天炎爆');check.equal(S(p).n,3);check.ok(g.led.m[u.id].d.khor_mage_0>0&&!g.led.m[p.id]?.d.khor_mage_0);
    check.ok(e.hp<e.hpMax);
  }
  {
    // 冰系队友：凛冬期间寒弹瞬发，巨型冰刺照样读条
    const {g,p}=stage(1,1,0,{luck:1}),u=mate(g,1,-240);S(u).n=KH_MG.lances;u.res=900;addBuff(g.boss,'chill',9);u.khBurst={id:'m_winter',owner:u.id,until:g.t+9,next:0};
    check.equal(castSk(g,u,'m_bolt'),'ok');near(u.cast.dur,KH_MG.spikeRead,'队友的巨型冰刺');run(g,sec(8));
    check.ok(kinds('spike').some(o=>o.u===u.id));check.equal(S(p).n,0);check.ok(g.led.m[u.id].d.khor_mage_1>0);
  }
  {
    // 雷系队友：攒满自己甩，雷球另有队友的倍数，不动玩家的进度
    const {g,e}=stage(2,1),u=mate(g,2,-240),v=new Map(shock(g,u,e)).get(e.id);S(u).n=KH_BALL.need[0];
    u.gcd=0;g.proj.length=0;seen.length=0;check.ok(khOrWant(g,u,e,[e],true));u.stun=9;fly(g,u);
    check.equal(kinds('orb').filter(o=>o.u===u.id).length,1);check.equal(S(u).n,0);near(dmg(u,e)[0]/v,KH_BALL.mul[0]*KH_BALL.mate,'队友的雷球',.01);check.equal(S(g.player).n,0);
  }
  botPos=realPos;
  for(const [ti,kind] of [[0,'phoenix'],[1,'spike'],[2,'orb']]){
    const {g,p}=stage(ti,3,3,{auto:true,luck:1});run(g,sec(75));check.ok(kinds(kind).filter(o=>o.u===p.id).length>=1,'全自动没打出 '+kind);check.ok(Number.isFinite(p.dmg)&&p.res>=0);
  }
  mobAI=realMob;
  return '焚天炎爆 '+KH_MG.times+' 倍、巨型冰刺 '+KH_MG.spike+' 倍';
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map();
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const context={check,console,Math:math,Date:class extends Date{static now(){return 1797408000000}},
  window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:()=>({querySelectorAll(){return []},classList:{add(){},remove(){},toggle(){}}}),querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:60000});
console.log('通过 · 法师双橙：三件核心三阶、护腕三阶、变招优先级与过期、打断、清进度、队友与全自动、竞技场不生效。'+context.result);
