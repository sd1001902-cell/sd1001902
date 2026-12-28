'use strict';
// node tests/raid-experience-test.cjs [index.html]。只用内存角色，按真实封场、团灭、击杀事件验证结算和显示。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function test(){
  loadGame();
  const hero=newChar('seal','human','mage','试炼');
  hero.lv=40;hero.qd.q11=1;addChar(hero);
  check.equal(KH_MASTERY_CAP,12);
  const id='t_yong',name='同伴1',who={n:name,c:'warrior'};
  crewMem(name).master={[id]:8,t_fei:11};
  const reload=()=>{
    check.ok(saveGame());
    khCheckImport(JSON.parse(khReadDisk()));
    G=null;loadGame();
  };
  reload();
  check.equal(crewRaidXP(who,id),8);
  check.match(crewRaidProfile(who,id),/熟练 8\/12/);
  // 预览资料只读，不登记没有出场的新伙伴。
  const before=JSON.stringify(CH.crewMem);
  check.match(crewRaidProfile({n:'陌生人',c:'hunter'},id),/熟练 0\/12/);
  check.equal(JSON.stringify(CH.crewMem),before);

  function start(dg,boss,heroic=true){
    const order=raidBosses(dg),done=order.slice(0,order.indexOf(boss));
    G=newDungeon(charStats(CH),dg,481,{heroic,from:done.length,done});
    const team=G.party.filter(u=>u.kind==='bot');
    team.forEach((u,i)=>u.name='同伴'+(i+1));
    crewRaidBind(G);
    const b=G.bossU[0],p=G.player;
    check.equal(b.mob,boss);
    check.ok(crewRaidCard(G,team[0]).includes(crewBossName(boss)+' · 熟练 '+crewMasterLabel(crewRaidXP(who,boss))));
    G.tick++;G.t+=TICK;p.x=b.x;p.y=b.y+50;p.target=b.id;
    // 熟练度只测首领战。仅指定守门人构成前置，普通据点可跳过。
    if(G.landForces){
      const locked=['t_taotie','tq_gonggong'].includes(boss);
      check.equal(khForceBlocked(G,b),locked,boss);
      if(locked)check.ok(!raidCanPull(G,b,p));
      for(const pk of G.landForces.post)if(pk.forceEnd===boss)for(const e of pk.team)m7Gone(e);
      check.ok(!khForceBlocked(G,b));
    }else if(G.courtMarch){
      check.equal(ntCourtBlocked(G,b),boss==='nt_king',boss);
      for(const pk of G.courtMarch.post)if(pk.end===boss.slice(3))
        for(const e of G.ntLife.groups[pk.life]||[])m7Gone(e);
      check.ok(!ntCourtBlocked(G,b));
    }
    if(G.crown&&(boss==='nt_king'||boss==='nt_dragon')){
      // 王座和黑龙有入场动作，按正式开战入口等到封场再统计经验。
      ntMoveParty(G,G.map.regions[3],[b.arena.x,b.arena.y+125]);
      ntDistrictTick(G,0,true);
      check.equal(raidPullTarget(G)?.id,b.id,boss);
      G.input.pull=1;G.input.ntPullId=b.id;
      for(let i=0;i<Math.ceil(6/TICK)&&!G.seal;i++)tickG(G);
    }else{
      check.ok(raidCanPull(G,b,p),boss);
      engage(G,b,p);dungeonTick(G,TICK);
    }
    check.equal(G.seal?.b,b.id,boss);
    crewEvents(G);G.ev.length=0;
    check.equal(G.khCrew.target,boss);
    return team;
  }
  function finish(win,seconds,retreat=false){
    G.tick+=Math.round(seconds*30);G.t+=seconds;
    if(win){
      G.boss.hp=0;G.boss.alive=false;dungeonTick(G,TICK);
      check.ok(G.ev.some(e=>e.k==='clear'));
    }else{
      if(retreat)G.khRetreat='manual';
      G.state='wipe';G.ev.push({k:'wipe'});
    }
    SAVET=20;crewEvents(G);
    const state=JSON.stringify(CH.crewMem);
    crewEvents(G);
    check.equal(JSON.stringify(CH.crewMem),state,'同一拍重复处理结算');
    if(!win)return crewWipeNote(G);
  }
  start('youdu',id);
  check.match(finish(false,12-TICK),/未满 12 秒/);
  check.equal(crewRaidXP(who,id),8);
  start('youdu',id);
  check.equal(finish(false,30,true),'');
  check.equal(crewRaidXP(who,id),8);
  const team=start('youdu',id);
  check.match(finish(false,12),/9 人熟练度 \+1.*颙 1–9\/12/);
  check.equal(SAVET,.25);
  check.equal(crewRaidXP(who,id),9);
  check.ok(crewRaidCard(G,team[0]).includes('降低 '+khCrewReduction(9)+'%'));
  reload();
  check.equal(crewRaidXP(who,id),9);
  start('youdu',id,false);finish(true,20);
  check.equal(crewRaidXP(who,id),11,'相同首领跨难度保留熟练度');
  start('youdu',id);finish(true,20);
  check.equal(crewRaidXP(who,id),12);
  check.equal(crewRaidXP(who,'t_fei'),11,'另一首领的记录不能改变');
  for(const u of start('youdu',id))u.khCrewXP[id]=12;
  check.match(finish(false,20),/已满.*12\/12/);
  check.equal(G.khCrew.gain,0);
  check.equal(crewRaidXP(who,id),12);
  check.equal(crewRaidXP({n:'替补'},id),0);
  // 持久在线的队员在同一首领、同一招上纠错。故意总抽最低值，验证有记忆才免掉额外迟到。
  {
    const [a,b]=start('youdu',id);
    check.equal(khCrewReduction(8),58);
    check.equal(khCrewReduction(12),76);
    for(let n=1;n<=12;n++)check.ok(khCrewReduction(n)>khCrewReduction(n-1));
    G.rnd=()=>0;
    const task=G.yd.gaze={s:G.boss.id,end:G.t+1};
    const job=skState(a).d={on:1,t0:G.t,task};
    raidCrewDecision(G,a,job);
    check.ok(job.late>1 && job.late<3);
    ev(G,{k:'ydGazeHit',t:a.id});
    ev(G,{k:'ydGazeHit',t:a.id});
    check.equal(job.late,0);
    check.deepEqual(khCrewNotes(G,a),['gaze']);
    check.ok(!khCrewFocused(G,b,'gaze') && !khCrewFocused(G,a,'scream'));
    check.ok(!khCrewFocused(G,G.player,'gaze'));
    // 复练过的招只把失误率减半，不再必对；任何时候都留 0.5% 的最低失误率。
    const r0=raidCrewRate(G,a,'me'),r1=raidCrewRate(G,a,'me',true);
    check.ok(r1>=KH_CREW_MISS_FLOOR && Math.abs(r1-Math.max(KH_CREW_MISS_FLOOR,r0*KH_CREW_FOCUS_K))<1e-12);
    const miss={task:G.yd.gaze={s:G.boss.id,end:G.t+1}};
    raidCrewDecision(G,a,miss);
    check.ok(miss.late>.1 || miss.forgot,'抽到最低值时复练过的招也会犯错');
    G.rnd=()=>.99;
    const next={task:G.yd.gaze={s:G.boss.id,end:G.t+1}};
    raidCrewDecision(G,a,next);
    check.ok(next.late<.1 && !next.forgot);
    G.rnd=()=>0;
    finish(false,40);
    check.equal(CH.khReview.keys.length,0,'个人纠错不冒充末段团灭原因');
    raidRespawn(G);
    check.match(crewRaidCard(G,a),/重点练习.*背对首领/);
    reload();
    const [same,other]=start('youdu',id);
    check.ok(khCrewFocused(G,same,'gaze'));
    check.ok(!khCrewFocused(G,other,'gaze'));
    check.ok(!khCrewFocused(G,{...same,soc:12345},'gaze'));
    check.ok(!khCrewFocused(G,{...same,name:'替补'},'gaze'));
    const saved=JSON.stringify(CH.khReview);
    ev(G,{k:'ydScreamHit',t:same.id});
    finish(false,22,true);
    check.equal(JSON.stringify(CH.khReview),saved,'主动放弃不能改写纠错记录');
    const [back]=start('youdu',id);
    check.ok(khCrewFocused(G,back,'gaze')&&!khCrewFocused(G,back,'scream'));
    const interrupt=G.intr={eid:G.boss.id,who:'bots',skW:back.id};
    ev(G,{k:'khUnstopped',u:G.boss.id});
    check.ok(khCrewFocused(G,back,'interrupt'));
    interrupt.who='player';
    check.equal(skillIntr(G,back,interrupt,G.boss,.99),null);
    finish(true,25);
    check.equal(CH.khReview,undefined);
    const [fresh]=start('youdu',id);
    check.ok(!khCrewFocused(G,fresh,'gaze'));
    // 只学队员自身失误，并在重复团灭后让见过两次的队友协同。
    for(let i=0;i<2;i++){
      if(i)start('youdu',id);
      ev(G,{k:'ydGazeHit',t:G.player.id});
      finish(false,15);
    }
    const [veteran]=start('youdu',id);
    check.ok(khCrewFocused(G,veteran,'gaze') && !khCrewNotes(G,veteran));
    check.ok(!khCrewFocused(G,{...veteran,name:'新队员'},'gaze'));
    finish(true,15);
    const [mate]=start('tianqing','tq_gonggong');
    ev(G,{k:'m7tethHit',a:mate.id,b:G.player.id,mode:'far'});
    check.ok(khCrewFocused(G,mate,'far') && !khCrewFocused(G,mate,'near'));
    check.equal(skillReact(G,mate,{khWave:'lanes'})>=.12,true);
    khCrewLearn(G,mate,'lanes');
    check.equal(skillReact(G,mate,{khWave:'lanes'}),.12);
    finish(false,20);
    const [different]=start('youdu',id);
    check.ok(!khCrewFocused(G,different,'far'));
    finish(true,16);
  }
  // 结算范围包括王庭，三祝多目标共用同一份记录。
  for(const dg of ['youdu','tianqing','night'])for(const boss of raidBosses(dg)){
    const old=crewRaidXP(who,boss);
    start(dg,boss);finish(false,20);
    check.equal(crewRaidXP(who,boss),Math.min(12,old+1),boss);
  }
  check.equal(crewRaidXP(who,'tq_xing'),1);
  check.equal(crewRaidXP(who,'tq_chao'),1);
  reload();
  check.equal(crewRaidXP(who,id),12);
  // 同名册切换难度时，集合石要展示该难度下一个未击杀首领的经验。
  const panel={querySelectorAll:()=>[]};
  document.querySelector=k=>k==='#s-meet'?panel:{};
  uiShow=paintIcons=sfx=()=>{};
  CH.meetStone={'10_0':[{...who,r:'human',x:.7,sp:0}]};
  for(const boss of raidBosses('youdu').slice(0,6))raidMark(CH,boss,true);
  const act=(msAct,v)=>panel.onclick({target:{closest:()=>({dataset:{msAct,v}})}});
  MEET.open('youdu',null,null,true);
  act('row','0');
  check.ok(panel.innerHTML.includes('熟练 12/12 · 颙'));
  act('difficulty','normal');
  check.ok(panel.innerHTML.includes('熟练 12/12 · 蜚'));
  const W=socWorld(),p=W.P.find(x=>x.f===CH.fac);
  crewMem(p.n).master={[id]:11};
  check.ok(khTalkDirect({W,chn:'w',x:'熟练度',target:p,pool:[p],asked:id,now:socNow()}));
  check.match(SOC.q.at(-1).x,/熟练度 11\/12/);
  addChar(newChar('seal','human','mage','同行'));
  check.equal(crewRaidXP(who,id),0,'同名队友的记录按角色隔离');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js);
const script=new Script(js.replace('/* party05-end */',()=>'('+test+')();'),{filename:file});
const disk=new Map();
script.runInNewContext({check:assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return {}},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}
},{timeout:12000});
console.log('通过 · 24 首领熟练度、旧记录、12 秒边界、重试、撤退、击杀封顶、资料展示、读档和角色隔离');
