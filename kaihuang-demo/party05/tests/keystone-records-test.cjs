'use strict';
// 只用内存中的本地角色。秘境碑、追分和复盘的兼容测试。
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

  const scores=lv=>Object.fromEntries(KS_DG.map(dg=>[dg,{lv,inTime:true,time:ksLimit(dg,lv),limit:ksLimit(dg,lv)}]));
  for(const dg of KS_DG)for(const lv of [2,5,8,15,20]){
    const limit=ksLimit(dg,lv),time=ksLegacyLimit(dg,lv);
    check.equal(limit,720);
    const old={lv,inTime:true,time},base=40+20*lv;
    check.equal(ksDgScore(old,dg),base,'旧成绩不能凭空涨分');
    check.equal(ksDgScore({...old,limit:99999},dg),base,'不采纳任意限时');
    check.equal(ksDgScore({...old,limit,time:360},dg),base+5,'新成绩按12分钟计算');
    check.equal(ksDgScore({lv,inTime:false,time:time*1.5},dg),base-25,'旧超时记录按原期限扣分');
    check.equal(ksDgScore({lv,inTime:false,time:limit*1.5,limit},dg),base-25,'新超时记录按12分钟扣分');
  }
  check.deepEqual([432,432.1,576,576.1,720,720.1].map(time=>ksUp(time,720)),[3,2,2,1,1,-1]);
  const set=lv=>{ch.ksBest=scores(lv);return ksScore(ch)};
  const w=socWorld(),t=socNow();
  check.equal(set(5),700);
  check.equal(ksWear(ch,'glint',saveGame),false);
  check.ok(ksWear(ch,'trail',saveGame));check.equal(ksHonorTitle(ch),'踏破五关');
  check.equal(set(8),1000);
  const before=JSON.stringify(ch.eq),stats=charStats(ch);
  check.ok(ksWear(ch,'cape',saveGame));
  check.ok(heroLook(ch).ksCape);check.ok(!khMountOwned(ch,'starstag'));
  check.equal(set(10),1200);check.ok(khMountOwned(ch,'starstag'));
  check.ok(khWishToggle(ch,'starstag'));check.ok(khWished(ch,'starstag'));check.ok(!ch.khWish?.includes('starstag'));
  const stored=JSON.stringify(ch);
  check.equal(ksWear(ch,'stag',()=>false),false);check.equal(JSON.stringify(ch),stored);
  check.ok(ksWear(ch,'stag',saveGame));check.equal(khRideOf(ch),'starstag');
  check.equal(set(12),1400);
  check.ok(ksWear(ch,'glint',saveGame));
  const view=heroLook(ch);
  check.ok(view.ksGlint&&view.ksCape);
  check.equal(set(15),1700);check.ok(ksWear(ch,'peak',saveGame));check.equal(ksHonorTitle(ch),'山海问鼎');
  // 1900、2200 两档称号：五本 17、20 层限时。旧版只认得 trail、peak，所以存成 peak 另记 ksHonor。
  check.equal(ksWear(ch,'sea',saveGame),false);
  check.equal(set(17),1900);check.ok(ksWear(ch,'sea',saveGame));
  check.equal(ksHonorTitle(ch),'横绝四海');check.equal(ch.ksDress.title,'peak');check.ok(ksShows(ch,'sea')&&!ksShows(ch,'peak'));
  check.equal(set(20),2200);
  const worn=JSON.stringify([ch.ksDress,ch.ksHonor]);
  check.equal(ksWear(ch,'lord',()=>false),false);check.equal(JSON.stringify([ch.ksDress,ch.ksHonor]),worn);
  check.ok(ksWear(ch,'lord',saveGame));check.equal(ksHonorTitle(ch),'山海共主');
  khCheckImport(JSON.parse(khReadDisk()));
  check.ok(ksWear(ch,'lord',saveGame));check.equal(ksHonorTitle(ch),'');check.ok(!ch.ksHonor);
  check.ok(ksWear(ch,'lord',saveGame));check.ok(ksWear(ch,'peak',saveGame));check.equal(ksHonorTitle(ch),'山海问鼎');check.ok(!ch.ksHonor);
  set(15);
  check.equal(JSON.stringify(ch.eq),before);
  const after=charStats(ch);
  for(const stat of ['pow','hp','crit','armor','il'])check.equal(stats[stat],after[stat]);
  check.ok(!ch.mounts?.starstag&&ch.khSaddle!=='starstag','旧版本不读取新坐骑编号');
  ksSpot();check.match(ELS.get('sp-ks').innerHTML,/秘境碑试跑/);
  const meetEl=document.createElement('div'),q0=document.querySelector;meetEl.replaceChildren=()=>{};
  document.querySelector=s=>s==='#s-meet'?meetEl:q0(s);
  const press=(act,v='')=>meetEl.onclick({target:{closest:()=>({dataset:{msAct:act,v},disabled:false})}});
  ksPanel();press('ksmedals');
  for(const [,k,,name] of KS_MEDALS)check.ok(meetEl.innerHTML.includes(name),k+' 奖励出现');
  check.match(meetEl.innerHTML,/碑上留名/);
  press('kswear','trail');check.equal(ksHonorTitle(ch),'踏破五关');press('kscancel');
  check.ok(!meetEl.innerHTML.includes('ks-honor-row'));
  // 从低分出发，最近更高分且同阵营。刷新数次只记一次，追上同分不算超越。
  delete ch.ksRival;const base=set(5);
  check.ok(ksRivalSync(ch,w,t));
  const r=ch.ksRival,first=r.id,goal=r.score;
  check.ok(first>=0&&goal>base&&w.P[first].f===ch.fac);
  check.ok(!w.P.some(p=>p&&p.f===ch.fac&&p.n!==ch.name&&ksPeep(w,p,t)?.score>base&&ksPeep(w,p,t).score<goal));
  check.equal(ksRivalSync(ch,w,t),false);
  check.equal(ksRivalSync(ch,w,t,{score0:base,score1:goal,dg:'ruins'}),false);
  const run={score0:goal,score1:goal+1,dg:'ruins'};
  check.ok(ksRivalSync(ch,w,t,run));check.equal(run.rival,w.P[first].n);
  check.equal(r.last,first);check.equal(r.lines,1);
  check.equal(ksRivalSync(ch,w,t,run),false);
  check.ok(ksRivalSync(ch,w,t,{score0:goal+1,score1:2200,dg:'ruins'}));
  check.equal(r.lines,2);check.equal(r.id,-1);
  check.match(ksRecordLine(ch),/挑战自己/);
  set(15);
  check.ok(ksRivalSync(ch,w,t+7*864e5));check.ok(ch.ksRival.lines<=2);
  check.ok(saveGame());const saved=JSON.parse(khReadDisk());khCheckImport(saved);
  const cp=saved.chars[saved.cur];check.equal(cp.ksBest.ruins.limit,720);
  delete cp.ksBest.ruins.limit;khCheckImport(saved);
  cp.ksRival.lines=3;check.throws(()=>khCheckImport(saved),/秘境对手/);
  cp.ksRival.lines=1;cp.ksHonor='x';check.throws(()=>khCheckImport(saved),/秘境称号/);delete cp.ksHonor;
  cp.ksDress.cape=1;check.throws(()=>khCheckImport(saved),/秘境外观/);
  loadGame();check.ok(khWished(CH,'starstag'));check.equal(khRideOf(CH),'starstag');check.ok(heroLook(CH).ksCape);
  // 统计血量、承伤和成功打断。九婴全团惩罚及被点名者本身不算个人走位错误。
  const g=newDungeon(charStats(CH),'ruins',6702,{ks:{lv:8,aff:['xiangliu','jiuying']}});
  const k=g.ks,u=g.tank;
  k.go=true;g.pull=true;
  u.hp=u.hpMax-25;healU(g,u,u,100,true);check.equal(ksDebrief(g).over,75);
  check.ok(heroLook(g.player).ksCape&&heroLook(g.player).ksGlint);
  const mob=g.units.find(e=>e.team===1);
  ksReviewHurt(g,u,200,{ksAff:1},mob);check.equal(ksReview(g).avoidable,0);
  ksReviewHurt(g,u,100,{av:1},mob);ksReviewHurt(g,u,80,{ksAff:1},null);
  check.equal(ksReview(g).avoidable,180);check.equal(ksReview(g).tank,180);
  mob.bc={intr:true,n:'祷言'};tryIntr(g,g.player,mob);
  k.reviewCasts={kick:1,miss:2};k.deaths=2;
  mob.combat=true;mob.bc=null;ksTick(g,54);
  g.tw.where=1;ksTick(g,90);
  check.deepEqual(ksDebrief(g).stages,[{name:rooms[1].name,s:90},{name:rooms[0].name,s:54}]);
  check.equal(ksDebrief(g).kick,2);check.equal(ksDebrief(g).miss,2);
  const report=ksReportView(g,true);
  for(const line of ['本趟复盘','走位损血最多','2 / 4','漏断 2','75%','九婴啼','1:30','+10 秒'])check.ok(report.includes(line),line);
  k.has={bifang:1};k.fire={u:u.id};ksReviewHurt(g,u,220,{ksAff:1},null);check.equal(ksReview(g).avoidable,180);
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
console.log('通过 · 秘境碑七档奖励、追分、私有装扮、存档、打断和团灭复盘');
