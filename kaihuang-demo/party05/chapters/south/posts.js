/* 第一章的据点任务：发任务的人站哪、精英在哪、走到哪算数。名册在 posts/book-south.js，进度和窗口用 KhPosts。
   坐标是各图的脚底坐标，都核对过走得到、不被屋顶和树挡住。 */
const SouthPlaces={
  pine:{npcHome:[478,690],zhuru:[1244,322]},
  peach:{npcHome:[1097,725],chiwei:[178,403]},
  waste:{npcCamp:[1098,1378],npcRiver:[1190,935],npcArch:[1432,650],npcRuins:[1150,452],
    wolves:[417,1047],pit:[463,829],cult:[923,639],north:[1602,201],ruins:[1197,433]},
  hollow:{fox:[222,585],shell:[1367,427],guard:[823,137]}
};
/* 旧剧情里攒着没领的，进南境时一次发清：荒原旧任务 q1–q11、凑够数没交的巡猎、没领的首胜礼。只发一次。 */
function southSettle(ch){
  const s=ch.southV1.story,due=ch.khPastDue||{},kills=s.kills||{},steps=s.steps||{};
  if(s.settled)return;
  s.settled=1;
  let n=0;
  // 这些经验是按调整前的门槛定的，仍折一半。
  const give=(xp,gold,item='',pot=0,from='旧任务补给')=>{
    n++;gainXp(ch,Math.round(xp/2));ch.gold+=gold;
    if(pot)ch.pot=Math.min(POT_MAX,ch.pot+pot);
    if(item&&ITEM[item])khQuestStore(ch,item,from)
  };
  for(const id of Object.keys(khPastGifts).filter(id=>id[0]==='q')){
    if(due[id]===1&&!ch.qd[id]){
      const r=khPastGifts[id];
      give(r.xp||0,r.gold||0,r.q5?'b_q5_'+CLS[ch.cls].wt:r.trk||(r.slot?greenFor(ch.cls,r.slot,r.t):''),r.pot||0);
      ch.qd[id]=1
    }
    delete due[id]
  }
  const killed=(...ids)=>ids.reduce((a,id)=>a+(kills[id]||0),0);
  for(const [id,lv,xp,ok] of [
    ['millHunt',3,360,killed('wolf','juru')>=6],['pitHunt',5,640,killed('robber','xbow')>=8],
    ['archHunt',7,940,killed('xingxing','yonghe','bibi')>=10],['fordHunt',9,1040,killed('xuangui','shengyu','d_shuima','qitu')>=12],
    ['teeth',3,700,kills.wolf>0&&kills.boar>0],['raid',5,700,s.pk>0],['contest',5,1200,s.steal>0]
  ])if(ok&&ch.lv>=lv&&!steps[id])give(xp,Math.ceil(xp/36));
  if(!ch.qd.q12&&(due.q12===1||s.firstBoss||ch.dg?.golem>0)){give(0,300,greenFor(ch.cls,'chest',4),0,'看守者');ch.qd.q12=1}
  delete due.q12;
  if(ch.khPastDue&&!Object.keys(due).length)delete ch.khPastDue;
  if(n)ch.khReturnNote=[ch.khReturnNote,'补发旧任务奖励 '+n+' 份'].filter(Boolean).join('，')
}
const SouthPosts=d=>{
  const CHAP='south',NEAR=26,PICK=14,LOOK=24,REFUGE=60,REGROW=30;
  const ch=d.ch,p=d.p,s=d.state.story,dist=dDist;
  for(const k of ['tips','visits'])if(!s[k]||typeof s[k]!=='object')s[k]={};
  const spot=(z,at)=>{const a=typeof at==='string'?SouthPlaces[z]?.[at]||DT.maps[z].points[at]:at;return Array.isArray(a)?{x:a[0],y:a[1]}:a};
  // 两边村子的人都站在自己村里，荒原上的斥候按阵营换人。
  const posts=[...new Map([...Object.values(KhPosts.book(CHAP).posts).flat(),...KhPosts.chain(CHAP,ch)].map(q=>[q.id,q])).values()];
  const HOME={npcHome:'watch',npcCamp:'camp',npcRiver:'river',npcArch:'arch',npcRuins:'ruins'};
  const hosts=z=>posts.filter(q=>q.zone===z).map(q=>({...spot(z,q.npc.at),k:HOME[q.npc.at],cls:q.npc.cls,race:q.npc.race,name:q.npc.name,post:q.id}));
  const refuges=Object.fromEntries(['pine','peach','waste'].map(z=>[z,hosts(z)]));
  const refuge=a=>(refuges[d.zone]||[]).some(n=>dist(a,n)<=REFUGE);
  // 每项打怪任务的怪窝。不管接没接，怪都在。
  const packs=z=>posts.filter(q=>q.zone===z).flatMap(q=>q.waves.flatMap(w=>w.jobs)).filter(j=>j.k==='kill')
    .flatMap(j=>j.packs.map(([x,y],i)=>({x,y,mob:j.mobs[i%j.mobs.length],lv:j.lv,area:j.id})));
  // 做过这一项没有。做过的精英会偶尔回到老地方。
  function passed(id){
    const at=KhPosts.state(CHAP,ch),i=KhPosts.chain(CHAP,ch).findIndex(q=>q.waves.some(w=>w.jobs.some(j=>j.id===id)));
    return i>=0&&(i<at.i||i===at.i&&KhPosts.chain(CHAP,ch)[i].waves.findIndex(w=>w.jobs.some(j=>j.id===id))<at.w)
  }
  const folk=SouthFolk(d,hosts);
  const battle=()=>d.fight.info().battle;
  let cur=null,curAt=0,lock=0,song=null,chain='',rest=0,back=false,stand={x:p.x,y:p.y},stroll=null,idle=0,pulse=0,guideText='',guideUntil=0;
  const taken=new Map();
  const now=()=>{if(!cur||d.t>=curAt){cur=KhPosts.view(CHAP,ch);curAt=d.t+.12}return cur};
  const refresh=()=>{cur=null;d.fresh=0};
  const zoneOf=(v,j)=>j.zone||v.post.zone;
  const mobs=()=>(d.nativeGame?.units||[]).filter(u=>u.alive&&u.pineActor?.mob&&!u.pineActor.gone);
  const nearest=(list,at=x=>x)=>list.reduce((b,a)=>!b||dist(p,at(a))<dist(p,at(b))?a:b,null);
  // 手头这一轮是不是要下井去做。做完了还没回来交，也算。
  const below=(v=now())=>!!v.post&&['work','turnin'].includes(v.phase)&&v.jobs.some(j=>j.trip==='well');
  /* 当前该去哪。寻路、地图箭头和自动战斗都用它。目标隔着井口时，先指到井沿或井梯。 */
  function target(v=now()){
    const t=aim(v),under=d.zone==='hollow';
    if((t.zone==='hollow')===under)return t;
    return under?{kind:'ascend',id:t.id,zone:'hollow',at:spot('hollow','well')}:{kind:'descend',id:t.id,zone:'waste',at:Hollow.rim()}
  }
  function aim(v){
    if(v.phase==='end')return {kind:'end',zone:'waste',at:spot('waste','toMarsh')};
    if(v.phase!=='work'){
      const z=v.post.zone,npc=spot(z,v.post.npc.at);
      return {kind:'npc',id:'npc',zone:z,npc,at:DT.snap(z,npc.x,npc.y+15)}
    }
    const j=v.at,z=zoneOf(v,j),here=z===d.zone,out={kind:j.k,id:j.id,zone:z};
    if(j.k==='kill'){
      const pool=here?mobs().map(u=>u.pineActor).filter(a=>!a.story&&!a.sum&&!a.rare&&j.mobs.includes(a.mob)&&!(a.claim&&a.claim!==ch.fac)&&!(d.zone==='waste'&&d.fight.safe(a))):[];
      const held=pool.find(a=>a.id===lock),best=nearest(pool),a=held&&dist(p,held)<dist(p,best)+30?held:best;
      lock=a?.id||0;
      return {...out,foe:a,at:a?{x:a.x,y:a.y}:nearest(j.packs.map(q=>spot(z,q)))}
    }
    if(j.k==='boss'){
      const a=here&&mobs().find(u=>u.pineActor.job===j.id)?.pineActor;
      return {...out,foe:a||null,at:a?{x:a.x,y:a.y}:spot(z,j.at)}
    }
    if(j.k==='pick'){
      const all=j.spots.map((q,i)=>({...spot(z,q),i})),open=all.filter(q=>!(taken.get(j.id+q.i)>d.t));
      return {...out,at:nearest(here&&open.length?open:all)}
    }
    return {...out,at:spot(z,j.at)}
  }
  const npcNear=()=>{const v=now();return !!v.post&&(v.post.zone===d.zone)&&dist(p,spot(d.zone,v.post.npc.at))<=NEAR&&DT.clear(d.zone,p,spot(d.zone,v.post.npc.at))};
  const host=()=>KhPosts.here();
  const talk=()=>{const h=host();return !!h&&npcNear()&&h.talk()};
  /* 走过去。打怪停在射程边上，不一头撞进怪堆。 */
  function go(id){
    if(d.voyage||d.loadingHollow||!d.nativeGame?.player.alive)return false;
    refresh();stroll=null;
    d.aside=false;
    if(id)KhPosts.focus(CHAP,ch,id);
    const t=target();
    if(t.kind==='end'){d.walk(d.zone==='waste'&&ch.lv>=10?'marsh':'waste','toMarsh');return true}
    if(t.zone===d.zone){
      if(t.kind==='npc'&&npcNear())return talk();
      if((t.kind==='descend'||t.kind==='ascend')&&dist(p,t.at)<=20&&DT.clear(d.zone,p,t.at)){d.stop();pass(t.kind);return true}
      if(t.foe){
        const reach=CLS[ch.cls].auto?.melee?17:32;
        if(dist(p,t.at)<=reach+9&&DT.clear(d.zone,p,t.at)){d.stop();d.nativeGame.input.target=t.foe.id;return true}
        t.at=short(t.at,reach)
      }
      if(t.kind==='pick'){
        if(dist(p,t.at)<=PICK-2){d.stop();chain=t.id;return true}
      }else if(dist(p,t.at)<4){d.stop();return true}
    }
    if(d.walk(t.zone,t.at)&&d.trip){d.trip.goal=t;s.tips.walk=1}
    return true
  }
  // 沿路走到离目标 r 远、看得见它的地方。
  function short(at,r){
    const way=[{x:p.x,y:p.y},...DT.path(d.zone,p,at)];
    for(let i=way.length-1;i>0;i--){
      const a=way[i],b=way[i-1],len=dist(a,b);
      if(dist(b,at)<r&&i>1)continue;
      const k=Math.min(1,Math.max(0,(r-dist(a,at))/Math.max(.01,len))),q={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k};
      return DT.free(d.zone,q.x,q.y)&&DT.clear(d.zone,q,at)?q:at
    }
    return at
  }
  // 自动寻路走到站。换图后也从这里接着走。
  function arrive(goal){
    if(goal.zone!==d.zone)return;
    if(goal.kind==='npc')talk();
    if(goal.kind==='descend'||goal.kind==='ascend')return pass(goal.kind);
    if(goal.kind==='pick')chain=goal.id
    // 路上那只被别人先打走了，就换下一只接着走。
    if(goal.foe){const t=target();if(t.id===goal.id&&dist(p,t.at)>70)go()}
  }
  // 走到井沿或井梯，等这一拍算完再换图，到了那边接着走。
  function pass(kind){
    const z=d.zone;
    Promise.resolve().then(()=>{if(d.zone===z&&!d.trip&&(d.headless||G?.pine===d))Hollow[kind](d,true)})
  }
  // 井下的怪不抢先动手。走到跟前点「开打」，点它或出招也行。
  function strike(){
    const v=now(),f=d.zone==='hollow'&&below(v)&&v.phase==='work'&&!d.trip&&!battle()&&nearest(mobs().map(u=>u.pineActor).filter(a=>v.jobs.some(j=>j.id===a.job&&!j.ok)));
    return f&&dist(p,f)<80&&DT.clear(d.zone,p,f)?{id:'strike',label:'开打 · '+f.name,act(){const g=d.nativeGame;d.stop();g.input.target=f.id;engage(g,f.u,g.player)}}:null
  }
  /* 计数。飘字用四章共用的 KhPosts.tick，整轮做完它会自己提示回去找谁。 */
  function count(r,name){
    if(!r)return;
    KhPosts.tick(r,name);
    if(r.full)sfx('quest',.7);
    refresh();d.save()
  }
  const kill=a=>count(a.job?KhPosts.hit(CHAP,ch,a.job):a.story||a.sum?null:KhPosts.kill(CHAP,ch,a.mob,d.zone==='hollow'?'well':''),a.job?a.name:MOB[a.mob].n);
  /* 自动战斗：只打正在找的怪。都做完了、在说话、在采东西就停手。 */
  const prey=()=>KhPosts.prey(CHAP,ch);
  function holding(){
    const v=now();
    return v.phase==='turnin'||!!song||below(v)&&zoneOf(v,v.at)!==d.zone||v.phase==='offer'&&npcNear()||v.phase==='work'&&['pick','look'].includes(v.at.k)&&zoneOf(v,v.at)===d.zone
  }
  const hunting=mob=>{const v=now();return v.phase==='work'&&v.jobs.some(j=>j.k==='boss'&&!j.ok&&j.mob===mob&&zoneOf(v,j)===d.zone)};
  const quarry=()=>{const v=now();return v.phase==='work'&&v.at.k==='boss'?v.at.id:''};
  function bosses(v){
    if(v.phase!=='work')return;
    for(const j of v.jobs){
      if(j.k!=='boss'||j.ok||zoneOf(v,j)!==d.zone||mobs().some(u=>u.pineActor.job===j.id))continue;
      d.fight.spawnTrial({id:j.mob,lv:j.lv,at:spot(d.zone,j.at),tag:'job:'+j.id,job:j.id,name:j.name,hpK:j.hpK,dmgK:j.dmgK})
    }
  }
  function gather(dt,v){
    const j=v.phase==='work'&&v.jobs.find(j=>j.k==='pick'&&!j.ok&&zoneOf(v,j)===d.zone);
    const i=j&&!p.moving&&!d.trip&&!battle()?j.spots.findIndex((q,i)=>!(taken.get(j.id+i)>d.t)&&dist(p,spot(d.zone,q))<=PICK):-1;
    if(i<0){song=null;return}
    const id=j.id+i;
    if(song?.id!==id)song={id,at:spot(d.zone,j.spots[i]),f:0};
    if((song.f+=dt)<1)return;
    song=null;taken.set(id,d.t+REGROW);
    const r=KhPosts.hit(CHAP,ch,j.id);
    count(r);
    if(chain===j.id&&r&&!r.full)go();else chain=''
  }
  // 全自动里一项做完、眼前没得打，就自己走去下一处，多远都去。这一轮都做完就回去交差，该去下一个据点也自己走过去。
  // 只看有没有离开原地，不看脚下动没动，免得来回蹭两步就一直不走。
  function roam(dt,v){
    const g=d.nativeGame,u=g.player;
    if(dist(p,stand)>6){stand={x:p.x,y:p.y};rest=0}
    if(!g.auto||d.trip||d.handPressed||v.phase==='end'){rest=0;back=false;return}
    if(battle()||u.cast||song||khEco.get('gather')?.motion?.(g)){rest=0;return}
    // 倒下复活后接着去做手头的事，不等回满血。都做完了就去找人交。
    if(back){if((rest+=dt)>=1){back=false;rest=0;go()}return}
    // 要下井的事一路包到底：走到井口下去，打完上来，回去找人交。
    const same=v.phase==='work'&&zoneOf(v,v.at)===d.zone;
    if(d.aside||d.t<(d.wellWait||0)||(below(v)?!['waste','hollow'].includes(d.zone)||v.phase==='turnin'&&npcNear():v.phase!=='work'?npcNear():!same||v.at.k==='dungeon'||g.autoOpt?.hold)||(same&&u.hp<u.hpMax*.85)){rest=0;return}
    if((rest+=dt)<1.4)return;
    rest=0;
    const t=target(v);
    if(!t.foe||dist(p,t.at)>=30||!DT.clear(d.zone,p,t.at))go()
  }
  /* 指引：只留开头几句。 */
  const clue=(k,str,t=4)=>{if(s.muted||s.tips[k])return;s.tips[k]=1;guideText=str;guideUntil=d.t+t};
  function guide(on=true){s.muted=!on;s.tips={};guideUntil=0;idle=0;d.save()}
  function leveled(){
    if(ch.lv>=2)clue('talent','天赋已开启，脱战再点',6);
    if(ch.lv>=6)clue('spec','同系投满五点可定主修',6);
    if(ch.lv>=8)clue('ride','点坐骑，领青骢马',7)
  }
  function hint(v=now()){
    if(s.muted)return '';
    if(d.t<guideUntil)return guideText;
    const at=KhPosts.state(CHAP,ch),first=at.i===0&&at.w===0;
    if(first&&v.phase==='offer'&&v.post.zone===d.zone&&!npcNear())return '拖动左侧摇杆，靠近'+v.post.npc.name;
    if(first&&v.phase==='work'&&!s.tips.walk&&!d.trip)return '点右上角任务可带路';
    if(!s.tips.cast&&v.phase==='work'&&v.at.k==='kill'&&!d.trip&&!battle()){const t=target(v);if(d.fight.info().target)return '点亮起的第一招';if(t.foe&&dist(p,t.at)<70)return '点一下它，开打'}
    if(below(v)&&!d.trip&&!battle()&&!d.nativeGame.auto){
      const t=target(v),far=t.zone!==d.zone||dist(p,t.at)>(t.foe?80:26);
      if(t.kind==='descend')return far?'点右上角任务，带你去井口':'点「沿井壁下去」';
      if(t.kind==='ascend')return far?'做完了，点右上角任务回井口':'点「沿井梯上去」';
      if(d.zone==='hollow')return far?'点右上角任务，带你过去':t.foe?'准备好了就点「开打」':''
    }
    if(idle<14||v.phase==='end'||battle())return '';
    const t=target(v);return t.zone!==d.zone||dist(p,t.at)>70?'点右上角任务，可自动带路':''
  }
  function award(r){
    const notes=[],got=gainXp(ch,r.xp);
    if(got.v)notes.push('经验 +'+num(got.v));
    if(r.gold){ch.gold+=r.gold;notes.push('金币 +'+r.gold)}
    if(r.pot){ch.pot=Math.min(POT_MAX,ch.pot+r.pot);notes.push('药水 +'+r.pot)}
    if(r.item){
      notes.push(ITEM[r.item].n+KhPosts.PUT[khQuestWear(ch,r.item,r.source)])
    }
    d.friends?.shared(r.xp);d.fight.stats();
    feed('任务完成　'+notes.join('　'),'#ffd766')
  }
  function enter(){
    s.visits[d.zone]=1;cur=null;song=null;chain='';lock=0;idle=0;back=false;taken.clear();if(d.zone!=='hollow')folk.enter();bosses(now())
  }
  function tick(dt){
    const v=now();
    // 包里、待领取里有比身上好的，提醒一次就够
    if(!s.tips.gear&&d.t>=guideUntil&&ch.lv>=3&&!battle()&&khAnyUp(ch))clue('gear','有更好的装备，打开背包点「换上更好的」',7);
    idle=p.moving||d.trip?0:idle+dt;
    if(d.handPressed||battle())chain='';
    if(d.zone!=='hollow')folk.tick(dt);
    gather(dt,v);roam(dt,v);
    if((pulse-=dt)>0)return;
    pulse=.15;bosses(v);
    // 第一次接了打怪的活，告诉一声可以不用自己动手。
    if(d.nativeGame.auto)s.tips.auto=1;
    else if(v.phase==='work'&&v.jobs.some(j=>j.k==='kill'&&!j.ok))clue('auto','嫌手动累，点左上角换成全自动',7);
    for(const j of v.phase==='work'?v.jobs:[])if(j.k==='look'&&!j.ok&&zoneOf(v,j)===d.zone&&dist(p,spot(d.zone,j.at))<=LOOK)count(KhPosts.hit(CHAP,ch,j.id));
    if(p.hp>0&&p.hp<p.max*.4&&ch.pot)clue('potion','生命低，点药水',4);
    else if(ch.lv>=5&&d.zone==='waste'&&!d.fight.info().safe)clue('war','敌对阵营可交战，据点里安全',5)
  }
  function info(){
    const v=now(),t=target(v);
    return {id:t.id,title:v.phase==='end'?v.end.t:v.phase==='work'?v.at.t:'找'+v.post.npc.name,zone:t.zone,at:t.at,hint:hint(v)}
  }
  // 路边小事这会儿该不该出声：打着、赶着路、采着东西、手上还有怪要打时都不出，免得抢眼误点。玩家自己点名要去玩的除外。
  function busy(){
    const v=now();
    if(battle()||d.trip||song)return true;
    if(v.phase!=='work'||stroll&&dist(p,stroll)<140)return false;
    return v.jobs.some(j=>!j.ok&&zoneOf(v,j)===d.zone&&(j.k==='kill'||j.k==='boss'||j.k==='pick'&&j.spots.some((q,i)=>!(taken.get(j.id+i)>d.t)&&dist(p,spot(d.zone,q))<=PICK)))
  }
  function actions(){
    const v=now(),out=[];
    if(v.phase!=='end'&&npcNear()&&!battle())out.push({id:'talk',label:'和'+v.post.npc.name+'说话',act:talk,only:v.phase!=='work'});
    return out
  }
  // 点人走过去开口，点地上的东西走过去捡。
  function tap(x,y){
    const v=now(),n=(refuges[d.zone]||[]).find(n=>Math.abs(x-n.x)<=14&&y>=n.y-52&&y<=n.y+6);
    if(n&&v.post?.id===n.post&&v.phase!=='end')return npcNear()?talk():walkTo({kind:'npc',id:'npc',zone:d.zone,at:DT.snap(d.zone,n.x,n.y+15)});
    const j=v.phase==='work'&&v.jobs.find(j=>j.k==='pick'&&!j.ok&&zoneOf(v,j)===d.zone);
    const i=j?j.spots.findIndex((q,i)=>!(taken.get(j.id+i)>d.t)&&Math.abs(x-q[0])<15&&Math.abs(y-q[1]+3)<14):-1;
    if(i<0)return false;
    if(KhPosts.focus(CHAP,ch,j.id))refresh();
    return walkTo({kind:'pick',id:j.id,zone:d.zone,at:spot(d.zone,j.spots[i])})
  }
  function walkTo(goal){if(d.walk(goal.zone,goal.at)&&d.trip)d.trip.goal=goal;return true}
  // 以下两层用屏幕坐标：ground 在人脚下，marks 在人头上。
  // 三处野外据点各生一堆火。
  const FIRES={waste:[[1226,1000],[1478,668],[1120,478]]};
  function ground(c){
    const v=now(),Z=VIEW.z;
    for(const [i,q] of (FIRES[d.zone]||[]).entries()){
      const [x,y]=W2S(q[0]*d.K,q[1]*d.KY);
      if(x<-40||x>LW+40||y<-20||y>LH+60)continue;
      c.save();c.fillStyle='#1c1512b0';c.beginPath();c.ellipse(x,y,15*Z,6*Z,0,0,TAU);c.fill();
      c.lineCap='round';c.lineWidth=5*Z;c.strokeStyle='#4a2c18';
      for(const k of [-1,1]){c.beginPath();c.moveTo(x-11*Z*k,y+3*Z);c.lineTo(x+9*Z*k,y-4*Z);c.stroke()}
      c.restore();drawFlame(c,x,y-3*Z,Z*.9,d.t,i*2.1)
    }
    for(const j of v.phase==='work'?v.jobs:[]){
      if(j.k!=='pick'||j.ok||zoneOf(v,j)!==d.zone)continue;
      j.spots.forEach((q,i)=>{
        if(taken.get(j.id+i)>d.t)return;
        const [x,y]=W2S(q[0]*d.K,q[1]*d.KY);
        if(x>-40&&x<LW+40&&y>-40&&y<LH+40)KhPosts.thing(c,x,y,j.icon,d.t+i,Z)
      })
    }
  }
  function marks(c){
    const v=now(),Z=VIEW.z;
    if(v.post?.zone===d.zone){
      const n=spot(d.zone,v.post.npc.at),[x,y]=W2S(n.x*d.K,n.y*d.KY);
      if(x>-30&&x<LW+30&&y>-30&&y<LH+90)KhPosts.sign(c,x,y-100*Z,KhPosts.mark(v),d.t,Z)
    }
    if(song){const [x,y]=W2S(song.at.x*d.K,song.at.y*d.KY);KhPosts.ring(c,x,y-8*Z,Math.min(1,song.f),Z)}
  }
  // 地图上标出本图各据点的人。
  const sites=()=>(refuges[d.zone]||[]).map(n=>({...n,id:'post-'+n.post,n:n.name,mark:now().post?.id===n.post?KhPosts.mark(now()):''}));
  const friend=()=>s.friend;
  return {enter,tick,draw:folk.draw,ground,marks,info,go,talk,arrive,near:npcNear,target,lines:walking=>KhPosts.lines(CHAP,ch,walking),actions,tap,kill,prey,holding,quarry,hunting,below,strike,
    packs,passed,refuge,refresh,award,leveled,sites,guide,guided:()=>!s.muted,casted:()=>{s.tips.cast=1},revived:()=>{back=true;rest=0},companion:friend,busy,feed:()=>busy()?null:folk.feed(),stroll:at=>{stroll=at},
    residents:folk.residents,residentsAt:folk.residentsAt,animals:folk.animals}
};
