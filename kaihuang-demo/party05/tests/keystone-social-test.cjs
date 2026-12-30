'use strict';
process.env.TZ='UTC';
// node tests/keystone-social-test.cjs [index.html]。山海秘境的社交：电脑玩家的秘境分和最高层（按周慢慢变）、世界和公会频道的求带话术
// （只提真实的五个本和合理的层数）、集合石「找队伍」按分数拒收秒收、进别人的车不动自己的镇石、组人申请和踢人、下周道歉、
// 私信求带的上限、带人回报和称号、新存档字段的校验。只用内存存档、临时角色、假时钟和假页面。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function trial(){
  loadGame();
  const ch=newChar('star','zhong','mage','秘境社交试跑');
  ch.lv=LV_CAP;ch.qd.q11=1;ch.eq={weapon:KH_LEGEND.mage};
  for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_mage_'+part;
  // 其余部位挑能穿的最高装等，凑一身满级行头（装等是十四个部位的平均）
  for(const s of SLOTS)if(!ch.eq[s]){const it=Object.values(ITEM).filter(i=>i.slot===khSlotBase(s)&&mayEquip(ch,i)&&!Object.values(ch.eq).includes(i.id)&&!i.setTier).sort((a,b)=>b.il-a.il)[0];if(it)ch.eq[s]=it.id}
  addChar(ch);
  check.ok(charStats(CH).il>=50,'临时角色是满级行头：'+charStats(CH).il);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let last=null;
  popup=(title,html,btns)=>{last={title,html,btns:btns.map(b=>b.t),fn:btns.map(b=>b.fn)};uiShow('pop')};
  const W=socWorld(),wk=ksWeekN(),realDg=new Set(KS_DG.map(ksDgN));
  const best=lv=>{const o={};for(const dg of KS_DG)o[dg]={lv,time:Math.round(ksLimit(dg,lv)*.8),inTime:true};return o};

  // 开关（线上默认开，?ks=0 关）关着时：频道不说秘境的话，找队伍也不出车
  check.equal(KS_ON,true,'线上默认打开');KS_ON=false;
  const anyCap=W.P.find(p=>p.f===CH.fac&&socLv(W,p,socNow())>=LV_CAP);
  check.ok(anyCap,'世界里有满级的电脑玩家');
  check.equal(ksChatW(W,anyCap,LV_CAP,21),0);
  check.equal(ksGuildChat(W,{mem:[],log:[]},anyCap,[]),false);
  KS_ON=true;

  // 电脑玩家的秘境身份：满级才有，同一天算出来一样，秘境分就是五个本成绩加起来
  const on=ksOnline(W,socNow());
  check.ok(on.length>=10,'晚上在线的满级电脑玩家够多：'+on.length);
  for(const {p,o} of on){
    check.equal(o.il,khGuildOutfit({id:p.i,n:p.n,c:p.c,r:p.r},LV_CAP).il,'秘境卡与战斗读取同一身装备');
    check.ok(o.il>0&&o.best>=KS_MIN&&o.best<=18,'装等和最高层在合理范围');
    check.equal(o.score,KS_DG.reduce((s,dg)=>s+ksDgScore(o.dgs[dg],dg),0));
    KS_SOC.peepK='';check.deepEqual(ksPeep(W,p),o,'同一个人同一天算出来一样');
  }
  const low=W.P.find(p=>socLv(W,p,socNow())<LV_CAP);
  if(low)check.equal(ksPeep(W,low),null,'没满级没有秘境分');
  check.ok(on.every(({p,o})=>!p.kit&&o.il===ksIl(clamp(o.practice,2,15))),'未分装居民按实绩穿装且不落档');
  for(const {p} of on){
    const eq=socEq(p,LV_CAP);
    for(const s of SLOTS)check.ok(khCanSlot({cls:p.c,lv:LV_CAP,eq},ITEM[eq[s]],s),p.c+' '+s);
  }
  // 按周慢慢变：三周以后有人进步，有人原地或者往回掉
  const later=clock.now+21*864e5,diff=on.map(({p,o})=>{const o2=ksPeep(W,p,later);return o2?o2.score-o.score:0});
  KS_SOC.peepK='';
  check.ok(diff.some(d=>d>0)&&diff.some(d=>d<=0),'三周后有人分涨了，也有人没涨');
  check.ok(diff.every(d=>Math.abs(d)<900),'变化是慢慢来的');

  // 频道话术：只提真实存在的五个本，层数在 2 到 18 之间，没有漏填的占位
  const lines=[];
  const scan=x=>{
    if(typeof x!=='string')return;lines.push(x);
    check.ok(!/\{\w+\}/.test(x),'有漏填的占位：'+x);
    for(const m of x.matchAll(/\+(\d+)|(\d+) ?层/g)){const n=+(m[1]||m[2]);if(m[1]==='1')continue;check.ok(n>=KS_MIN&&n<=18,'层数不合理：'+x)}      // 「+1」是附和
    for(const id of DG_LIST)if(!KS_DG.includes(id)&&!realDg.has(DUNGEON[id].n)&&![...realDg].some(n=>n.includes(DUNGEON[id].n)))check.ok(!x.includes(DUNGEON[id].n),'提到了秘境里没有的本：'+x);
  };
  CH.ksBest=best(9);CH.ksScore=ksScore(CH);
  ksSocOf(CH).fav[on[0].p.i]=wk;
  const pool=socOnlineList(W,CH.fac,socNow());
  SOC.q.length=0;const seen=new Set(W.log[CH.fac]);
  for(let k=0;k<400;k++)ksChat(W,CH.fac,on[k%on.length].p,pool);
  const g={mem:on.slice(0,8).map(x=>({i:x.p.i})),log:[],pts:0};
  let gHit=0;for(let k=0;k<200;k++)if(ksGuildChat(W,g,on[k%8].p,[]))gHit++;
  check.ok(gHit>10&&gHit<120,'公会频道点名找会长带车，但不刷屏：'+gHit);
  for(const m of W.log[CH.fac])if(!seen.has(m))scan(m.x);
  for(const m of g.log)scan(m.x);
  for(const q of SOC.q)scan(typeof q.x==='function'?q.x():q.x);
  check.ok(lines.length>=400,'说了足够多的话：'+lines.length);
  check.ok(lines.some(x=>/求带|带带/.test(x))&&lines.some(x=>/差个|缺|来个/.test(x)),'有求带也有组人');
  check.ok(lines.some(x=>KS_DG.some(dg=>x.includes(ksDgN(dg)))),'喊话里带本名');
  check.ok(lines.some(x=>x.includes(CH.name)),'有人提到玩家（人情、点名）');
  // 晚上比白天话多，越难的词缀周越多人求带
  check.ok(ksChatW(W,on[0].p,LV_CAP,21)>ksChatW(W,on[0].p,LV_CAP,10)*1.5);

  // 找队伍：晚上有好几辆车，五个位置对得上，层数门槛合理
  const groups=ksGroups();
  check.ok(groups.length>=2&&groups.length<=8,'晚上的车：'+groups.length);
  for(const gr of groups){
    check.ok(KS_DG.includes(gr.dg)&&gr.lv>=KS_MIN&&gr.lv<=18);
    const roles=gr.mem.map(m=>m.r).concat(gr.miss).sort();
    check.ok(gr.miss.length>=1);
    check.deepEqual(roles,KS_ROLES5.slice().sort(),'每辆车精确列出五个位，不合并多个输出空位');
    check.equal(gr.il,socIl(W.P[gr.lead],LV_CAP));
    check.ok(ksPeep(W,W.P[gr.lead]).best>=3,'队长自己打过三层以上');
    check.ok(gr.req===0||gr.req%50===0);
  }
  check.equal(ksGroups(),groups,'同一个十分钟里是同一批车');
  // 申请：按分数拒、收、秒收，同一辆车结果固定
  const L=on.find(x=>SOC_PERS[x.p.p].k!=='help').p, mk=(id,o)=>Object.assign({id:'t'+id,slot:1,lead:L.i,dg:'ruins',lv:10,aff:ksAffixes(10),mem:[{i:L.i,r:ksRoleP(L)}],miss:['dps'],req:1000,kick:false,il:55,score:1500},o);
  CH.ksBest=best(15);CH.ksScore=ksScore(CH);
  check.ok(ksScore(CH)>=1500);
  let a=ksJudge(mk(1));check.equal(a.ok,1);check.equal(a.fast,1,'分很高秒收');check.ok(KS_T.accFast.includes(a.line));
  check.equal(ksJudge(mk(2,{miss:['tank']})).why,'role','不缺你的位置');
  CH.ksBest=best(9);CH.ksScore=ksScore(CH);
  a=ksJudge(mk(3));check.equal(a.ok,1);check.ok(!a.fast,'够分但不算高，正常收');
  CH.ksBest={ruins:{lv:4,time:900,inTime:true}};CH.ksScore=ksScore(CH);
  a=ksJudge(mk(4));check.equal(a.ok,0);check.ok(KS_T.rejScore.some(x=>a.line===socFill(x,L,W,{req:1000})),'分不够被拒，说的是分数的话：'+a.line);
  const hard=groups.find(g=>g.req>=400&&g.miss.includes('dps'));
  check.ok(hard);check.equal(ksApplyTo(hard).ok,0);
  CH.ksBest=best(15);CH.ksScore=ksScore(CH);
  check.equal(ksApplyTo(hard).ok,0,'同一辆车拒过就是拒过，不能反复点');
  const cls0=CH.cls;CH.cls='priest';
  a=ksJudge(mk(5,{miss:['heal','dps'],kick:true}));
  CH.cls=cls0;
  check.equal(a.ok,0);check.ok(KS_T.rejKick.includes(a.line),'要会打断的车不收牧师');
  check.ok(ksJudge(mk(6,{lv:3,req:0})).ok,'三层以下不限分');
  check.equal(ksApplyTo(mk(7)).why,'expired','非本批车不能拿到许可');
  const lowCar=groups.find(g=>g.low);
  check.equal(ksCanJoin(lowCar),false);
  check.ok(ksApplyTo(lowCar).ok&&ksCanJoin(lowCar),'真实低层车申请通过后能上车');
  check.ok(lowCar.miss.filter(r=>r==='dps').length>=2);
  const lowTeam=ksGroupTeam(lowCar);
  check.equal(new Set(lowTeam).size,4);
  check.deepEqual(lowTeam.map(i=>ksRoleP(W.P[i])).sort(),ksNeedRoles().sort(),'玩家只占一个输出，剩余空位都有世界人物补上');
  const before=CH,alt=newChar('star','zhong','mage','秘境分身');alt.lv=LV_CAP;
  KS_SOC.pick=[lowTeam[0]];CH=alt;
  check.equal(ksCanJoin(lowCar),false,'同阵营相同职责不能继承其他角色的许可');
  check.equal(KS_SOC.pick.length,0);
  const same=ksGroups().find(g=>g.low);check.ok(same);
  check.equal(ksCanJoin(same),false);
  check.ok(ksApplyTo(same).ok&&ksCanJoin(same));
  CH.cls='priest';
  check.equal(ksCanJoin(same),false,'换职责后必须重新申请');
  CH=before;
  const nowCar=ksGroups().find(g=>g.low);
  check.ok(ksApplyTo(nowCar).ok&&ksCanJoin(nowCar));
  check.equal(ksCanJoin(nowCar,clock.now+KS_SLOT_MS),false,'十分钟换批作废');
  const nextCar=ksGroups().find(g=>g.low);check.ok(ksApplyTo(nextCar).ok);
  check.equal(ksCanJoin(nextCar,clock.now+7*864e5),false,'换周作废');
  const car=ksGroups().find(g=>g.low),held=W.P[car.lead];
  const plans=CH.meetStone;
  CH.meetStone={pickKS:1,ks_1:[null,null,null,{id:held.i,c:held.c,r:held.r,n:held.n},null]};
  check.ok(!ksGroups().some(g=>g.mem.some(m=>m.i===held.i)),'导入固定乙队后，已约好的伙伴不会同时在另一辆车上');
  Object.assign(held,{khHost:CH.id,khOriginal:'老旅人'});
  CH.meetStone={ks_0:[null,null,null,{c:held.c,r:held.r,n:held.khOriginal},null]};
  check.ok(ksReserved().has(held.i),'固定队中后来登记到世界的旅人也不能同时出现在另一辆车上');
  delete held.khOriginal;delete held.khHost;
  if(plans)CH.meetStone=plans;else delete CH.meetStone;
  KS_SOC.gk='';

  // 进别人的车：用队长的镇石，自己的镇石不动；掉落和秘境分照常算自己的；车上的人都是那辆车的电脑玩家
  CH.keystone={dg:'xiong',lv:7,wk:weekKey(Date.now())};
  CH.ksBest=best(15);CH.ksScore=ksScore(CH);
  delete ksSocOf(CH).fav[on[0].p.i];
  const gr=ksGroups().find(g=>g.low);
  // 使用实际的一辆新手车，仅固定副本和层数，保证回归覆盖天柜。
  Object.assign(gr,{dg:'tiangui',lv:2,aff:ksAffixes(2)});
  check.ok(ksApplyTo(gr).ok&&ksCanJoin(gr));
  check.ok(gr.miss.includes('dps'));
  const team=ksGroupTeam(gr);
  check.ok(team.includes(gr.lead)&&team.length>=gr.mem.length,'队伍里有队长和原来车上的人');
  ksJoin(gr);
  check.ok(G&&G.ks&&G.ks.own===false&&G.ks.host===W.P[gr.lead].n,'记下了是谁的车');
  check.deepEqual(CH.keystone,{dg:'xiong',lv:7,wk:weekKey(Date.now())},'进本不扣自己的镇石');
  const socs=G.party.filter(u=>u.kind==='bot').map(u=>u.soc);
  check.ok(socs.includes(gr.lead),'队长真的在队伍里');
  check.equal(new Set(socs).size,4);
  for(const i of socs)check.ok(team.includes(i),'队友都是这辆车的人');
  for(const u of G.party.filter(u=>u.kind==='bot')){
    // 名单写进本前的装等。进本后穿上解锁的橙装，装等按身上实穿的算，只会更高。
    const listed=ksPeep(W,W.P[u.soc]).il;check.equal(listed,khGuildIl(u.gear.guildBase.eq),'进别人车装等准确');
    check.equal(u.il,khGuildIl(u.gear.eq),'按实穿算装等');check.ok(u.il>=listed&&u.il<listed+2);
  }
  const carry0=CH.ksCarry|0;
  check.equal(G.socDone,1,'秘境打完的话不走普通五人本那套');
  setAuto(true);
  let guard=0;
  while(G.state!=='done'&&guard++<120000){
    tickG(G);metaEvents();drainEvents(G);
    if(PEND){const p=PEND;PEND=null;if(p.fn===showWipe){p.fn();last.fn[0]()}else p.fn()}
  }
  check.equal(G.state,'done','两层的车能打完');
  const gold0=CH.gold|0;
  check.ok(G.ks.out&&G.ks.paid,'结算面板出现前已经到账');
  ksShowResult();
  check.equal(CH.gold,gold0,'结算页不重复发谢礼');
  check.ok(last.html.includes(W.P[gr.lead].n+'的镇石，你的不变'),'结算里写清用的是谁的镇石');
  check.deepEqual(CH.keystone,{dg:'xiong',lv:7,wk:weekKey(Date.now())},'打完自己的镇石还是原样');
  check.ok(CH.ksBest.tiangui,'成绩照常记给自己');
  // 带人：车上分数明显比自己低的人算被带，次数加一，送金币或者记人情，故交录里记一笔
  const carried=socs.filter(i=>i!==undefined&&ksCarryOf(W,[i],ksScore(CH),socNow()).length);
  if(carried.length){
    check.equal(CH.ksCarry,carry0+1,'这一把算一次带人');
    check.ok(last.html.includes('带人 '+carried.length+' 位'));
    const S=ksSocOf(CH);
    const favN=carried.filter(i=>S.fav[i]===wk).length,goldN=carried.length-favN;
    if(goldN)check.ok(last.html.includes('谢礼 '+goldN*(20+4*2)),'没记人情的送了金币');
    if(favN)check.ok(last.html.includes('欠你一个人情'));
    for(const i of carried){const r=khRelPerson(CH,W.P[i]);check.ok(r&&JSON.stringify(r).includes('carry'),'故交录记了带人')}
    check.ok(SOC.q.some(q=>carried.includes(q.s)),'被带的人过一会儿在频道里道谢');
  }else check.equal(CH.ksCarry|0,carry0,'没人比自己低很多就不算带人');
  last.fn[0]();check.ok(khTownField(G)&&G.pine.nativeGame===G);

  // 称号：带人五十次
  const lowP=on.filter(x=>x.o.score<800).slice(0,2).map(x=>x.p);
  check.ok(lowP.length===2,'找得到分低的人');
  CH.ksCarry=KS_GUIDE_N-1;
  const fakeG={ks:{lv:9,dg:'ruins',own:true},party:lowP.map(p=>({kind:'bot',soc:p.i}))};
  const res=ksSocialAfter(CH,fakeG,{score0:1800,score1:1800,inTime:true});
  check.equal(CH.ksCarry,KS_GUIDE_N);check.equal(res.title,KS_GUIDE);check.equal(res.carry.length,2);
  check.equal(ksSocialAfter(CH,fakeG,{score0:1800,score1:1800,inTime:true}).title,undefined,'称号只给一次');
  // 带的是公会成员：公会活跃涨，公会频道报一声
  const gg={mem:lowP.map(p=>({i:p.i})),log:[],pts:0};CH.guild=gg;
  ksSocialAfter(CH,fakeG,{score0:1800,score1:1800,inTime:false});
  check.ok(gg.pts>0&&gg.log.some(m=>m.s===-2&&m.x.includes('打通了')),'公会里报了带人');
  delete CH.guild;
  // 超时：车上的老手可能在世界频道吐槽（不保证每次）；分不比自己低很多不算带人
  const hi=on.filter(x=>x.o.score>=1500).map(x=>x.p);
  if(hi.length){const c=CH.ksCarry;ksSocialAfter(CH,{ks:{lv:9,dg:'ruins',own:true},party:[{kind:'bot',soc:hi[0].i}]},{score0:1800,score1:1800,inTime:true});check.equal(CH.ksCarry,c)}

  // 组人：自己的镇石，熟人和欠人情的先来，名额按位置封顶
  CH.keystone={dg:'ruins',lv:7,wk:weekKey(Date.now())};
  KS_SOC.ak='';const S=ksSocOf(CH);
  const favP=on.find(x=>x.p.i!==on[0].p.i).p;S.fav[favP.i]=wk;
  let apps=ksApplicants();
  check.ok(apps.length>=4,'晚上有人申请：'+apps.length);
  const occupied=ksGroups().flatMap(g=>g.mem.map(m=>m.i));
  check.equal(new Set(occupied).size,occupied.length,'同批队员不重叠');
  for(const app of apps){
    check.ok(!occupied.includes(app.i),'车上已有的人不会同时向我申请');
    check.equal(app.il,socIl(W.P[app.i],LV_CAP),'申请卡真实装等');
  }
  const fitting=apps[0], fp=W.P[fitting.i], oldKit=fp.kit;
  fp.kit={eq:khRaidRecruitEq({...fp,raidTier:2}),log:[],seen:[],lv:LV_CAP};
  check.ok(fitting.il>=50&&fitting.il===socIl(fp,LV_CAP),'同批次新换的装备同步显示');
  if(oldKit)fp.kit=oldKit;else delete fp.kit;
  const cnt=r=>apps.filter(a=>a.r===r).length;
  check.ok(cnt('tank')<=3&&cnt('heal')<=3&&cnt('dps')<=6);
  for(const x of apps){check.ok(KS_APP_TAG[x.tag]);scan(x.line)}
  const fa=apps.find(x=>x.i===favP.i);
  if(fa){check.equal(fa.tag,'fav');const same=apps.filter(x=>x.r===fa.r);check.ok(same.slice(0,same.indexOf(fa)).every(x=>x.tag==='fav'),'欠人情的排在同位置最前面')}
  check.ok(apps.some(x=>x.tag==='new')||apps.some(x=>x.tag==='vet'),'有新人或者老手');
  // 收人：满位不顶人，明确指定要换掉谁；进本带上挑好的人。
  const need=ksNeedRoles();check.deepEqual(need.slice().sort(),['dps','dps','heal','tank']);
  const tk=apps.filter(x=>x.r==='tank');
  check.ok(tk.length>=2);
  check.ok(ksPickApp(tk[0].i));
  check.equal(ksPickApp(tk[1].i),false);
  check.deepEqual(KS_SOC.pick,[tk[0].i],'满位不能自动踢掉先到的坦克');
  check.equal(ksPickApp(tk[1].i,apps.find(a=>a.r==='dps').i),false,'不能替换别的职责');
  check.ok(ksPickApp(tk[1].i,tk[0].i));
  check.deepEqual(KS_SOC.pick,[tk[1].i],'明确指定替换目标时正确换人');
  check.ok(ksPickApp(tk[1].i));
  check.deepEqual(KS_SOC.pick,[],'普通移出清空位置，不计为踢人');
  // 踢人：这周不再出现在申请和车里，他那边口碑往下掉
  const healer=apps.find(x=>x.r==='heal');
  check.ok(healer,'本组用例保留一名治疗，确保进本验的是非空名单');
  const priorKick=W.P[healer.i].kick;
  check.equal(ksKickApp(healer.i),false,'不能踢尚未入队的申请人');
  check.equal(W.P[healer.i].kick,priorKick);
  check.equal(S.kick[healer.i],undefined);
  const kicked=apps.filter(x=>x.i!==favP.i&&x.i!==healer.i).slice(0,6).map(x=>x.i);
  for(const i of kicked){
    if(!KS_SOC.pick.includes(i))check.ok(ksPickApp(i));
    check.ok(ksKickApp(i));
    check.equal(ksKickApp(i),false,'不能重复处罚');
  }
  check.ok(kicked.every(i=>S.kick[i]===wk));
  KS_SOC.ak='';KS_SOC.gk='';apps=ksApplicants();
  check.ok(!apps.some(x=>kicked.includes(x.i)),'踢掉的人这周不再申请');
  check.ok(!ksGroups().some(gr=>kicked.includes(gr.lead)),'踢掉的人开的车这周也不出现');
  check.ok(ksPickApp(healer.i));
  const pick=KS_SOC.pick.slice();
  check.ok(pick.includes(healer.i));
  clock.now+=KS_SLOT_MS;
  ksApplicants();check.deepEqual(KS_SOC.pick,pick,'换批只换申请，已选成员不变');
  clock.now-=KS_SLOT_MS;
  ksStart(pick);
  check.ok(G&&G.ks.own&&G.ks.team.length===pick.length,'按挑的人进本');
  check.equal(CH.keystone.lv,6,'自己开车照常先降一层');
  for(const i of pick){
    const u=G.party.find(u=>u.soc===i);
    check.ok(u);
    // 进本后穿上解锁的橙装，装等按身上实穿的算。
    check.equal(khGuildIl(u.gear.guildBase.eq),socIl(W.P[i],LV_CAP),'自己选的成员带真实装等进本');
    check.equal(u.il,khGuildIl(u.gear.eq));check.ok(u.il>=socIl(W.P[i],LV_CAP));
  }
  last={fn:[]};enterCity();check.ok(khTownField(G)&&G.pine.nativeGame===G);

  // 下周：被踢的人有的来道歉（再申请时标着「练好了」），有的就算了
  clock.now+=7*864e5;KS_SOC.ak='';KS_SOC.gk='';
  const wk2=ksWeekN();
  CH.ksBest=best(15);CH.ksScore=ksScore(CH);
  SOC.q.length=0;
  // 第一人道歉并排定发言时间，其他人不再联系，不依赖战斗消耗的随机数。
  let roll=0;ksMail(CH,socNow(),()=>++roll <= 2 ? .25 : .75);
  const sorry=kicked.filter(i=>S.kick[i]===-wk2),gone=kicked.filter(i=>S.kick[i]===undefined);
  check.equal(sorry.length+gone.length,kicked.length,'上周踢的人都处理了');
  check.ok(sorry.length>=1&&gone.length>=1,'有人来道歉，也有人不再联系');
  check.ok(sorry.every(i=>SOC.q.some(q=>q.s===i&&q.chn==='w')),'道歉的人在世界频道说了');
  for(const q of SOC.q)scan(typeof q.x==='function'?q.x():q.x);
  apps=ksApplicants();
  for(const x of apps)if(sorry.includes(x.i))check.equal(x.tag,S.fav[x.i]>=wk2-3?'fav':'sorry','来道歉的人申请时标着「练好了」（欠人情的仍排最前）');
  check.ok(SOC.q.length>0);

  // 私信求带：分越高越多，一天封顶，隔两小时以上
  const mail=()=>khRel(CH,true).mail.length;
  const base=new Date(2027,0,14,8,0).getTime();
  CH.ksSoc.dm=null;let m0=mail(),sent=0;
  for(let k=0;k<7;k++){sent+=ksMail(CH,base+k*2.2*3600e3,()=>.1)}
  check.equal(sent,3,'分很高一天最多三封');
  check.equal(mail()-m0,sent);
  CH.ksSoc.dm=null;
  check.equal(ksMail(CH,base+864e5+12*3600e3,()=>.1),1);
  check.equal(ksMail(CH,base+864e5+13*3600e3,()=>.1),0,'刚发过不连着发');
  CH.ksBest={ruins:{lv:6,time:900,inTime:true},xiong:{lv:5,time:900,inTime:true},liubo:{lv:4,time:900,inTime:true}};CH.ksScore=ksScore(CH);
  check.ok(ksScore(CH)>=300&&ksScore(CH)<700);
  const day=base+3*864e5;CH.ksSoc.dm=null;sent=0;
  for(let k=0;k<6;k++)sent+=ksMail(CH,day+k*2.5*3600e3,()=>.1);
  check.ok(sent<=1,'分不高一天最多一封：'+sent);
  CH.ksBest=null;CH.ksScore=0;CH.ksSoc.dm=null;
  check.equal(ksMail(CH,day+20*3600e3,()=>.1),0,'没有秘境分没人私信');

  // 存档：新字段存得进读得出，坏数据拦下
  CH.ksBest=best(9);CH.ksScore=ksScore(CH);CH.ksCarry=12;
  check.ok(saveGame());
  const disk=JSON.parse(khReadDisk());khCheckImport(disk);
  loadGame();
  check.equal(CH.ksCarry,12);check.ok(CH.ksSoc&&typeof CH.ksSoc.kick==='object');
  check.ok(ksSocValid({fav:{3:wk},kick:{5:-wk},dm:{d:9,n:2,t:1}},W));
  check.ok(ksSocValid({},W));
  const ix=disk.chars.findIndex(c=>c.name==='秘境社交试跑');
  const bad=[
    c=>{c.ksCarry=-1},c=>{c.ksCarry=1.5},
    c=>{c.ksSoc=[]},c=>{c.ksSoc={fav:{x:1}}},c=>{c.ksSoc={kick:{99999:1}}},c=>{c.ksSoc={fav:{3:'a'}}},
    c=>{c.ksSoc={dm:{d:1,n:12,t:0}}},c=>{c.ksSoc={dm:{d:-1,n:0,t:0}}},
  ];
  for(const f of bad){const s=JSON.parse(JSON.stringify(disk));f(s.chars[ix]);check.throws(()=>khCheckImport(s),/带人|秘境/)}
  // 存档里其他角色没被动过
  check.equal(SAVE.chars.filter(c=>c.ksSoc||c.ksCarry).length,1);
  out('话术 '+lines.length+' 句 · 车 '+groups.length+' 辆 · 申请 '+apps.length+' 人 · 带人 '+carried.length+' 位 · 道歉 '+sorry.length+'/'+kicked.length);
}
// KS_MATRIX=1 可附测多阵营、职责和时段。只验证集合石组队，不把组队轮次当作实战通关。
function rosterMatrix(){
  let samples=0, groups=0;
  for(const [fac,race] of [['seal','human'],['star','zhong']])for(const cls of ['mage','warrior','priest']){
    CH=newChar(fac,race,cls,'秘境换批测试');
    CH.lv=LV_CAP;SAVE.chars=[CH];SAVE.cur=0;
    for(let d=0;d<8;d++){
      clock.now=new Date(2027,0,6+d,20,30,d*10).getTime();
      CH.keystone={dg:'ruins',lv:7,wk:weekKey(clock.now)};
      SAVE.soc=null;const W=socWorld();
      for(const h of [0,4,8,10,12,14,16,18,19,20,21,22,23]){
        clock.now=new Date(2027,0,6+d,h,30,d*10).getTime();
        const on=ksOnline(W,clock.now),cars=ksGroups(),apps=ksApplicants();
        samples++;groups+=cars.length;
        const busy=cars.flatMap(g=>g.mem.map(m=>m.i));
        check.equal(new Set(busy).size,busy.length);
        check.ok(apps.every(a=>!busy.includes(a.i)));
        if(on.length>=5&&on.some(x=>roleOfChar(CH)==='dps'||ksRoleP(x.p)!==roleOfChar(CH))){
          check.ok(cars.length&&apps.length,'人手够时，车和自组申请都要保留');
        }
        if(!cars.length)continue;
        const low=cars.find(g=>g.low);
        check.ok(low&&low.miss.includes(roleOfChar(CH))&&low.req===0);
        check.ok(ksApplyTo(low).ok&&ksCanJoin(low),'新人可以加入适合自己的车');
        for(const g of cars){
          check.deepEqual(g.mem.map(m=>m.r).concat(g.miss).sort(),KS_ROLES5.slice().sort());
          if(!g.miss.includes(roleOfChar(CH)))continue;
          const team=ksGroupTeam(g);
          check.equal(new Set(team).size,4);
          check.ok(team.includes(g.lead));
          check.deepEqual(team.map(i=>ksRoleP(W.P[i])).sort(),ksNeedRoles().sort());
          check.ok(!cars.some(other=>other!==g&&other.mem.some(m=>team.includes(m.i))));
        }
      }
    }
  }
  out('组队抽查 '+samples+' 组，共 '+groups+' 辆车');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=4111;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clock={now:new Date(2027,0,6,20,30).getTime()};      // 周三晚上八点半
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector:q=>q.startsWith('[data-k=')?el():null,querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el(),querySelector:()=>el(),querySelectorAll(){return []}};
const env={setTimeout,clearTimeout,Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},clearInterval(){},check:assert,console,Math:math,localStorage,clock,out:(...a)=>console.log(...a),performance:{now:()=>0},
  Date:class extends Date{constructor(...args){super(...(args.length?args:[clock.now]))}static now(){return clock.now}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
const run=fn=>new Script(js.replace('/* party05-end */',()=>'('+fn.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
function coverage(){
  let total=0,newbie=0,vet=0,samples=[];
  for(let j=0;j<6;j++){
    clock.now=new Date(2027,0,6,20,30,j*7).getTime();
    const fac=j%2?'seal':'star';CH=newChar(fac,j%2?'human':'zhong',['mage','warrior','priest'][j%3],'七日组队');
    CH.lv=LV_CAP;SAVE.chars=[CH];SAVE.cur=0;SAVE.soc=null;
    const W=socWorld();
    clock.now+=6*864e5;socDays(W,socDayN(clock.now));
    CH.keystone={dg:'ruins',lv:5,wk:weekKey(clock.now)};
    for(let h=0;h<24;h++){
      clock.now=new Date(2027,0,12,h,30).getTime();
      const cars=ksGroups(),apps=ksApplicants();
      check.ok(cars.length>0&&['tank','heal','dps'].every(r=>apps.some(a=>a.r===r)),'第七天 '+j+' '+h+'时 缺车或职责 '+apps.map(a=>a.r));
      for(const a of apps){const p=W.P[a.i],o=ksPeep(W,p);
        if(o.best>=8)vet++;if(o.best<=5)newbie++;
        samples.push([a.score,a.il]);
      }
      total++;
    }
  }
  const avg=a=>a.reduce((n,x)=>n+x[1],0)/a.length;
  check.ok(newbie&&vet&&avg(samples.filter(x=>x[0]>1000))>avg(samples.filter(x=>x[0]<700)),'有高手也有新人，分数高的申请人平均装等更高');
  out('六个世界第七天 '+total+' 个时段都有队伍和三职责申请人');
}
run(trial);
run(coverage);
// 平日周末的晚上七点到十一点，三种职责都能从「来申请」里凑满四个空位。坦克、治疗要三名输出。
run(function evening(){
  for(const [cls,role] of [['mage','dps'],['warrior','tank'],['priest','heal']]){
    clock.now=new Date(2027,0,6,20,30).getTime();
    CH=newChar('star','zhong',cls,'晚上开组');CH.lv=LV_CAP;SAVE.chars=[CH];SAVE.cur=0;SAVE.soc=null;
    CH.keystone={dg:'ruins',lv:8,wk:weekKey(clock.now)};
    check.equal(roleOfChar(CH),role);
    const W=socWorld();let full=0,n=0;
    for(let d=0;d<7;d++)for(const h of [19,20,21,22,23]){
      clock.now=new Date(2027,0,6+d,h,30).getTime();socDays(W,socDayN(clock.now));ksSync(CH);
      const got=ksApplicants().map(a=>a.r),need=ksNeedRoles();
      n++;if(need.every(r=>got.filter(x=>x===r).length>=need.filter(x=>x===r).length))full++;
    }
    check.equal(full,n,ROLE_N[role]+'玩家晚上能凑满 '+full+'/'+n);
  }
});
if(process.env.KS_MATRIX==='1')run(rosterMatrix);
console.log('通过 · 山海秘境社交：真实装等、角色与职责隔离、完整补位、旧许可失效、拒绝踢未入队者、频道、私信、带人、称号与存档');
