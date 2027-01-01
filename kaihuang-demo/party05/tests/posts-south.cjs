'use strict';
// node tests/posts-south.cjs [index.html] [map|old|revive|quiet|walk|well|deep|seal|star|all] [职业，walk 时是点数]
// 第一章据点任务，不开画面跑完全程：建角色 → 接 → 打 → 采 → 交 → 换据点 → 到遗迹门前。再测旧档进图对号入座。
// 真战斗时钟、真寻路、真掉落。窗口一律点大按钮，相当于玩家只点任务栏。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
const what=process.argv[3]||'all',cls=process.argv[4]||'warrior';
/* 坐标核对：人、怪窝、采集点、精英都要走得到、看得见、不挤在一起。 */
function map(){
  const seen=new Set(),rows=[];
  boot();SND_ON=false;popup=()=>{};
  const cache={},nodes=z=>cache[z]??=(()=>{
    const c=newChar(z==='peach'?'star':'seal',z==='peach'?FAC.star.races[0]:FAC.seal.races[0],'warrior','采');c.lv=10;assert(addChar(c));CH=c;South.enter(z);
    const d=G.pine,out=khEco.nodes(G).filter(n=>n.skill!=='skin').map(n=>({x:n.x/d.K,y:n.y/d.KY}));South.leave();G=null;return out})();
  for(const fac of ['seal','star']){
    const ch=newChar(fac,FAC[fac].races[0],'warrior','甲');
    for(const P of KhPosts.chain('south',ch)){
      if(seen.has(P.id))continue;seen.add(P.id);
      const z=P.zone,T=SouthLayouts.get(z,DT.maps[z].points),at=a=>Array.isArray(a)?{x:a[0],y:a[1]}:at(SouthPlaces[z][a]);
      const npc=at(P.npc.at);
      const ok=(p,why,pad)=>{
        assert(DT.free(z,p.x,p.y),why+' 站不住 '+p.x+','+p.y);
        assert(!T.wet(p.x,p.y,4),why+' 在水里 '+p.x+','+p.y);
        assert(!T.objects.some(o=>Math.abs(o.x-p.x)<o.w*.5+pad&&p.y<o.y+6&&p.y>o.y-o.h-2),why+' 被景物挡住 '+p.x+','+p.y);
        assert(DT.path(z,npc,p).length,why+' 走不到 '+p.x+','+p.y)
      };
      ok(npc,P.name+' '+P.npc.name,0);ok({x:npc.x,y:npc.y+15},P.name+' 说话的位置',0);
      for(const j of P.waves.flatMap(w=>w.jobs)){
        if(j.k==='kill'){
          assert(j.packs.length>=6&&j.packs.length<=9,j.id+' 怪窝要 6–9 只');
          assert(j.lv<=P.lv[1]+2,j.id+' 等级太高');
          for(const q of j.packs)ok(at(q),j.id,4);
          const gap=Math.min(...j.packs.flatMap((a,i)=>j.packs.slice(i+1).map(b=>Math.hypot(a[0]-b[0],a[1]-b[1]))));
          const near=Math.min(...j.packs.map(q=>dDist(at(q),npc)));
          const calm=Math.min(...nodes(z).flatMap(n=>j.packs.map(q=>dDist(at(q),n))));
          assert(calm>=36,j.id+' 怪窝压着钓鱼采矿的地方 '+calm);
          assert(gap>=25&&near>=95,j.id+' 太挤或离人太近 '+gap+' '+near);
          rows.push([P.name,j.t,j.packs.length+' 只','间距 '+Math.round(gap),'离人 '+Math.round(near)])
        }
        if(j.k==='pick'){assert(j.spots.length>j.n,j.id+' 采集点不够');for(const q of j.spots)ok(at(q),j.id,2)}
        if(j.zone==='hollow'){      // 井下的点：站得住、从井梯走得到
          const H=DT.maps.hollow.points,q=SouthPlaces.hollow[j.at]?{x:SouthPlaces.hollow[j.at][0],y:SouthPlaces.hollow[j.at][1]}:H[j.at];
          assert(j.trip==='well'&&DT.free('hollow',q.x,q.y)&&DT.path('hollow',H.well,q).length,j.id+' 井下走不到');continue
        }
        if(j.k==='boss'||j.k==='look')ok(at(j.at),j.id,4)
      }
    }
  }
  return rows
}
/* 全程。mode 2 全自动，走到怪跟前自己打。 */
async function chapter({fac,cls,seed}){
  let frame=0;const clock=()=>Math.round(frame*TICK);
  Date.now=()=>1798500000000+Math.round(frame*TICK*1000);Math.random=MRND=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],cls,'初行');
  assert(addChar(ch));
  South.enter(fac==='seal'?'pine':'peach');khSetMode(2);
  const H=()=>KhPosts.here(),log=[],feet=[],talks=[];
  popup=(title,body,btns)=>{
    const text=String(body).replace(/<[^>]+>/g,' ');
    assert(btns.some(b=>b.big),'没有大按钮 '+title);
    assert(!/undefined|NaN/.test(text),'窗口里有坏字 '+text);
    talks.push(title+'｜'+btns.map(b=>b.t).join('/'));
    (btns.find(b=>b.big)||btns[0]).fn()
  };
  const first=G.pine,npc=first.quest.sites()[0];
  assert(dDist(first.p,npc)<110,'出生点离 '+npc.n+' 太远 '+dDist(first.p,npc));
  assert.equal(KhPosts.view('south',ch).phase,'offer');
  assert.equal(first.quest.info().hint,'拖动左侧摇杆，靠近'+npc.n);
  const improve=()=>{
    for(const j of botTrees(ch.cls,ch.cls==='warrior'?1:0))for(const t of TREE[ch.cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    if(ch.lv>=6&&!khSpec(ch))khMainSet(ch,ch.cls==='warrior'?1:0);
    equipBest(ch);if(ch.bag.length>10)sellJunk(ch);
    eachSkillBar(ch,lvLearn);G.pine.fight.stats()
  };
  let key='',since=0,stand=0,downs=0,done=false,at='',from={};
  for(;frame<3*3600/TICK&&!done;frame++){
    const d=G.pine,v=KhPosts.view('south',ch);
    if(v.post&&v.post.id!==at){
      if(at)log.push({据点:from.n,秒:clock()-from.s,进:from.lv,出:ch.lv+'+'+Math.round(ch.xp/xpNeed(ch.lv)*100)+'%',打怪:ch.kills-from.k,倒下:downs-from.d});
      at=v.post.id;from={n:v.post.name,s:clock(),lv:ch.lv+'+'+Math.round(ch.xp/xpNeed(ch.lv)*100)+'%',k:ch.kills,d:downs}
    }
    if(frame%15===0){
      const now=[at,v.phase,v.jobs.map(j=>j.have).join(',')].join('/');
      if(now!==key){key=now;since=clock()}
      const busy=d.fight.battle?.()??d.fight.info().battle;
      if(!busy&&frame%90===0&&G.player.alive)improve();
      stand=d.trip||busy||d.p.moving||!G.player.alive?0:stand+15*TICK;
      if(G.player.alive&&!d.trip&&!busy){
        if(v.phase==='offer'||v.phase==='turnin'||v.at?.k==='dungeon'||stand>6){H().go();stand=0}
      }
      if(v.phase==='work'&&v.at.k==='dungeon'&&dDist(d.p,DT.maps.waste.points.ruins)<23){assert(ch.lv>=8,'到门前还不到 8 级：'+ch.lv);assert(d.controls().some(a=>a.id==='ruins'),'门口没有进入遗迹');done=true}
      if(clock()-since>150)throw Error('卡住 '+JSON.stringify([key,d.zone,Math.round(d.p.x),Math.round(d.p.y),d.quest.target()?.at,ch.lv,G.player.hp,d.trip?.zone,busy,G.auto,SCREEN,d.quest.lines()]));
      if(!G.auto)khSetMode(2);
      const n=HUD.track;if(!n.length||n.some(r=>/undefined|NaN/.test(r.txt)))throw Error('任务栏坏了 '+JSON.stringify(n))
    }
    const g=G;NOW+=TICK;tickG(g);
    for(const e of g.ev)if(e.k==='die'&&e.u===g.player.id){downs++;feet.push(at+' '+ch.lv+' 级被'+(g.pine?.fight.killer()?.name||'')+'打倒')}
    metaEvents();drainEvents(g);g.ev.length=0;
    if(!(g.tick%6))slowTick();
    if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
    if(frame%120===0){for(let j=0;j<6;j++)await Promise.resolve();assert(!KH_FAULT.open)}
  }
  assert(done,'没走到遗迹门前');
  const secs=clock(),lvl=ch.lv+'+'+Math.round(ch.xp/xpNeed(ch.lv)*100)+'%',kills=ch.kills;
  // 打通两趟后回去交，第一章走完，任务栏指向北桥。
  KhPosts.clear('ruins');KhPosts.clear('ruins');
  assert.equal(KhPosts.view('south',ch).phase,'turnin');
  const gold=ch.gold;H().go();
  const over=()=>{const v=KhPosts.view('south',ch);return v.phase==='end'||v.again};
  for(let i=0;i<60/TICK&&!over();i++){const g=G;NOW+=TICK;tickG(g);metaEvents();g.ev.length=0;if(g.pine?.pendingExit)PineField.finishRoute(g.pine)}
  assert(over(),'副本打完回去交不掉');assert(ch.gold>=gold+300);
  // 等级还差一点就指去再打一趟，升到 10 级才算走完。
  if(ch.lv<10){const v=KhPosts.view('south',ch);assert(v.again&&v.at.dg==='ruins');ch.lv=10;ch.xp=0;G.pine.quest.refresh()}
  assert.equal(KhPosts.view('south',ch).phase,'end');
  G.pine.fresh=0;G.pine.ui.tracker();assert.equal(HUD.track[0].txt,'过北桥，去青岚泽');
  H().go();assert.equal(G.pine.trip?.at,'toMarsh');G.pine.stop();
  assert(KhPosts.check(ch.posts));
  assert.equal(khCheckImport(JSON.parse(khSerialize(SAVE)))&&1,1);
  return {rows:log,秒:secs,等级:lvl,杀怪:kills,倒下:feet,窗口:talks.length}
}
/* 旧档：按等级对到据点，等级金币装备不动，没领的旧奖励补一次，再进不重发。 */
function old(){
  boot();SND_ON=false;
  const out=[];
  popup=()=>{};
  for(const [i,lv,zone,want,due,story] of [
    [3,2,'pine','pine',{},{}],
    [9,5,'waste','river',{q5:1},{kills:{wolf:5,juru:3,boar:1}}],
    [15,8,'waste','arch',{q10:1,q11:1},{steps:{millHunt:1},kills:{wolf:9,robber:9}}],
    [21,10,'waste','',{q12:1},{firstBoss:1}],
    [12,6,'waste','river',{},{track:'tools',steps:{tools:2}}]
  ]){
    const ch=newChar('seal','human','warrior','旧'+i);
    Object.assign(ch,{lv,xp:Math.round(xpNeed(lv)*.3),gold:500,pot:3});ch.khPastDue={...due};
    const y=zone==='pine'?[600,560]:[1000,1300],p=DT.snap(zone,...y);
    ch.southV1={story:{i,part:0,book8:{main:9,side:0,wild:0,events:0,fieldKills:0},visits:{pine:1},tips:{},...story},mode:1,seconds:900,visits:{},pins:{},notes:[],zone,x:p.x,y:p.y,hp:50,mapVersion:7};
    if(i>=12)ch.southV1.hollow={seen:1,basket:1,hunts:1};
    const eq=JSON.stringify(ch.eq);
    assert(addChar(ch));CH=ch;South.enter();
    const d=G.pine;
    assert.equal(d.zone,zone);assert(dDist(d.p,p)<1,'站的位置变了');
    assert.equal(JSON.stringify(ch.eq),eq,'装备被动了');
    assert(ch.lv>=lv&&ch.gold>=500);
    for(const id of Object.keys(due))assert.equal(ch.qd[id],1,id+' 没补发');
    assert(!ch.khPastDue);
    const v=KhPosts.view('south',ch);
    assert.equal(v.post?.id||'',ch.lv===lv?want:v.post?.id||'','对错据点 '+i);
    const gold=ch.gold,xp=ch.xp,bag=ch.bag.length+(ch.khStash?.length||0),note=ch.khReturnNote;
    if(Object.keys(due).length)assert(gold>500&&note,'没有补发 '+i);else if(i!==9)assert.equal(gold,500);
    if(due.q12)assert(bag>=1&&gold>=800,'首胜礼没补');
    if(i>=12)assert.equal(ch.southV1.hollow.basket,1);
    South.leave();G=null;South.enter();
    assert.deepEqual([ch.gold,ch.xp,ch.bag.length+(ch.khStash?.length||0)],[gold,xp,bag],'重进又发了一遍');
    assert(KhPosts.check(ch.posts));khCheckImport(JSON.parse(khSerialize(SAVE)));
    out.push('旧进度 '+i+' '+lv+' 级 → '+(v.post?.name||v.end.t)+(note?'　'+note:'')+(ch.lv>lv?'　升到 '+ch.lv:''));
    South.leave();G=null
  }
  return out
}
/* 井下：7 级才看得到入口，两件小事做完当场给奖，只给一次，上来还在原地。 */
function well(){
  boot();SND_ON=false;popup=()=>{};
  const ch=newChar('seal','human','warrior','下井');ch.lv=6;assert(addChar(ch));South.enter('waste',Hollow.rim());
  const seen=()=>G.pine.controls().map(a=>a.id);
  assert(!seen().includes('descend'),'6 级不该能下');
  ch.lv=7;assert(seen().includes('descend'),'7 级没有下井按键 '+seen());
  G.pine.headless=true;G.pine.controls().find(a=>a.id==='descend').act();
  return Promise.resolve().then(()=>{}).then(()=>{
    const d=G?.pine||South.field();
    assert.equal(d.zone,'hollow');
    const h=d.state.hollow,xp=()=>ch.lv*1e6+ch.xp;
    assert.equal(d.quest.lines()[0].txt,'倒悬星河');assert.equal(d.quest.goals().length,2);
    let was=xp();d.quest.tick(.1);assert.equal(xp(),was);
    Object.assign(h,{basket:1,boat:1,gift:1});d.quest.tick(.1);assert(xp()>was,'做完没给经验');
    was=xp();d.quest.tick(.1);assert.equal(xp(),was,'给了两次');
    Object.assign(h,{hunts:3,mirror:1,boss:1,chart:1});d.quest.tick(.1);assert(xp()>was);
    assert.equal(d.quest.info().id,'well');
    d.change('waste',Hollow.rim());assert(dDist(d.p,Hollow.rim())<1);
    assert.equal(KhPosts.view('south',ch).post.id,'river');
    return '井下两件小事通过'
  })
}
/* 倒下复活：全自动一秒后自己接着去当前目标，手动和基础自动原地不动。每一轮的每件事都试，做完该交的也试。 */
function revive(){
  boot();SND_ON=false;FDT=TICK;popup=()=>{};
  const step=sec=>{for(let i=0;i<sec/TICK;i++){const g=G;NOW+=TICK;tickG(g);metaEvents();g.ev.length=0;if(!(g.tick%6))slowTick();if(g.pine?.pendingExit)PineField.finishRoute(g.pine)}};
  let n=0;
  for(const fac of ['seal','star'])KhPosts.chain('south',newChar(fac,FAC[fac].races[0],'warrior','甲')).forEach((P,i)=>P.waves.forEach((w,k)=>[...w.jobs,null].forEach(j=>{
    if(j?.k==='dungeon'||w.jobs.some(q=>q.trip)||fac==='star'&&P.zone==='waste')return;
    for(const mode of j===w.jobs[0]?[2,1,0]:[2]){
      Math.random=MRND=mkRng(31+n);SAVE.chars.length=0;
      const ch=newChar(fac,FAC[fac].races[0],'warrior','复活');ch.lv=[2,4,6,8,9][i];equipBest(ch);eachSkillBar(ch,lvLearn);assert(addChar(ch));CH=ch;KhPosts.state('south',ch);
      ch.posts.south={i,w:k,on:1,route:1,n:Object.fromEntries(w.jobs.filter(q=>q!==j).map(q=>[q.id,q.n||1]))};
      South.enter(P.zone);khSetMode(mode);
      const d=G.pine,p=G.player;p.hp=0;kill(G,p,null);
      for(let q=0;!p.alive&&q<20;q++)step(.5);
      assert(p.alive,'没复活');
      const at={x:d.p.x,y:d.p.y},far=dDist(at,d.quest.target().at),tag=P.id+' '+(j?.id||'去交');
      step(1.6);
      if(mode!==2){assert(!d.trip&&dDist(d.p,at)<2,tag+' 不是全自动却自己走了');step(4);assert(dDist(d.p,at)<2,tag+' 自己走了')}
      else if(far>60){assert(d.trip,tag+' 复活后没动身');step(3);assert(dDist(d.p,at)>60,tag+' 走不起来 '+dDist(d.p,at))}
      n++;South.leave();G=null
    }
  })));
  return '复活后接着走 '+n+' 种情形通过'
}
/* 路边小事不抢眼：手上有怪要打、在赶路、在打架时不出按键；没怪要打、或自己点名去玩时才出，且排在说话后面。换全自动的提示只出一次。 */
function quiet(){
  boot();SND_ON=false;FDT=TICK;Math.random=MRND=mkRng(3);popup=()=>{};
  const ch=newChar('seal','human','warrior','清静');assert(addChar(ch));CH=ch;KhPosts.state('south',ch);South.enter('pine');khSetMode(1);
  const d=G.pine,ids=()=>d.controls().map(a=>a.id),put=(x,y)=>{G.player.x=G.player.px=x*d.K;G.player.y=G.player.py=y*d.KY;PineField.sync(G);d.stop();d.quest.refresh()};
  const bank=[920,508],set=(on,n={})=>{ch.posts.south={i:0,w:0,on,n};d.quest.refresh()};
  const step=sec=>{for(let i=0;i<sec/TICK;i++){NOW+=TICK;tickG(G);G.ev.length=0}};
  put(...bank);set(0);assert(ids().includes('fish'),'没接任务时应能钓鱼 '+ids());
  set(1);assert(!ids().includes('fish'),'手上有怪要打还弹路边按键');
  set(1,{pine1:8});assert(ids().includes('fish'),'只剩采药时离得远可以钓鱼');
  d.walk('pine',{x:455,y:723});assert(!ids().includes('fish'),'赶路时弹路边按键');d.stop();
  set(1);d.quest.stroll({x:920,y:508});assert(ids().includes('fish'),'自己点名去玩应该有按键');
  d.quest.go();d.stop();put(...bank);assert(!ids().includes('fish'),'去做任务后又弹出来');
  const n=d.quest.sites()[0];put(n.x,n.y+15);set(0);assert.deepEqual(ids(),['talk']);
  put(300,480);set(1);ch.southV1.story.tips={walk:1,cast:1};
  let seen=0,was=false;for(let i=0;i<80;i++){step(.25);const h=d.quest.info().hint==='嫌手动累，点左上角换成全自动';if(h&&!was)seen++;was=h;assert(!ids().includes('apple'),'弹了接住苹果')}
  assert.equal(seen,1,'换全自动的提示应只出一次，出了 '+seen);
  return '路边小事不抢眼、换全自动提示一次通过'
}
/* 下井的主线。全自动一次都不点，从接任务到回来开口全自己走；手动和基础自动只点任务栏和大按键。以前全打过的角色怪照样在。
   中途倒一次，要在井下起来，接着打。 */
async function deep(cls,seed){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const out=[],chain=KhPosts.chain('south',newChar('seal','human','warrior','甲')),I=chain.findIndex(p=>p.id==='arch'),W=chain[I].waves.map((w,k)=>w.jobs.some(j=>j.trip==='well')?k:-1).filter(k=>k>=0);
  assert.equal(W.length,2);assert.equal(W[1],chain[I].waves.length-1);
  for(const mode of [2,1,0])for(const w of W){
    Math.random=MRND=mkRng(seed+w);SAVE.chars.length=0;let talked='',b=null;
    popup=(t,body,btns)=>{talked=t;(b=btns.find(q=>q.big)||btns[0]).fn()};
    const ch=newChar('seal','human',cls,'下井');ch.lv=8;ch.pot=5;assert(addChar(ch));CH=ch;
    for(const slot of SLOTS){const id=greenFor(cls,slot,2);if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id}
    for(const j of botTrees(cls,cls==='warrior'?1:0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    eachSkillBar(ch,lvLearn);KhPosts.state('south',ch);ch.posts.south={i:I,w,on:0,n:{}};
    const first=KhPosts.book('south').posts.seal[I].npc;
    South.enter('waste',{x:1432,y:668});ch.southV1.hollow={seen:1,hunts:3,boss:1,mirror:1,bridge:1};
    khSetMode(mode);const fx=[],labels=new Set();
    KhPosts.here().go();      // 站在阿岳跟前接下
    assert.equal(KhPosts.view('south',ch).phase,'work');assert(talked.includes(first.name));
    let fell=0,back=0,went=0,idle=0,k=0,deepest=0,gold=ch.gold,start=null;
    for(;k<600/TICK;k++){
      const g=G,d=g.pine;NOW+=TICK;tickG(g);metaEvents();drainEvents(g);g.ev.length=0;
      if(!(g.tick%6))slowTick();if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
      if(k%5===0)await Promise.resolve();
      const v=KhPosts.view('south',ch),e=G.pine,p=G.player;
      if(e.zone==='hollow'){went=1;deepest=Math.max(deepest,dDist(e.p,DT.maps.hollow.points.well));
        const row=e.quest.lines('');assert(row[0].txt.includes('断拱'),'井下任务栏被别的占了 '+JSON.stringify(row))}
      // 打到一半倒一次：要还在井下，起来离倒下的地方不能比回井口还远
      if(!fell&&e.zone==='hollow'&&e.fight.battle()&&w===W[1]){fell=1;start={x:e.p.x,y:e.p.y};p.hp=0;kill(G,p,null)}
      if(fell&&!back&&p.alive){back=1;assert.equal(e.zone,'hollow','倒下被送出井了');assert(dDist(e.p,start)<=dDist(DT.maps.hollow.points.well,start),'没有就近起来')}
      if(mode===2)assert(khMode(G)===2||!p.alive||(khSetMode(2),true));
      else if(k%15===0&&p.alive&&!e.loadingHollow){
        const act=e.controls(),tip=e.quest.info().hint;if(act[0])labels.add(act[0].label);
        if(e.fight.battle()){const m=G.byId[p.target];if(!m?.alive){const f=G.units.find(u=>u.team===1&&u.alive&&u.combat);if(f)G.input.target=f.id}
          if(mode===0||p.hp<p.hpMax*.6)for(let s=0;s<p.sk.length;s++)G.input.press.push(s);if(p.hp<p.hpMax*.4)G.input.pot=1}
        else if(!e.trip){
          idle++;const main=act.find(a=>['strike','descend','ascend'].includes(a.id));
          if(act.some(a=>a.id==='strike')&&p.hp<p.hpMax*.8){}      // 等血回上来再开打
          else if(main&&(main.id!=='ascend'||v.phase==='turnin')&&(main.id!=='descend'||v.phase==='work'))await main.act();
          else{assert(tip,'站着没有提示 '+e.zone+' '+[e.p.x|0,e.p.y|0]+' '+v.phase);KhPosts.here().go()}
        }
      }
      const at=KhPosts.state('south',ch);if(at.i!==I||at.w!==w)break;
    }
    const v=KhPosts.view('south',ch);
    assert(w===W[0]?KhPosts.state('south',ch).w===W[1]:v.post?.id==='ruins','十分钟没做完 '+JSON.stringify([mode,w,G.pine.zone,G.pine.p.x|0,G.pine.p.y|0,v.phase,v.jobs.map(j=>j.have)]));
    assert(went&&deepest>400&&ch.gold>gold);if(w===W[1])assert(fell&&back,'没测到倒下');
    assert.equal(G.pine.zone,'waste');
    if(mode!==2)assert([...labels].some(t=>t.startsWith('开打')),'没有开打按键 '+[...labels]);
    khCheckImport(JSON.parse(khSerialize(SAVE)));
    out.push(['手动','基础','全自动'][mode]+' 第'+(W.indexOf(w)+1)+'轮 '+Math.round(k*TICK)+'秒');South.leave();G=null
  }
  return cls+' 下井主线通过：'+out.join('，')
}
/* 带路：每张图随机抽可站的点，轮流去据点的人、怪窝、采集点、精英和探路点，真走一趟，要走到跟前。 */
function walk(count){
  boot();SND_ON=false;FDT=TICK;const out=[];
  for(const [fac,z] of [['seal','pine'],['star','peach'],['seal','waste']]){
    const rnd=mkRng(97);Math.random=MRND=mkRng(5);SAVE.chars.length=0;
    let talked=0;popup=(t,b,btns)=>{talked++;(btns.find(q=>q.t==='稍后'||q.t==='关闭')||btns[0]).fn()};
    const ch=newChar(fac,FAC[fac].races[0],'warrior','带路');ch.lv=8;assert(addChar(ch));CH=ch;KhPosts.state('south',ch);South.enter(z);khSetMode(1);
    const d=G.pine,M=DT.maps[z],goals=[];
    KhPosts.chain('south',ch).forEach((P,i)=>{if(P.zone===z)P.waves.forEach((w,k)=>{if(!k)goals.push({i,w:0,on:0,n:{},kind:'npc'});for(const j of w.jobs)if(j.k!=='dungeon'&&!j.trip)goals.push({i,w:k,on:1,route:1,n:{},at:j.id,kind:j.k})})});
    let far=0,secs=0;
    for(let q=0;q<count;q++){
      let x,y;do{x=rnd()*M.w;y=rnd()*M.h}while(!DT.free(z,x,y));
      const {kind,...want}=goals[q%goals.length];
      G.player.alive=true;G.player.hp=G.player.hpMax;G.player.x=G.player.px=x*d.K;G.player.y=G.player.py=y*d.KY;PineField.sync(G);d.stop();
      for(const u of G.units)if(u.team===1&&u.combat)mobReset(G,u);
      ch.posts.south={...want,n:{}};talked=0;d.quest.refresh();
      const t=d.quest.target(),tag=z+' '+[x|0,y|0]+' → '+(want.at||kind),from=dDist(d.p,t.at);far=Math.max(far,from);
      KhPosts.here().go();
      let k=0;for(;k<90/TICK&&d.trip;k++){const g=G;NOW+=TICK;tickG(g);g.ev.length=0}
      secs+=k*TICK;
      assert(!d.trip,tag+' 走了一分半还没到');
      const seen=kind==='look'&&KhPosts.view('south',ch).jobs.find(j=>j.id===want.at)?.ok;      // 探路走到就算，目标已经换成下一项
      const gap=kind==='npc'||seen?0:dDist(d.p,d.quest.target().at);
      if(kind==='npc')assert(talked,tag+' 到了没开口');
      else assert(gap<({kill:75,boss:75,pick:14,look:24}[kind]),tag+' 没走到 差 '+Math.round(gap));
    }
    out.push(M.n+' '+count+' 个点都走到了，最远 '+Math.round(far)+'，平均 '+Math.round(secs/count)+' 秒');South.leave();G=null
  }
  return out.join('\n')
}
(async()=>{
  if(what==='all'||what==='map')console.table(run(map));
  if(what==='all'||what==='old')console.log(run(old).join('\n'));
  if(what==='all'||what==='revive')console.log(run(revive));
  if(what==='all'||what==='quiet')console.log(run(quiet));
  if(what==='all'||what==='walk')console.log(run(walk,what==='walk'?+(process.argv[4]||500):40));
  if(what==='all'||what==='deep')console.log(await run(deep,what==='deep'&&process.argv[4]||'warrior',+(process.argv[5]||11)));
  if(what==='all'||what==='well')console.log(await run(well));
  for(const fac of ['seal','star'])if(what==='all'||what===fac){
    const r=await run(chapter,{fac,cls,seed:+(process.argv[5]||5019)});
    console.log(fac,cls,'全程 '+r.秒+' 秒　到门前 '+r.等级+' 级　打怪 '+r.杀怪+'　窗口 '+r.窗口);console.table(r.rows);
    if(r.倒下.length)console.log('倒下：'+r.倒下.join('，'))
  }
  console.log('通过')
})().catch(e=>{console.error(e.stack);process.exitCode=1});
