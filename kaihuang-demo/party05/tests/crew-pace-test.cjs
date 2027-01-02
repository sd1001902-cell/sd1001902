'use strict';
// node tests/crew-pace-test.cjs index.html。队友橙装的快慢：手气按人固定、不会一起满、每周有限、旧档不掉、居民和队友一份履历。
const sandbox=require('./world-sandbox.cjs');
function suite(){
  let now=Date.UTC(2026,11,7,13);Date.now=()=>now;Math.random=MRND=mkRng(50136);
  boot();SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('seal','human','mage','北辰星');ch.lv=LV_CAP;ch.qd.q11=1;assert(addChar(ch));
  const W=socWorld(),week=7*864e5,t0=now;
  // 一、手气：同一个人每次一样，入会改名也不变，不看编号和装备。
  const one=W.P[3],luck=p=>JSON.stringify(khCrewLuck(p));
  assert.equal(luck(one),luck(one));assert.equal(luck(one),luck({n:one.n,c:one.c,r:one.r}));
  assert.equal(luck({...one,n:one.n+'·2',khOriginal:one.n}),luck(one));
  const all=W.P.map(khCrewLuck),at=(a,k)=>a.slice().sort((x,y)=>x-y)[Math.floor(k*a.length)];
  assert(all.every(x=>x.first>=1&&x.first<=320&&x.shard>=.05&&x.shard<=.45));
  assert(at(all.map(x=>x.first),.25)<110&&at(all.map(x=>x.first),.75)>210,'有快有慢');
  // 二、照养号量到的节奏走：每周秘境四趟左右，团本越打越多。全世界的人各走一遍。
  const ids=KH_CREW_RAIDS.flatMap(d=>socBosses(d)),plan=[[3,20,0],[4,24,14],[4,24,20],[4,24,24],[4,24,24]];
  const kits=W.P.map(p=>({p,kit:{eq:khGuildStarter(p,40),log:[]}})),rows=[];
  for(let w=0;w<16;w++){
    const [runs,normal,heroic]=plan[Math.min(w,4)];
    for(const x of kits){
      const go=o=>{x.kit=khCrewAdvance(x.p,x.kit,{...o,t:t0+w*week,role:'dps',ti:0})};
      const was=khCrewProgress(x.kit);
      for(let i=0;i<runs;i++)go({layer:Math.min(16,4+w*2),timed:true,improved:true});
      for(let i=0;i<normal;i++)go({boss:ids[i]});for(let i=0;i<heroic;i++)go({boss:ids[i],heroic:true});
      const r=khCrewProgress(x.kit),up=r.core-was.core+Math.max(0,r.common-Math.max(1,was.common));
      assert(r.core>=was.core&&r.common>=was.common&&up<=1,'一周最多进一阶')
    }
    const R=kits.map(x=>khCrewProgress(x.kit)),pct=f=>Math.round(100*R.filter(f).length/R.length);
    rows.push([pct(r=>r.core),pct(r=>r.core===3),pct(r=>r.core===3&&r.common===3)])
  }
  console.log('核心橙 / 三阶 / 双橙三阶，按周末',rows.map((r,i)=>i+1+'周 '+r.join('/')).join('　'));
  const near=(n,a,b,why)=>assert(n>=a&&n<=b,why+' '+n);
  near(rows[1][0],20,40,'第二周末有核心橙');assert.equal(rows[1][1],0,'第二周末没有三阶');assert.equal(rows[2][1],0);
  near(rows[3][0],50,75,'第四周末有核心橙');near(rows[3][1],2,20,'第四周末三阶');
  near(rows[7][2],3,40,'第八周末双橙三阶');near(rows[11][2],40,95,'第十二周末仍有人没满');
  for(const x of kits.slice(0,40)){
    const last=x.kit.path;assert.equal(last.n,3*last.runs+[20,38,44].reduce((a,n)=>a+n,0)+48*13);
    assert.deepEqual(khCrewProgress({...x.kit,eq:khGuildStarter(x.p,40)}),khCrewProgress(x.kit))
  }
  // 三、手气最好、一口气打很多，也要按周升。时钟往回拨不升。
  const keep=khCrewLuck;khCrewLuck=()=>({first:1,shard:9});
  let k={eq:khGuildStarter(one,40),log:[]};
  const play=(w,n=1)=>{for(let i=0;i<n;i++)k=khCrewAdvance(one,k,{layer:15,timed:true,improved:true,t:t0+w*week});return khCrewProgress(k).core+'-'+khCrewProgress(k).common};
  for(const id of ids)for(const heroic of [false,true])k=khCrewAdvance(one,k,{boss:id,heroic,t:t0,role:'dps',ti:0});
  assert.equal(play(0,60),'1-1');assert.equal(play(-3),'1-1');assert.equal(play(1,9),'2-1');assert.equal(play(2,9),'2-1');
  assert.equal(play(3,9),'3-1');assert.equal(play(4,9),'3-2');assert.equal(play(5),'3-2');assert.equal(play(6),'3-3');
  khCrewLuck=keep;
  // 四、旧档：到手的不收回，没到手的按新节奏。只记了五趟、没记阶位的照给一件。
  const slow=W.P.find(p=>khCrewLuck(p).first>250),old={eq:khGuildStarter(slow,40),log:[],path:{runs:9,best:12,normal:0xffffff,heroic:0xff,core:3,common:2}};
  const next=khCrewAdvance(slow,old,{layer:12,timed:true,improved:true,t:now});
  assert.equal(next.path.core+'-'+next.path.common,'3-2');assert.equal(next.path.n,3*10+24+8);
  const first=khCrewAdvance(slow,{...old,path:{runs:5}},{layer:2,timed:true,improved:true,t:now});
  assert.equal(khCrewProgress({path:{runs:5}}).core,1);assert.equal(first.path.core,1);
  const fresh=khCrewAdvance(slow,{...old,path:{}},{layer:2,timed:true,improved:true,t:now});
  assert.equal(khCrewProgress({...fresh,path:{...fresh.path,runs:40}}).core,0,'新记录不再看趟数');
  // 五、居民自己打的和跟玩家打的合成一份，取多的。旅人、没有集市记录的人照旧。
  const market=khEco.get('market'),real=khEco.get,own={};
  khEco.get=k=>k==='market'?{...market,career:p=>p===slow?own.path:null,worldGear:()=>null}:real(k);
  slow.kit={eq:khGuildStarter(slow,40),lv:40,log:[],path:{n:40,runs:6,best:9,normal:0xff,heroic:0,wk:weekKey(now),kills:3,gifts:0,dry:2}};
  const L=slow.L;slow.L=40;
  const view=()=>khBotProfile(CH,slow.i,slow.n,slow.c,slow.r,40)?.kit.path;
  CH.fac=slow.f;
  assert.deepEqual(view(),slow.kit.path);
  own.path={n:70,runs:20,best:7,normal:0xff00,core:1,common:0,wk:1,kills:0,gifts:0,dry:3};
  const both=view();
  assert.deepEqual([both.n,both.runs,both.best,both.normal,both.core,both.dry,both.kills],[70,20,9,0xffff,1,2,3]);
  assert.equal(slow.kit.path.n,40,'只看名单不改档');
  slow.kit={...slow.kit,path:both};assert.equal(view(),both,'合过以后不重复加');
  // 两边都是旧记录：先各自折出首领数再比，已有的阶位不丢。
  slow.kit={...slow.kit,path:{runs:30,normal:0xffff,heroic:0xf,core:3}};own.path={runs:8,normal:0xff,core:1};
  const was=view();assert.deepEqual([was.n??110,was.core,was.runs],[110,3,30]);
  own.path={runs:50,normal:0xffffff,core:1};assert.deepEqual([view().n,view().core,view().normal],[174,3,0xffffff]);
  slow.kit={...slow.kit,path:{runs:7}};own.path={n:200,runs:3};assert.deepEqual([view().core,view().n],[1,200]);
  slow.L=L;khEco.get=real;
  console.log('通过 · 手气固定、十六周分布、按周升阶、旧档保留、居民和队友一份履历')
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});
