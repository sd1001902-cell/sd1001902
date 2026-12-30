// 青岚泽的据点：摆人、摆怪、放采集物、带路。要做什么写在 chapters/posts/book-qing.js，进度和窗口归 chapters/posts/core.js。
const QPosts=(()=>{
 const CHAP='qing',book=KhPosts.book(CHAP),posts=book.posts,DOOR=18;
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),view=()=>KhPosts.view(CHAP,CH),at=a=>QL.smooth(...a);
 const all=posts.flatMap((post,i)=>post.waves.flatMap(w=>w.jobs.map(job=>({job,post,i}))));
 const lead0=p=>(p.npc.title?p.npc.title+' ':'')+p.npc.name;
 const wild=all.filter(a=>a.job.k==='boss'&&MOB[a.job.mob].elite);

 /* —— 摆位 —— 怪窝和采集点按名册里的中心和范围撒开，种子固定，每次进图都在老地方。 */
 const laid=new Map();
 function scatter(job,n,gap,seed){
  const key=job.id;if(laid.has(key))return laid.get(key);
  const o=at(job.at),[rx,ry]=job.r||[430,330],rand=mkRng(seed),out=[],clear=job.k==='kill'?190:100;
  // 原来就有的矿、草、木、鱼让出来，不然手指点矿会先点中怪。
  const mines=khEco.nodes(G);
  for(let j=0;j<1400&&out.length<n;j++){
   const a=rand()*Math.PI*2,k=Math.sqrt(rand()),x=o.x+Math.cos(a)*rx*k,y=o.y+Math.sin(a)*ry*k,room=gap*(1-j/2300);
   if(!QGeo.free(x,y)||job.wet!==undefined&&!!QGeo.water(x,y)!==!!job.wet)continue;
   if([[22,0],[-22,0],[0,22],[0,-22]].some(([u,v])=>!QGeo.free(x+u,y+v)))continue;
   if(mines.some(n=>near(n,{x,y})<clear))continue;
   if(out.some(p=>near(p,{x,y})<room)||posts.some(p=>near(at(p.npc.at),{x,y})<360&&job.k==='kill'))continue;
   if(!QGeo.clear(o.x,o.y,x,y)&&!QGeo.path(o.x,o.y,x,y).length)continue;
   out.push({x,y})
  }
  laid.set(key,out);return out
 }
 const den=(job,i)=>scatter(job,job.n>=12?9:8,190,4177+i*131);
 const spots=job=>scatter(job,job.n+3,120,9311+all.findIndex(a=>a.job===job)*77);
 // 新铺一遍野外时由 QL 调。put(怪,等级,落点,地点,怪窝编号)
 function camps(put){
  all.forEach(({job,post},i)=>{if(job.k==='kill')den(job,i).forEach((p,j)=>put(job.mobs[j%job.mobs.length],job.lv,p,job.at[0],job.id))});
  // 三只有名的精英，据点做过去以后留在老地方，隔几分钟出来一次。
  const done=KhPosts.state(CHAP,CH).i;
  for(const a of wild)if(done>a.i)put(a.job.mob,a.job.lv,at(a.job.at),a.job.at[0],a.job.id)
 }
 const crowded=(x,y)=>all.some(({job})=>job.k==='kill'&&near(at(job.at),{x,y})<Math.max(...job.r||[430])+190)||posts.some(p=>near(at(p.npc.at),{x,y})<560);
 function people(g){
  for(const p of posts)g.npcs.push({...at(p.npc.at),id:'post_'+p.id,post:p.id,home:p.zone,n:lead0(p),face:p.npc.at[1]<430?0:PI,ph:p.npc.at[2]%6,
   L:mkLook(p.npc.cls,p.npc.race,FAC.star.races.includes(p.npc.race)?'star':'seal',0),mark:''})
 }
 // 倒下后送回哪：当前据点的人身边，说话够得着的地方。本章走完了就近找一处。
 const refuge=()=>{
  const p=G.player,home=view().post||posts.slice().sort((a,b)=>near(at(a.npc.at),p)-near(at(b.npc.at),p))[0],[id,x,y]=home.npc.at;
  return QL.smooth(id,x+36,y+22)
 };
 const who=post=>G.npcs.find(n=>n.post===post.id)||{...at(post.npc.at)};

 /* —— 目标 —— */
 const live=(v,k)=>v.phase==='work'?v.jobs.filter(j=>!j.ok&&(!k||j.k===k)):[];
 function quarry(j){
<<<<<<< HEAD
  const p=G.player,out=G.units.filter(e=>e.team===1&&e.alive&&!e.reset&&(j.k==='boss'?e.kpJob===j.id:!e.kpJob&&!e.sumBy&&j.mobs.includes(e.mob)&&!(e.fieldBlocked>G.t)));
=======
  const p=G.player,out=G.units.filter(e=>e.team===1&&e.alive&&!e.reset&&(j.k==='boss'?e.kpJob===j.id:!e.kpJob&&!e.sumBy&&j.mobs.includes(e.mob)&&e.lv<=p.lv+3&&!(e.fieldBlocked>G.t)));
>>>>>>> origin/main
  const far=e=>near(e,p)+(j.k==='kill'&&G.spawns[e.spawnI]?.camp!==j.id?900:0);
  return out.sort((a,b)=>far(a)-far(b))[0]||null
 }
 const gone=()=>G.ql.taken||(G.ql.taken={});
 const patch=j=>spots(j).filter(p=>!(gone()[j.id+':'+p.x]>G.t));
 const nextSpot=j=>patch(j).sort((a,b)=>near(a,G.player)-near(b,G.player))[0]||null;
 const REACH=26,doorAt=()=>QL.smooth('altar',432,170);
 function place(v=view()){
  if(v.phase==='offer'||v.phase==='turnin')return who(v.post);
  const j=v.at;if(!j)return null;
  return j.k==='kill'||j.k==='boss'?quarry(j)||at(j.at):j.k==='pick'?nextSpot(j)||at(j.at):j.k==='dungeon'?CH.lv<DOOR?at(lastDen().at):doorAt():at(j.at)
 }
 const lastDen=()=>all.filter(a=>a.job.k==='kill').at(-1).job;
 // 地图上要标的：正在做的几项各一处，加上发任务的人
 function pins(){
  const v=view();
  if(v.phase==='end')return [];
  const out=[{id:'post',n:lead0(v.post),icon:v.phase==='turnin'?'？':'！',...pos(who(v.post)),go:()=>go('npc')}];
  for(const j of live(v))if(j.k!=='dungeon')out.push({id:'job-'+j.id,n:j.t,icon:'◇',...pos(at(j.at)),go:()=>go(j.id)});
  return out
 }
 const pos=p=>({x:p.x,y:p.y});
 function aimAt(){
  if(G.ql.sub)return null;
  const v=view(),p=v.phase==='end'?CH.lv<20?doorAt():null:place(v);
  return p?{pt:pos(p),label:v.phase==='end'?'凶水泽':v.phase==='work'?v.at.t:'找'+v.post.npc.name}:null
 }

 /* —— 带路 —— q.chase 为真表示正跟着任务走：做完一处自己去下一处，再点一下任务就放手。
    q.next 为真表示这一程还没走到。路上打了一架、放了技能、被卡住，路线断了都由 follow 接着走，不用再点。q.ask 是点名要去找人。 */
 function walk(to,label,stop,after){
  const then=()=>{if(G?.ql){G.ql.next=false;G.ql.shake=0}after?.()};
  if(near(G.player,to)<=stop+4&&(stop<40||QGeo.clear(G.player.x,G.player.y,to.x,to.y))){then();return true}
  const ok=QL.nav(to,label,stop,then);
  G.ql.leadAt=G.t+(ok?.4:1.6);
  if(!ok)shake();
  return ok
 }
 // 贴着墙角时脚下可能接不上路网，或者走着走着被卡住。挑一个走得通的方向挪一步，再由 follow 重新找路。
 function shake(){
  const p=G.player,r=G.ql.shake=(G.ql.shake||0)+1;
  G.ql.leadAt=G.t+1;
  for(let i=0;i<8;i++){
   const a=(i+r)*Math.PI/4,d=34+r%4*16,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;
   if(QGeo.free(x,y)&&QGeo.clear(p.x,p.y,x,y))return QL.nav({x,y},'绕开障碍',4,null)
  }
 }
 // 带路替他锁的目标记在 q.mine，和玩家亲手点的分开。
 const pin=e=>{G.player.pick=G.ql.mine=e.id};
 // 数满了、换了下一项，替他锁的那只就松开。不松的话自动战斗要去打它、带路要去采集，会两头来回跑。
 function unpin(g){
  const q=g.ql,p=g.player;
  if(!q.mine)return;
  const e=g.byId[q.mine];
  if(!e?.alive||p.pick!==q.mine){q.mine=0;return}
  if(!e.combat&&skip(e)){p.pick=q.mine=0;p.target=0}
 }
 // 玩家亲手点了一只还没打完，先让他打，不带路。
 const busy=g=>{const p=g.player,e=g.auto&&p.pick&&p.pick!==g.ql.mine&&g.byId[p.pick];return !!e&&e.alive&&!e.reset&&!(e.fieldBlocked>g.t)};
 function lock(e){
  if(!e)return;
  G.input.target=e.id;
  if(G.auto)pin(e);
  else if(!G.ql.told){G.ql.told=1;toast('点技能开打，切到全自动会自己打')}
 }
 function lead(v){
  if(v.phase==='end')return door();
  if(v.phase!=='work'||G.ql.ask)return walk(who(v.post),v.post.npc.name,58,talk);
  const j=v.at;
  if(j.k==='kill'||j.k==='boss'){
   const e=quarry(j),stop=G.auto?210:150;
   if(e)return walk(e,j.t,stop,()=>lock(quarry(j)));
   return near(G.player,at(j.at))<150||walk(at(j.at),j.t,60)
  }
  if(j.k==='pick'){
   const p=nextSpot(j);
   // 够得着就站着转圈，再挪一步又要从头转
   if(p&&near(p,G.player)<REACH-1){QL.cancel();G.ql.next=false;return true}
   return p?walk(p,j.t,9):near(G.player,at(j.at))<150||walk(at(j.at),j.t,60)
  }
  if(j.k==='look')return walk(at(j.at),j.t,20);
  return door()
 }
 async function go(id){
  const q=G?.ql;if(!q||!G.player.alive)return;
  if(QTide.active(G)){const e=QTide.target(G,QTide.active(G));if(e)G.player.pick=G.input.target=e.id;return}
  if(id&&id!=='npc')KhPosts.focus(CHAP,CH,id);
  const v=view();
  if(v.phase==='end'&&CH.lv>=book.to)return WorldAtlas.open();
  if(QL.locked()){
   // 只换目标，不碰 input.target：那算玩家自己动手，会把正在走的路线停掉。打完由 follow 接着带。
   const foe=G.units.find(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
   if(foe){G.player.target=foe.id;if(G.auto)pin(foe)}
   if(q.sub)return toast('先解决身边的敌人');
   q.chase=q.next=true;q.hand=null;q.ask=id==='npc';QL.status();return toast('打完就带你过去')
  }
  if(q.sub){const ch=CH;if(!await QDive.rise()||CH!==ch||!G?.ql||G.ql.sub)return}
  G.ql.chase=G.ql.next=true;G.ql.hand=null;G.ql.ask=id==='npc';
  lead(v);
  QL.status()
 }
 // 凶水泽的门。没到 18 级先去龙眠潭那边打怪。
 function door(){
<<<<<<< HEAD
  if(CH.lv<DOOR){G.ql.doorWait=true;toast('凶水泽 18 级开放，先打怪升一升');const d=lastDen();return walk(at(d.at),d.t,60)}
=======
  if(CH.lv<DOOR){toast('凶水泽 18 级开放，先打怪升一升');const d=lastDen();return walk(at(d.at),d.t,60)}
>>>>>>> origin/main
  if(QL.locked())return toast('先脱离战斗');
  if(!G.auto&&QL.state.visits.altar&&near(doorAt(),G.player)>3200)return QL.jump('altar').then(ok=>{if(ok)go()});
  if(near(doorAt(),G.player)>150)return walk(doorAt(),'凶水泽',90,door);
  host.stop();
  QDive.ask('五人本 · 凶水泽',{bg:'dg-xiong',mob:raidBosses('xiong').pop(),cap:'九婴',seal:'副本'},'和四位同伴一起进去，打倒九婴。中途退出也行，再进来接着上次的打。','进去',()=>{QL.save();QFerry.enter()},'等等再说');
  return true
 }
 const talk=()=>KhPosts.talk(host);
 const host={on:()=>!!G?.ql,go,talk,near:()=>{const v=G?.ql&&!G.ql.sub&&view();return !!v&&v.phase!=='end'&&near(G.player,who(v.post))<78},
  stop(){QL.cancel();if(G?.ql)G.ql.chase=G.ql.next=G.ql.ask=false},after(){if(G?.ql)QL.status()},
  // 奖励的药水只加在存档上，身上的数会把它盖回去，存之前先补到身上。
  save(){if(G?.player&&CH.pot>G.player.pot)G.player.pot=CH.pot;QL.save()}};
 KhPosts.attach(CHAP,host);
 // 点了发任务的人。当前据点的走过去开口，别处的只是路过。
 function visit(n){
  const v=view();
  if(v.phase==='end'||v.post.id!==n.post)return true;
  go('npc');return true
 }

 /* —— 计数 —— */
 function count(r,g){
  if(!r)return;
  KhPosts.tick(r);
  if(r.full){sfx('quest');if(g.ql.chase)g.ql.next=true}else KhPosts.focus(CHAP,CH,r.job.id);
  if(r.all)g.ql.chase=g.ql.next=false;
  QL.status();if(r.full)QL.save()
 }
 function events(g){
  for(const e of g.ev){
   if(e.k!=='kill'||e.sum||g.ql.sub)continue;
   const b=g.units.find(u=>u.kpJob&&!u.alive&&!u.kpPaid&&u.mob===e.mob&&Math.abs(u.x-e.x)+Math.abs(u.y-e.y)<2);
   if(b){b.kpPaid=1;count(KhPosts.hit(CHAP,CH,b.kpJob),g)}
   else count(KhPosts.kill(CHAP,CH,e.mob),g)
  }
 }
 // 接了任务，精英才出来。离开再回来也还在。
 function bosses(g,v){
  for(const j of live(v,'boss')){
   // 刚倒下、这一拍还没记上数的也算在，不然会当场又冒一只
   if(g.units.some(u=>u.kpJob===j.id&&(u.alive||!u.kpPaid)))continue;
   const i=g.units.findIndex(u=>u.alive&&u.mob===j.mob&&u.elite&&!u.kpJob);
   if(i>=0){g.units[i].kpJob=j.id;continue}
   const p=at(j.at),e=mkMob(g,j.mob,j.lv,p.x,p.y,{dmgK:FIELD_DMG*(j.pow||1),hpK:j.hp||1});
   e.name=j.name;e.kpJob=j.id;e.aggro=Math.min(e.aggro,123)
  }
 }
 // 正在打的怪窝补得快，十五到二十秒一只。
 function refill(g,v){
  const on=live(v,'kill').map(j=>j.id);
  if(on.length)for(const r of g.respawn)if(r.t>20&&on.includes(g.spawns[r.i]?.camp)){r.t=15+r.i%6;r.hold=2}
 }
 // 采集：站稳就开始，转满一圈算一个，三十秒后再长出来。
 function gather(g,v){
  const q=g.ql,p=g.player,was=q.pick;q.pick=null;
  if(p.combat||Math.hypot(p.x-p.px,p.y-p.py)>.6||QL.locked())return;
  for(const j of live(v,'pick')){
   const s=patch(j).find(s=>near(s,p)<REACH);if(!s)continue;
   const t=(was&&was.s===s?was.t:0)+TICK;
   if(t<1){q.pick={s,t};return}
   gone()[j.id+':'+s.x]=g.t+30;sfx('loot');
   if(q.chase)q.next=true;
   count(KhPosts.hit(CHAP,CH,j.id),g);q.view=null;return
  }
 }
 // 摇杆推开一小段还接着带路，走远了就算玩家自己要逛。
 function follow(g,v){
  const q=g.ql,p=g.player,I=g.input,stick=Math.hypot(I.mx,I.my)>.05;
  if(g.auto&&!q.wasAuto&&v.phase==='work'&&v.at?.k!=='dungeon'){
   q.chase=true;
   const c=live(v,'kill').filter(j=>near(at(j.at),p)<900).sort((a,b)=>near(at(a.at),p)-near(at(b.at),p))[0];
   if(c)KhPosts.focus(CHAP,CH,c.id)
  }
  if(!g.auto&&q.wasAuto&&!q.road&&!q.next)q.chase=false;
  q.wasAuto=g.auto;
  if(stick){if(!q.hand)q.hand=pos(p);if(near(p,q.hand)>700)q.chase=q.next=false;q.idle=g.t+1.2;return}
  if(!g.auto&&QL.locked())q.idle=g.t+1.5;
  if(g.t<(q.idle||0))return;
  q.hand=null;
  if(!q.chase||q.road||q.pick||SCREEN!=='play'||QL.locked()||g.t<(q.leadAt||0)||busy(g))return;
  if(v.phase!=='work'||q.ask){if(q.next)lead(v);else q.chase=false;return}
  const j=v.at,on=g.auto||q.next;
  if(!on||j.k==='dungeon'&&!q.next)return;
  if(p.hp<p.hpMax*.6&&(j.k==='kill'||j.k==='boss'))return;      // 先喘口气
  if(g.auto&&j.k==='kill'){
   const e=quarry(j);
   if(e&&near(e,p)<520){const O=g.autoOpt;if(O&&Math.hypot(e.x-O.ax,e.y-O.ay)>O.r-120)autoAnchor();q.next=false;return}
   q.leadAt=g.t+.8;if(e||near(p,at(j.at))>420)lead(v);return
  }
  if(g.auto&&j.k==='boss'){const e=quarry(j);if(e&&near(e,p)<420){pin(e);q.next=false;return}}
  lead(v)
 }
 // 全自动只碰任务要的怪。做完了就停手，没接任务时照旧随便打。
 function skip(e){
  if(G.ql.sub)return false;
  const q=G.ql,v=q.view;if(!v)return true;
  if(q.pick||v.phase==='turnin'||q.chase&&q.next&&(q.ask||v.phase!=='work'||v.at?.k==='dungeon'))return true;      // 赶路时不主动惹事
  if(v.phase!=='work'||v.at?.k==='dungeon')return false;
  if(e.kpJob)return e.kpJob!==v.at?.id;
  if(q.chase&&v.at?.k!=='kill')return true;
  const mobs=KhPosts.prey(CHAP,CH);
  return !!mobs&&!mobs.includes(e.mob)
 }
 function tick(g){
  const q=g.ql;if(q.sub)return;
  if(!q.view||g.tick%6===0)q.view=view();
  const v=q.view;
  if(!g.player.alive)return;
  unpin(g);
  if(v.phase==='work'){
   if(live(v,'pick').length)gather(g,v);else q.pick=null;
   if(g.tick%6===0){
    for(const j of live(v,'look'))if(near(at(j.at),g.player)<48){if(q.chase)q.next=true;count(KhPosts.hit(CHAP,CH,j.id),g);q.view=null;return}
    bosses(g,v);refill(g,v)
   }
  }
<<<<<<< HEAD
  // 在门外刷怪刷到级了，接着带他回门口
  if(q.doorWait&&CH.lv>=DOOR){q.doorWait=false;if(v.phase==='work'&&v.at?.k==='dungeon'){if(g.auto)q.chase=q.next=true;toast(DOOR+' 级了，凶水泽可以进了')}}
=======
>>>>>>> origin/main
  if(g.tick%6===0)follow(g,q.view||view())
 }

 /* —— 画面 —— */
 function lines(){
  const q=G.ql,foe=QTide.active(G);
  if(foe)return [{txt:QTide.target(G,foe)?.name||'首领',id:'tide',head:1},{txt:'点这里锁定它',id:'tide'}];
  if(q.road&&!q.chase&&!q.led)return [{txt:'前往 · '+q.routeLabel,id:'stop',head:1},{txt:'推摇杆停下',id:'stop',dim:1}];
  if(view().phase==='end'&&CH.lv<book.to)return [{txt:'凶水泽 · 再打一趟',id:'end',head:1},{txt:'升到 20 级去幽都山',id:'end',dim:1}];
  return KhPosts.lines(CHAP,CH,q.road||q.chase&&q.next?'1':'')
 }
 function hud(){
  HUD.xp=CH.lv>=LV_CAP?null:{fr:CH.xp/xpNeed(CH.lv)};HUD.dotMenu=hasDot();
  const q=G.ql,a=q.dest&&!q.chase?q.dest:aimAt()?.pt;
  HUD.mark=a?[a.x,a.y]:null;HUD.track=lines()
 }
 function status(){
  const p=G.player,q=G.ql,prev=HUD.ctxOn,v=q.sub?null:view();
  if(!q.sub){q.view=v;for(const n of G.npcs)if(n.post)n.kpMark=v.post?.id===n.post?KhPosts.mark(v):''}
  hud();HUD.ctxOn=null;
  if(!p.alive||QTide.active(G)||QL.locked())return;
  const on=b=>{if(b)HUD.ctxOn={s:b[0],fn:()=>{QL.cancel();b[1]()}};return !!b};
  if(q.sub)return void on(QDive.button(p));
  if(host.near())return void on(['和'+v.post.npc.name+'说话',talk]);
  if(q.road)return;
  if(q.id==='altar'&&CH.lv>=DOOR&&near(p,doorAt())<150)return void on(['进入 凶水泽',door]);
  if(on(QDive.button(p)))return;
  if((q.id==='village'||q.id==='fog')&&near(p,QL.spawn(q.id))<105){
   const to=q.id==='fog'?'village':'fog';return void on(['乘船去'+QPts[to].n,()=>QL.jump(to)])
  }
  if(on(QMates.button(p)))return;
  HUD.ctxOn=prev?.keepGather?.(G)||null
 }
 function tap(p){
  const row=khTrackHit(p);if(!row)return false;
  sfx('click',.5);
  if(G.ql.road&&!QL.locked()){host.stop();QL.status()}      // 正打着的时候再点，是要接着走，不是停
  else go(['npc','head','end','tide','stop'].includes(row.id)?undefined:row.id);
  return true
 }
 function floor(c,g){
  if(g.ql.sub)return;
  const z=VIEW.z*1.25,v=g.ql.view;
  if(!v||v.phase!=='work')return;
  for(const j of live(v)){
   if(j.k==='pick')for(const s of patch(j)){
    const [x,y]=W2S(s.x,s.y);if(x<-30||x>LW+30||y<-30||y>LH+40)continue;
    KhPosts.thing(c,x,y,j.icon,g.t,z)
   }
   if(j.k==='look'){
    const a=at(j.at),[x,y]=W2S(a.x,a.y);if(x<-60||x>LW+60||y<-60||y>LH+60)continue;
    const k=(g.t*.8)%1;c.save();c.strokeStyle='#ffe27a';c.lineWidth=2;
    for(const f of [k,(k+.5)%1]){c.globalAlpha=1-f;c.beginPath();c.ellipse(x,y,(12+34*f)*VIEW.z,(12+34*f)*VIEW.z*KY,0,0,TAU);c.stroke()}
    c.restore()
   }
  }
 }
 function show(c,g){
  const q=g.ql;if(q.sub||!q.pick)return;
  const [x,y]=W2S(q.pick.s.x,q.pick.s.y);KhPosts.ring(c,x,y-26*VIEW.z,Math.min(1,q.pick.t),VIEW.z*1.2)
 }
 // 点地上的东西，走过去捡。
 function touch(p){
  const v=G.ql.view;if(G.ql.sub||!v)return false;
  for(const j of live(v,'pick')){
   const s=patch(j).map(s=>[s,...W2S(s.x,s.y)]).filter(([,x,y])=>Math.hypot(p.x-x,p.y-y+6)<30).sort((a,b)=>Math.hypot(p.x-a[1],p.y-a[2])-Math.hypot(p.x-b[1],p.y-b[2]))[0]?.[0];
   if(s){KhPosts.focus(CHAP,CH,j.id);G.ql.chase=false;walk(s,j.thing||j.t,9);QL.status();return true}
  }
  return false
 }
 return {camps,crowded,people,pins,aimAt,go,refuge,visit,shake,skip,events,tick,hud,status,tap,touch,floor,show,door,host,den,spots,all,place}
})();
