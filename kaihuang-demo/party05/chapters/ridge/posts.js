// 幽都山、涿鹿之野的据点任务。进度、奖励和窗口在 chapters/posts/core.js，这里管摆人、摆怪、带路、采集和自动战斗挑怪。
// 名册里的坐标是 [地点号, x, y]（底图像素），两章同一套写法。
// 任务带 trip 的要去特色地方：fly 滑翔过去才算，cloud 在云上山街里做（那边怎么走、怎么算见 sky.js）。
const Posts=(()=>{
  const CHAP={s:'youshan',g:'zhuolu'};
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  // 云上山街也算幽都山的地界，那边的地名不按编号起头。
  const aloft=()=>!!G?.ridge?.cloud,here=j=>j.trip!=='cloud';
  const land=()=>aloft()?'s':G?.ridge?.id[0],chap=()=>CHAP[land()],host=()=>HOST[land()];
  const spots=new Map();
  // 名册坐标换成能站人的世界坐标。
  function at(a){
    const key=a.join();let p=spots.get(key);
    if(!p)spots.set(key,p={id:a[0],...QL.smooth(...a)});
    return p
  }
  // 眼下算在哪种特色地方：化身算一种。名册里写了 trip 的，对上了才算数。
  const trip=()=>aloft()?'cloud':Beast.form;
  let seen={};
  // 每帧要问很多次，进度没变就用上次的。
  function view(){
    const k=chap(),s=KhPosts.state(k,CH),mark=[CH.id,k,s.i,s.w,s.on,s.at,CH.lv,trip(),Object.values(s.n)].join();
    if(seen.mark!==mark||seen.ch!==CH)seen={mark,ch:CH,v:KhPosts.view(k,CH)};
    return seen.v
  }
  const todo=v=>v.phase==='work'?v.jobs.filter(j=>!j.ok):[];
  const list=k=>KhPosts.chain(CHAP[k],CH);
  // 区域地图上写的等级：据点写它那一段，别处按那里的怪窝。名册没用到的地方照地图数据。
  let ranks={};
  function rank(id){
    const key=id[0]+CH.fac;
    if(ranks.key!==key){
      const seen={},post={};
      for(const p of list(id[0])){
        post[p.npc.at[0]]=p.lv;
        for(const j of p.waves.flatMap(w=>w.jobs).filter(here))for(const a of j.packs||[j.at]){const q=at(a);(seen[QNear(q.x,q.y).id]??=[]).push(j.lv)}
      }
      ranks={key,seen,post}
    }
    const lv=ranks.post[id]||ranks.seen[id]||[QPts[id].lv],a=Math.floor(Math.min(...lv)),b=Math.floor(Math.max(...lv));
    return a===b?a:a+'–'+b
  }
  /* —— 摆人 —— */
  const people=()=>list(land()).map(p=>({...p.npc,post:p.id}));
  const guide=()=>{const v=view();return v.post&&G.npcs.find(n=>n.post===v.post.id)};
  // 沿途点缀的怪让开据点人物、怪窝、精英和采集点。
  function keep(k){
    const out=[];
    for(const p of list(k)){
      out.push({...at(p.npc.at),r:520});
      for(const j of p.waves.flatMap(w=>w.jobs).filter(here)){
        if(j.k==='kill')for(const q of nest(j))out.push({...q,r:135});
        else if(j.k==='boss')out.push({...at(j.at),r:230});
        else if(j.k==='pick')for(const q of plants(j))out.push({...q,r:80})
      }
    }
    return out
  }
  /* —— 怪窝 —— 名册没写出生点时，在 at 四周的空地上撒开 */
  function around(a,n,step){
    const c=at(a),out=[];
    for(let i=0;i<260&&out.length<n;i++){
      const r=step*.62*Math.sqrt(i+.6),t=i*2.399963,q={x:c.x+Math.cos(t)*r,y:c.y+Math.sin(t)*r*.86};
      if(QGeo.free(q.x,q.y,false,8)&&out.every(o=>gap(o,q)>step)&&QGeo.path(c.x,c.y,q.x,q.y).length)out.push({id:a[0],...q})
    }
    return out
  }
  const nest=j=>j.packs?.length?j.packs.map(at):around(j.at,7,125);
  const plants=j=>j.spots?.length?j.spots.map(at):around(j.at,j.n+2,95);
  function brood(j){
    const all=G.ridge.nests||(G.ridge.nests={});
    return all[j.id]||(all[j.id]=nest(j).map((home,i)=>{
      const route=[home];
      for(let t=0;t<14&&route.length<3;t++){
        const a=(i*5+t)*2.399963,q={x:home.x+Math.cos(a)*62,y:home.y+Math.sin(a)*62};
        if(QGeo.free(q.x,q.y,false,8)&&QGeo.clear(route.at(-1).x,route.at(-1).y,q.x,q.y)&&route.every(o=>gap(o,q)>40))route.push(q)
      }
      return {id:home.id,type:j.mobs[i%j.mobs.length],seq:i,home,end:route[1]||home,route,range:100,passive:false,lv:j.lv,hurt:j.hurt,hp:j.hp,mood:j.mood,job:j.id}
    }))
  }
  // 眼前这一轮的怪窝全在。别处据点各留一窝，路过也不空。
  function packs(){
    const q=G.ridge,s=KhPosts.state(chap(),CH),all=list(land()),key=s.i+'/'+s.w;
    if(q.packKey===key)return q.packs;
    const out=(all[s.i]?.waves[s.w].jobs||[]).filter(j=>j.k==='kill'&&here(j)).flatMap(brood);
    all.forEach((p,i)=>{
      if(i===s.i)return;
      const j=p.waves.flatMap(w=>w.jobs).find(j=>j.k==='kill');
      if(j)for(const o of brood(j))if(out.every(b=>gap(b.home,o.home)>115))out.push(o)
    });
    q.packKey=key;return q.packs=out
  }
  // 精英接了任务才来，做完就走。倒下或走远了，回来还在。
  // 同一处的小怪没清完，任务精英先不主动扑人。
  function elite(g){
    const jobs=todo(view()).filter(j=>j.k==='boss'&&here(j)),p=g.player;
    for(const e of g.units.filter(e=>e.postJob&&e.alive&&!e.combat))
      if(!jobs.some(j=>j.id===e.postJob)||gap(e,p)>2100)QWild.drop(g,e);
    for(const j of jobs){
      const home=at(j.at),e0=g.units.find(e=>e.postJob===j.id&&e.alive);
      const calm=todo(view()).some(o=>o.k==='kill'&&brood(o).some(b=>gap(b.home,home)<700));
      if(e0){e0.wildPoint.passive=calm;continue}
      if(gap(home,p)>1500||g.ridge.late?.[j.id]>g.t)continue;
      const e=QWild.place(g,{id:home.id,type:j.mob,seq:1,home,end:home,route:[home],range:120,passive:calm,lv:j.lv,hurt:j.hurt,hp:j.hp,boss:j});
      e.postJob=j.id
    }
  }
  const crowded=(type,p)=>view().jobs.filter(here).some(j=>j.k==='boss'?j.mob===type:j.k==='kill'&&brood(j).some(b=>gap(b.home,p)<700));
  /* —— 计数 —— */
  function tell(r,name){
    if(!r)return;
    falls=0;KhPosts.tick(r,name);
    if(r.full)sfx('quest');
    Ridge.QL.status();Ridge.QL.save()
  }
  function kill(u){
    const now=trip(),j=todo(view()).find(j=>Beast.forms[j.trip]&&j.trip!==now&&(u.postJob?j.id===u.postJob:j.k==='kill'&&j.mobs.includes(u.mob)));
    // 没变身打倒的不算。精英过半分钟再来。
    if(j){Beast.remind(j.trip);if(u.postJob)(G.ridge.late??={})[j.id]=G.t+30;return}
    if(u.postJob)tell(KhPosts.hit(chap(),CH,u.postJob));else tell(KhPosts.kill(chap(),CH,u.mob,now),u.name)
  }
  // 自动战斗该挑的怪。空表是先别动手，null 是照旧。
  function hunt(){
    const v=view();
    if(v.phase==='turnin')return [];
    if(v.phase!=='work')return null;
    if(!seen.prey)seen.prey=[KhPosts.prey(chap(),CH)||(v.jobs.some(j=>j.k==='dungeon')?null:[])];
    const want=seen.prey[0];
    if(!run&&!Beast.asks())return want?.length?want:null;      // 该变身还没变的，先不碰
    // 照任务走的时候一次只办一件：眼下是采集、探路或找精英，就不去招惹旁边的怪。
    return want&&v.at.k!=='kill'?[]:want
  }
  /* —— 采集和探路 —— */
  function nodes(j){
    const q=G.ridge,all=q.plants||(q.plants={});
    return all[j.id]||(all[j.id]=plants(j).map(p=>({...p,job:j,till:0})))
  }
  const ripe=()=>aloft()?[]:todo(view()).filter(j=>j.k==='pick').flatMap(nodes).filter(n=>n.till<=G.t);
  const REACH=46,LOOK=66;
  function gather(g,dt){
    const p=g.player,q=g.ridge,still=!q.road&&!p.dash&&Math.hypot(g.input.mx,g.input.my)<.06&&!(p.stun>0)&&!Ridge.QL.locked();
    const n=still&&(q.pick&&q.pick.n.till<=g.t&&gap(q.pick.n,p)<REACH?q.pick.n:ripe().filter(n=>gap(n,p)<REACH).sort((a,b)=>gap(a,p)-gap(b,p))[0]);
    if(!n){q.pick=null;return}
    if(q.pick?.n!==n){q.pick={n,t:0};p.face=Math.atan2(n.y-p.y,n.x-p.x)}
    if((q.pick.t+=dt)<1)return;
    n.till=g.t+30;q.pick=null;sfx('click');
    tell(KhPosts.hit(chap(),CH,n.job.id))
  }
  /* —— 带路 —— run 记着「正照任务走」：点任务栏、接下任务、开全自动后开始，推摇杆就停。
     全自动里推摇杆只是暂时接手，松手三秒接着走。autoOn 这次全自动已经带过了，held 推开前正在走，hand 几时还手。 */
  // mine 是带路替玩家锁的那只，和玩家亲手点的分开。
  let run=false,wait=0,falls=0,mine=0,held=false,hand=0,autoOn=false,lastG=null;
  const walk=(...a)=>{if(!QL.nav(...a))run=false};
  const nearest=(all,p)=>all.reduce((a,b)=>!a||gap(b,p)<gap(a,p)?b:a,null);
  const targets=j=>G.units.filter(e=>e.team===1&&e.alive&&!e.reset&&(j.k==='boss'?e.postJob===j.id:e.wildPoint&&!e.elite&&j.mobs.includes(e.mob)));
  const gate=j=>{const id=Object.keys(QFerry.gates).find(id=>QFerry.gates[id]===j.dg);return {id,...QL.spawn(id)}};
  /* —— 滑翔 —— 走到起飞台挂翼，飞到地方落下才算。落错了就去最近的起飞台再飞。 */
  let stray='';
  const pad=j=>({...(stray===j.id?Flight.closest(G.player):at([j.from,...Flight.pads[j.from]])),title:'去起飞台'});
  // 给滑翔翼认方向。没有要飞的任务时返回空，照旧随便飞。
  function wing(){
    const v=view(),j=v.phase==='work'&&v.at.trip==='fly'?v.at:null;
    return j&&{...at(j.at),label:j.t.replace(/^滑翔[到回]/,''),r:200,quest:j.id}
  }
  function landed(a){
    const p=G.player,j=todo(view()).filter(j=>j.trip==='fly').sort((a,b)=>gap(at(a.at),p)-gap(at(b.at),p))[0];
    if(!j)return false;
    const to=at(j.at),d=gap(to,p);wait=G.t+.8;
    if(d<200&&(a.flown||gap(a,to)<260)){stray='';tell(KhPosts.hit(chap(),CH,j.id));return true}
    if(!a.flown||view().at?.id!==j.id)return false;
    stray=j.id;toast('离落点还差'+Math.round(d/10)+'米，点任务栏再飞一次');return true
  }
  /* —— 上云 —— 离冰镜湖近就去坐信篮，离得远由据点的人送上去。 */
  function stairs(v){
    const n={...at(v.post.npc.at),title:'找'+v.post.npc.name+'送上云'},b={...at(['s10',678,259]),title:'坐信篮上云'};
    return gap(b,G.player)<gap(n,G.player)?b:n
  }
  async function rise(){if(QL.locked())return toast('脱战后再上云');if(!await Ridge.cross('quest'))run=false}
  // 当前目标的位置，给指向和地图用。
  function aim(){
    const v=view(),p=G.player;
    if(v.phase==='end')return null;
    if(v.phase!=='work')return {...at(v.post.npc.at),title:'找'+v.post.npc.name};
    const j=v.at;let to;
    if(j.trip==='cloud')return stairs(v);
    if(j.trip==='fly')return pad(j);
    if(j.k==='dungeon')to=gate(j);
    else if(j.k==='pick')to=nearest(ripe().filter(n=>n.job.id===j.id),p)||at(j.at);
    else if(j.k==='kill'||j.k==='boss'){
      const e=nearest(targets(j).filter(e=>gap(e,p)<1300),p);
      to=e||(j.k==='boss'?at(j.at):nearest(brood(j).map(b=>b.home),p));
      if(e)return {id:e.zoneId,x:e.x,y:e.y,title:j.t,foe:e}
    }else to=at(j.at);
    return {id:to.id,x:to.x,y:to.y,title:j.t}
  }
  // 走到怪跟前：点上它，基础自动会接着上前。
  function meet(e){
    if(!e?.alive||e.reset)return;
    const p=G.player;p.target=e.id;HUD.lastPick=e.id;
    if(G.khBasic&&!G.auto&&!e.combat)G.input.target=e.id
  }
  function go(id){
    if(!host()||!G.player.alive)return;
    if(Ridge.Flight.active)return toast('先降落');
    if(id)KhPosts.focus(chap(),CH,id);
    if(aloft())return Ridge.QL.quest.go();
    const v=view();
    if(v.phase==='end')return KhPosts.leap(CH);
    run=true;wait=G.t+.8;
    if(v.phase!=='work'){
      if(near())return talk();
      return walk(at(v.post.npc.at),v.post.npc.name,44,talk)
    }
    const j=v.at,to=aim(),d=gap(to,G.player);
    if(j.trip==='cloud')return d<100?rise():walk(to,to.title,50,rise);
    if(j.trip==='fly')return d>70?walk(to,j.t,30,QL.launch):QL.launch();
    if(j.k==='kill'||j.k==='boss'){
      if(to.foe&&d<150&&QGeo.clear(G.player.x,G.player.y,to.x,to.y))return meet(to.foe);
      if(!to.foe&&d<130)return QL.status();      // 站在怪窝里等它们回来
      return walk(to,j.t,to.foe?115:60,()=>{const e=nearest(targets(j).filter(e=>gap(e,G.player)<330),G.player);meet(e);if(!G.auto)run=false})
    }
    if(j.k==='dungeon'){
      if(d<120)return toast('点「进入'+DUNGEON[j.dg].n+'」');
      return walk(to,j.t,60,()=>{run=false;QL.status()})
    }
    if(d<(j.k==='pick'?REACH-14:LOOK-14))return;
    walk(to,j.t,j.k==='pick'?22:30,()=>{})
  }
  // 照任务走的时候接着办下一件。全自动连打怪、回去交差也接着走；别的模式只连着采集和探路。
  // 数满了、换了下一项，替他锁的那只就松开。不松的话自动战斗要打它、带路要去下一处，人会两头来回跑。
  function loosen(){
    const p=G.player;
    if(!mine)return;
    if(p.pick!==mine||!G.byId[mine]?.alive){mine=0;return}
    const v=view();
    if(v.phase==='work'&&['kill','boss'].includes(v.at.k)&&targets(v.at).some(e=>e.id===mine))return;
    if(p.target===mine&&!G.byId[mine].combat)p.target=0;
    p.pick=mine=0
  }
  function drive(g){
    loosen();
    if(wait>g.t+6)wait=g.t;      // 上云、下山会换一座钟
    if(!run||g.t<wait||g.ridge.road||g.ridge.pick||Ridge.QL.locked()||g.pdead>0)return;
    wait=g.t+.5;
    const v=view(),p=g.player,own=g.byId[p.pick];
    // 玩家亲手点的怪先打完。
    if(g.auto&&p.pick!==mine&&own?.alive&&own.team===1&&!own.reset&&gap(own,p)<900)return;
    if(v.phase==='turnin')return g.auto?(wait=g.t+1.2,go()):void(run=false);
    if(v.phase!=='work')return void(run=false);
    const j=v.at;
    if(j.trip==='cloud'&&(!aloft()||Ridge.QL.quest.away()))return go();
    if(j.k==='kill'||j.k==='boss'){
      if(!g.auto)return void(run=false);
      if(p.hp<p.hpMax*.85)return;
      const e=nearest(targets(j),p);
      // 人卡在石角里就别等怪过来，走 go() 脱困。
      const geo=Ridge.QGeo,caught=e&&!geo.landing(p.x,p.y)&&!geo.path(p.x,p.y,e.x,e.y).length;
      if(e&&!caught&&gap(e,p)<(j.k==='boss'?430:560)){if(j.k==='boss'||e.lv>p.lv+2)p.pick=mine=e.id;return}      // 自动战斗自己不碰精英和高出两级的
    }else if(j.k==='dungeon')return void(run=false);
    go()
  }
  function near(){const n=on()&&!aloft()&&guide();return !!n&&gap(n,G.player)<96}
  const on=()=>!!CH&&!!G?.ridge;
  const talk=()=>{const h=host();return h?KhPosts.talk(h):false};
  function halt(){run=false;Ridge.QL.cancel()}
  // 换了地图、自己在云上逛、正在滑翔的时候不拽人。
  function resume(g){
    if(lastG!==g){lastG=g;autoOn=g.auto;held=false}
    if(!g.auto)autoOn=held=false;
    if(Math.hypot(g.input.mx,g.input.my)>.05){held=held||run;run=false;hand=g.t+3;return}
    if(!g.auto||run||autoOn&&!(held&&g.t>=hand)||aloft()||Flight.active||Ridge.QL.locked())return;
    autoOn=true;held=false;
    const v=view();if(v.phase==='offer'||v.phase==='turnin'||v.phase==='work'&&v.at.k!=='dungeon')go()
  }
  function tick(g,dt){
    resume(g);
    for(const j of todo(view()))if(j.k==='look'&&!j.trip&&gap(at(j.at),g.player)<LOOK)tell(KhPosts.hit(chap(),CH,j.id));
    gather(g,dt);if(!aloft())Beast.serve(g);
    if(g.tick%6===0)drive(g)
  }
  // 倒下后回到当前据点的人身边，那里没有怪。本章做完了就近找一处三百步内没有怪的落脚点。
  function haven(){
    const v=view(),p=G.player;
    if(v.post){const n=at(v.post.npc.at);return QGeo.snap(n.x+52,n.y+44)}
    const w=G.ridge.wild,foes=[...G.units.filter(e=>e.team===1&&e.alive),...w.posts.map(o=>o.home),...(w.packs||[]).map(o=>o.home)];
    const open=[...QAll.map(a=>QL.spawn(a.id)),...list(land()).map(o=>at(o.npc.at))].filter(o=>foes.every(e=>gap(e,o)>300));
    return nearest(open,p)||at(list(land()).at(-1).npc.at)
  }
  // 全自动歇好了自己接着去。中间一点进展都没有又连倒三次，就停下让玩家自己来。
  function down(){
    mine=0;
    if(G.auto&&view().phase==='work')run=true;
    if(++falls>=3){if(run)toast('连倒了三次，换身装备或喊个同伴再来');run=false;falls=0}
    wait=G.t+5
  }
  /* —— 画 —— */
  const shown=(x,y)=>x>-60&&x<LW+60&&y>-40&&y<LH+90;
  function floor(c){
    for(const n of ripe()){
      const [x,y]=W2S(n.x,n.y);if(shown(x,y))KhPosts.thing(c,x,y,n.job.icon,NOW,VIEW.z*1.25)
    }
  }
  function over(c){
    const n=guide(),k=KhPosts.mark(view());
    if(n&&k){const [x,y]=W2S(n.x,n.y);if(shown(x,y))KhPosts.sign(c,x,y-88*VIEW.z,k,NOW,Math.max(.8,VIEW.z))}
    const q=G.ridge.pick;
    if(q){const [x,y]=W2S(G.player.x,G.player.y);KhPosts.ring(c,x,y-96*VIEW.z,Math.min(1,q.t),VIEW.z)}
  }
  // 手指点中的据点人物或采集物。
  function touch(p){
    const n=guide();
    if(n){const [x,y]=W2S(n.x,n.y);if(Math.abs(p.x-x)<30&&p.y>y-104*VIEW.z&&p.y<y+14)return {npc:n}}
    let hit=null,best=30;
    for(const a of ripe()){const [x,y]=W2S(a.x,a.y),d=Math.hypot(p.x-x,p.y-y+6);if(d<best){best=d;hit={node:a}}}
    return hit
  }
  function reach(t){
    if(t.npc){run=true;return near()?talk():walk(t.npc,view().post.npc.name,44,talk)}
    KhPosts.focus(chap(),CH,t.node.job.id);
    if(gap(t.node,G.player)>REACH-14)walk(t.node,t.node.job.thing||t.node.job.t,22,()=>{})
  }
  const HOST={};
  for(const k in CHAP)KhPosts.attach(CHAP[k],HOST[k]={
    on:()=>on()&&land()===k,trip:j=>j.trip===trip(),go,near,talk,stop:halt,save:()=>Ridge.QL.save(),after(){falls=0;Ridge.QL.status()}
  });
  return {view,people,keep,packs,elite,crowded,kill,hunt,aim,go,halt,near,talk,guide,tick,down,haven,rank,floor,over,touch,reach,targets,chap,host,at,brood,nodes,tell,todo,meet,wing,landed,
    get run(){return run},set run(on){run=on;wait=G.t+.6},leave(){run=false;mine=0;seen={};stray=''}}
})();
