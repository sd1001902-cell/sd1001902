// 主线派到云上山街来的事。点任务栏或全自动，就自己起飞、过街口、上木栈、找人、打抢信的飞禽，做完一键回据点交差。
// 计数、跑不跑的开关和自动挑怪都在 posts.js，这里只管云上这张图里怎么走、找谁、怪窝放哪。
// 这段嵌在云上那份 QL 里（live/youdu.cjs），npc、speak、walkTo、passage、exits 都是那边现成的。
(()=>{
  // 名册里的像素按各幅底图算，换成云上的世界坐标。
  const ART={s13:[-3462,-661],street:[-2200,820],wharf:[780,820]};
  const spots=new Map();
  function at(a){
    const key=a.join();
    if(!spots.has(key)){const p=project(ART[a[0]][0]+a[1],ART[a[0]][1]+a[2]);spots.set(key,{id:a[0],...QGeo.snap(p.x,p.y)})}
    return spots.get(key)
  }
  const cloudy=j=>j.trip==='cloud',view=()=>Posts.view();
  const job=()=>{const v=view();return v.phase==='work'&&cloudy(v.at)?v.at:null};
  // 这一轮接的就是云上的事，做完还没交也算。
  const busy=()=>{const v=view();return ['work','turnin'].includes(v.phase)&&v.jobs.some(cloudy)};
  // 药花先从许婶手里接，再交给戚叔。以前寄过的，直接找戚叔说一声。
  const who=()=>{const j=job();return j?.k!=='look'?'':j.who==='post'&&!CloudRun.herbs?'aunt':j.who};
  const next=(from,to)=>[exits[from],upperPath[from]].find(g=>g?.to===to)||exits[from];
  const low=id=>id==='s10'||id==='s04',again=()=>{Posts.run=true};
  const foes=()=>{const j=job();return j&&j.k!=='look'?Posts.targets(j):[]};
  const nearest=(all,p)=>all.reduce((a,b)=>!a||near(b,p)<near(a,p)?b:a,null);
  const away=()=>{const j=job();return !!j&&(j.at[0]!==current().id||!G.auto&&j.k!=='look'&&near(aim(),G.player)>330)};
  // 眼下该往哪走。隔着街就指街口，隔着云海就指起飞的山口。
  function aim(){
    const j=job(),id=current().id;
    if(!j)return null;
    if(low(id))return {...QPts.s04,title:'起飞上云'};
    if(id!==j.at[0]){const g=next(id,j.at[0]);return {id,x:g.x,y:g.y,title:g.n}}
    if(j.k==='look'){const a=npc(who())||at(j.at);return {id,x:a.x,y:a.y,title:a.n||j.t}}
    const e=nearest(foes(),G.player);
    return e?{id,x:e.x,y:e.y,title:j.t,foe:e}:{...at(j.at),title:j.t}
  }
  async function descend(way){if(await Ridge.cross(way))Posts.go()}
  async function through(g){
    if(!reachable(g))return walkTo(g,again);
    cancel();khReleaseControls();
    if(await passage(g.to,g.u,g.v)===false)Posts.run=false
  }
  function go(){
    const j=job(),p=G.player,id=current().id;
    if(!j)return descend(busy()?'home':'');
    // 对话框开着时外面还在走，等玩家点掉再办下一件。
    if(current().passing||SCREEN==='ql')return;
    Posts.run=true;
    if(locked())return;
    if(low(id)){launch();if(!Flight.active)nav(QPts.s04,QPts.s04.n,34,again);return}
    if(id!==j.at[0])return through(next(id,j.at[0]));
    if(j.k==='look'){
      const a=npc(who());
      return a&&(reachable(a)?meet(a):walkTo(a,again))
    }
    const to=aim(),d=near(to,p);
    if(to.foe&&d<150&&QGeo.clear(p.x,p.y,to.x,to.y))return Posts.meet(to.foe);
    if(!to.foe&&d<90)return;
    nav(to,j.t,to.foe?115:40,()=>{Posts.meet(nearest(foes().filter(e=>near(e,G.player)<330),G.player));Posts.run=G.auto})
  }
  /* —— 说话办事 —— 全自动不弹对话框，事照样办。 */
  let heard='',quiet=false;
  function meet(a){quiet=G.auto;try{speak(a.id)}finally{quiet=false}}
  function mute(n,text,fn){
    if(!quiet)return false;
    toast(n+'：'+text.match(/^.*?[。！？]/)?.[0]);fn?.();status();save();spoke();return true
  }
  function spoke(){
    const id=heard,j=Posts.todo(view()).find(j=>cloudy(j)&&j.k==='look'&&j.who===id);heard='';
    if(j&&!(id==='post'&&CloudRun.herbs<2))Posts.tell(KhPosts.hit('youshan',CH,j.id))
  }
  // 家书由据点的人转交，上来就带在身上。以前送过的不重来。
  function gift(){
    if(CloudRun.letter||!job()||!view().jobs.some(j=>j.who==='sort'))return;
    CloudRun.letter=1;toast('老五的家书带在身上，交给分信人');save()
  }
  /* —— 抢信的飞禽 —— 只在接了这一轮、人又在那片雪坡上时才有。小的清完，领头的才落下来。 */
  function brood(j){
    const all=G.ridge.nests||(G.ridge.nests={});
    return all[j.id]||(all[j.id]=j.packs.map((a,seq)=>{
      const home=at(a),route=[home];
      for(let t=0;t<12&&route.length<3;t++){
        const r=(seq*5+t)*2.399963,q={x:home.x+Math.cos(r)*52,y:home.y+Math.sin(r)*52};
        if(QGeo.free(q.x,q.y,false,8)&&QGeo.clear(route.at(-1).x,route.at(-1).y,q.x,q.y)&&route.every(o=>near(o,q)>36))route.push(q)
      }
      return {id:home.id,type:j.mobs[seq%j.mobs.length],seq,home,route,range:78,passive:false,lv:j.lv,hurt:j.hurt,job:j.id}
    }))
  }
  function place(g,post,boss){
    const e=mkMob(g,post.type,post.lv,post.home.x,post.home.y,{spawnI:-1,pack:-1,hpK:boss?3:1,dmgK:FIELD_DMG*(boss?1.2:1)*(post.hurt||1)});
    Object.assign(e,{zoneId:post.id,mtype:post.type,wildPoint:post,aggro:post.range,hx:post.home.x,hy:post.home.y,patrol:1%post.route.length,laps:0,restUntil:g.t+(post.seq%4)*.2,face:PI});
    if(boss){e.elite=1;e.name=boss.name;e.postJob=boss.id}
    post.uid=e.id;post.due=0;post.grace=g.t+2;return e
  }
  function drop(g,e){
    g.units.splice(g.units.indexOf(e),1);delete g.byId[e.id];e.wildPoint.uid=0;
    for(const k of ['target','pick'])if(g.player[k]===e.id)g.player[k]=0
  }
  function stock(g){
    const p=g.player,here=current().id,jobs=Posts.todo(view()).filter(j=>cloudy(j)&&j.k!=='look'&&j.at[0]===here);
    for(const e of g.units.filter(e=>e.wildPoint&&e.alive&&!e.combat&&!jobs.some(j=>j.id===e.wildPoint.job))){
      if(near(e,p)>340)drop(g,e);else e.wildPoint.passive=true
    }
    const kills=jobs.filter(j=>j.k==='kill');
    for(const j of kills)for(const post of brood(j)){
      if(g.byId[post.uid]?.alive)continue;
      if(post.uid&&!post.due)post.due=g.t+9+post.seq%4;
      if(g.t<(post.due||0)||post.uid&&near(p,post.home)<70)continue;
      place(g,post)
    }
    if(!kills.length)for(const j of jobs){
      if(g.units.some(e=>e.postJob===j.id&&e.alive))continue;
      let home=at(j.at);
      if(near(home,p)<130){const r=near(home,p)||1;home=QGeo.snap(p.x+(home.x-p.x||1)/r*170,p.y+(home.y-p.y)/r*120)}
      place(g,{id:here,type:j.mob,seq:1,home,route:[home],range:120,passive:false,lv:j.lv,hurt:j.hurt,job:j.id},j);
      toast(j.name+'落下来了')
    }
  }
  function begin(g){
    const w=g.ridge.wild,p=g.player,o=g.autoOpt,chosen=g.byId[g.input.target];
    if(!w)return;
    const war=g.units.some(e=>e.team===1&&e.alive&&(e.combat||e.reset));
    if(!war&&g.khBasic&&!g.auto&&p.alive&&chosen?.wildPoint&&chosen.alive&&near(p,chosen)<460&&QGeo.clear(p.x,p.y,chosen.x,chosen.y))engage(g,chosen,p);
    if(g.auto&&o){
      const want=Posts.hunt()||[];
      o.ax=p.x;o.ay=p.y;o.r=g.ridge.road||!want.length?0:600;o.mobs=want;
      for(const e of g.units)if(e.team===1&&!e.combat&&!want.includes(e.mob))e.fieldBlocked=g.t+.2
    }
    if(!p.alive||g.ridge.road||war)w.quiet=g.t+1.5
  }
  function tick(g,dt){
    const p=g.player,q=g.ridge;q.wild||(q.wild={check:0,quiet:g.t+2});
    if(!p.alive)return;
    gift();QWild.tick(g,dt);Posts.tick(g,dt);
    if(g!==G)return;
    const u=q.ally;
    if(u&&!u.alive&&g.calm>4)Object.assign(u,{x:p.x,px:p.x,y:p.y,py:p.y,hp:u.hpMax,alive:true,buffs:[],act:''});
    if(g.tick%5===0)for(const e of g.units.filter(e=>e.team===1&&!e.alive&&e.deadT>8)){g.units.splice(g.units.indexOf(e),1);delete g.byId[e.id]}
  }
  function events(g){for(const e of g.ev.slice())if(e.k==='kill'&&e.ridgeVictim){const u=g.byId[e.ridgeVictim];if(u)Posts.kill(u)}}
  // 倒下后回到最近的街口，那里没有怪。
  function down(g){
    Posts.down();
    const id=current().id,p=g.player,all=[...g.units.filter(e=>e.team===1&&e.alive),...Object.values(g.ridge.nests||{}).flat().map(o=>o.home)];
    const doors=[...Object.values(exits),...Object.values(upperPath)].filter(a=>a.to===id).map(a=>project(a.u,a.v));
    const o=nearest(doors.filter(d=>all.every(e=>near(e,d)>170)),p)||nearest(doors,p)||{x:p.x,y:p.y};
    g.camp=[o.x,o.y-70]
  }
  /* —— 天上 —— 照任务走时飞到接篮台自己落下。全自动松手两秒接着跟风。 */
  let rest=0;
  function air(a,dt){
    if(!Posts.run||a.brake||a.auto||!busy()||Math.hypot(G.input.mx,G.input.my)>.06){rest=0;return}
    if(a.aim.id==='s13'&&near(a.aim,G.player)<a.aim.r&&(!a.steer||G.auto)&&Flight.canLand)return Flight.touchDown();
    if(G.auto&&(rest+=dt)>2){rest=0;Flight.follow()}
  }
  /* —— 任务栏 —— */
  const lines=()=>KhPosts.lines('youshan',CH,current().road&&current().then?'赶路':'');
  function track(row){
    sfx('click');
    const v=view(),id=v.jobs.some(j=>j.id===row.id)?row.id:'';
    if(current().road&&current().then&&(!id||v.at?.id===id)){Posts.halt();status();return}
    KhPosts.here().go(id)
  }
  const done=()=>view().phase==='turnin'&&busy()?{s:'回去交差',fn:go}:null;
  return {go,aim,who,away,begin,tick,stock,events,down,air,lines,track,done,mute,spoke,hear(id){heard=id},idle:(g,e)=>roam(g,e),get busy(){return busy()}}
})()||null
