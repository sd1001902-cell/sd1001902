// 野怪走原有战斗、点击选敌和受击流程。鹿群、家畜等仍由 Beast 驱动。
// 两种来源：posts 是沿途的点缀，第四列为近身警戒半径，缺省时只在受到攻击后还击；
// 据点任务的怪窝和精英由 Posts（posts.js）按名册给出。都只在玩家附近一两个地点里生成，走远就收掉。
// 灰耳、雷兕是涿鹿自己的精英，脚本载入时就登记，名册随时能点名。沿用野外单位的属性和技能处理。
MOB.huier={...MOB.wolf,n:'灰耳',elite:1,art:['dy','heju',1.55],hp:12100,dmg:176,iv:1.65,r:20,spd:150,
  abil:[{k:'line',n:'飞扑',wind:1.2,len:295,w:62,dmg:370,first:1.2,cd:9},
        {k:'line',n:'回扑',wind:1.05,len:298,w:65,dmg:415,first:3.8,cd:9}]};
MOB.leisi={n:'雷兕',elite:1,art:['dyb','xiqu',.84],hp:14600,dmg:190,iv:1.9,r:32,spd:121,aggro:155,
  abil:[{k:'line',n:'奔雷冲',wind:1.45,len:356,w:72,dmg:475,first:1.6,cd:10},
        {k:'circleT',n:'落雷',cnt:2,self:1,r:73,delay:1.42,dmg:404,first:4.4,cd:10}]};
const QWild=(()=>{
  const posts={
    s01:[['xuanhu',661,209],['ershu',355,303],['ershu',542,301]],
    s02:[['ershu',168,266],['xuanhu',624,169],['min',345,277]],
    s03:[['min',387,122],['ershu',321,288]],
    s04:[['xuanhu',225,158],['ershu',495,161],['xuanhu',633,254]],
    s05:[['xuanhu',322,165],['ershu',226,253],['xuanhu',587,240],['min',441,302]],
    s06:[['ershu',201,160],['min',665,169]],
    s07:[['chishu',642,251],['chishu',203,156],['yiji',596,160],['chishu',315,279]],
    s08:[['ershu',161,224],['ershu',543,284]],
    s09:[['min',218,164],['ershu',632,202]],
    s10:[['min',542,142],['xuanhu',200,243],['ershu',338,295]],
    s11:[['jiaochong',300,164],['fengzi',586,163],['fengzi',184,236],['jiaochong',339,292]],
    s12:[['jiaochong',569,235],['fengzi',651,151],['jiaochong',208,213],['fengzi',289,296]],
    s13:[['ershu',161,242],['min',630,271]],
    s14:[['xuanbao',586,160],['xuanbao',274,158],['xuanhu',533,293],['qique',390,112]],
    s15:[['qique',648,161],['min',153,124]],
    s16:[['min',208,160],['qique',638,165]],
    s17:[['ershu',168,226],['ershu',660,229]],
    s18:[['qique',299,127],['xuanhu',606,268]],
    g01:[['wolf',737,167],['cihao',485,53],['jiajiao',54,311]],
    g02:[['cihao',637,160],['chimeng',465,305]],
    g03:[['silou',352,297],['wolf',645,264],['cihao',457,105]],
    g04:[['chebing',577,230],['cihao',214,241],['wolf',389,295],['jiajiao',670,166]],
    g05:[['wolf',617,166],['cihao',461,105],['chimeng',464,300]],
    g06:[['cihao',590,258],['wolf',206,240],['haozhu',347,294]],
    g07:[['wolf',602,164],['wolf',292,277],['haozhu',384,110],['silou',542,298]],
    g08:[['wolf',569,184],['cihao',375,301],['jiajiao',356,123],['chimeng',195,196]],
    g09:[['wolf',232,202],['chimeng',514,292],['cihao',345,138]],
    g10:[['wolf',534,187],['wolf',168,92],['cihao',124,255],['haozhu',323,342]],
    g11:[['cihao',898,69],['chimeng',111,342]],
    g12:[['jiajiao',224,269],['cihao',530,225]],
    g13:[['silou',452,104],['haozhu',319,303],['toujufu',621,222]],
    g14:[['toujufu',215,231],['chimeng',497,293],['cihao',327,149]],
    g15:[['chebing',579,184],['wolf',319,271],['silou',472,101]],
    g16:[['jiajiao',260,290],['chimeng',632,254],['silou',363,109]],
    g17:[['wolf',589,294],['haozhu',355,130],['silou',158,247],['chebing',537,128]],
    g18:[['cihao',401,297],['chimeng',661,248]]
  };
  // 走近 100 以内就主动动手，和青岚泽一样。原来多半的怪不打就不理人，用户 2026-12-31 当成毛病提出来，改掉。
  const SIGHT=100;
  const camps=new Set(['s01','s03','s08','s09','s13','s16','s17','s18','g01','g02','g11','g12','g16','g18']);
  const snowTrail=['ershu','xuanhu','qique','min','xuanhu','xuanbao'];
  const plainTrail=['wolf','cihao','chimeng','haozhu','jiajiao','chebing','silou'];
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const angle=i=>i*2.399963229728653;
  const offset=(p,r,a)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
  const visible=(a,b)=>QGeo.clear(a.x,a.y,b.x,b.y);
  const clear=p=>QGeo.free(p.x,p.y,false,6);
  const pixel=(id,p)=>[432+(p.x-QPts[id].x)*.85,200+(p.y-QPts[id].y)*.527];

  // 路线按地形预先计算一次，回到同一片地图时只重新分配战斗单位。
  const layouts=new Map();
  function layout(g){
    const k=g.ridge.id[0];
    if(layouts.has(k))return layouts.get(k);
    // 据点人物、怪窝、精英和采集点周围不放点缀。矿点草药点也让开，免得巡逻的怪挡着采。
    const result=[],safe=Posts.keep(k);
    for(const n of khEco.nodes(g))safe.push({x:n.x+n.dx,y:n.y+n.dy+20,r:136});
    for(const a of QAll){
      safe.push({...QXY(a.id,432,208),r:146});
      for(const [x,y,,job] of a.units)if(job)safe.push({...QXY(a.id,x,y),r:101});
      if(Flight.pads[a.id]){
        safe.push({...QXY(a.id,...Flight.pads[a.id]),r:105});
        // 飞行任务可在整片落地区降落，中央瞄准点预留给刚着地的队伍。
        for(const target of Flight.targets(a.id))safe.push({x:target.x,y:target.y,r:96});
      }
    }
    function add(id,type,p,road=false){
      const seq=result.length;
      const local=safe.filter(s=>distance(p,s)<520);
      const others=result.filter(s=>distance(p,s.home)<450);
      const usable=q=>clear(q)&&local.every(s=>distance(s,q)>=s.r)&&QNear(q.x,q.y).id===id;
      const free=q=>usable(q)&&others.every(s=>distance(q,s.home)>128&&distance(q,s.end)>108);
      let home=p;
      if(!free(home)){
        if(road)return;
        home=null;
        for(let i=0;i<120;i++){
          const h=offset(p,16+Math.floor(i/12)*14,angle(i+seq));
          const [x,y]=pixel(id,h);
          if(x<120||x>685||y<98||y>324||!free(h))continue;
          home=h;break;
        }
      }
      if(!home)return;
      let end=home;
      for(let j=0;j<42;j++){
        const b=offset(home,104-Math.floor(j/7)*13,angle(seq+j));
        if(!road){
          const [x,y]=pixel(id,b);
          if(x<125||x>679||y<100||y>324)continue;
        }
        const mid={x:(home.x+b.x)*.5,y:(home.y+b.y)*.5};
        if(!usable(b)||!usable(mid)||!visible(home,b))continue;
        if(others.some(s=>distance(s.home,b)<102||distance(s.end,b)<100))continue;
        end=b;break;
      }
      // 从侧面绕回窝点，路线和去程都要避开角色出生区和任务站位。
      const route=[home];
      if(end!==home){
        route.push(end);
        const heading=Math.atan2(end.y-home.y,end.x-home.x);
        for(let j=0;j<16;j++){
          const q=offset(home,96-(j>>2)*12,heading+((j+seq)%2?1:-1)*(1.12+(j%4)*.29));
          const [x,y]=pixel(id,q);
          if(!road&&(x<125||x>679||y<100||y>324))continue;
          if(!usable(q)||!visible(home,q)||!visible(end,q))continue;
          if(others.some(s=>distance(s.home,q)<90||distance(s.end,q)<90))continue;
          if(local.some(s=>[home,end].some(v=>{
            const dx=v.x-q.x,dy=v.y-q.y;
            const k=Math.max(0,Math.min(1,((s.x-q.x)*dx+(s.y-q.y)*dy)/(dx*dx+dy*dy||1)));
            return Math.hypot(q.x+dx*k-s.x,q.y+dy*k-s.y)<s.r;
          })))continue;
          route.push(q);break;
        }
      }
      result.push({id,type,seq,home,end,route,range:SIGHT,passive:false,road});
    }
    for(const a of QAll){
      for(const [type,x,y] of posts[a.id])add(a.id,type,QXY(a.id,x,y));
    }
    // 两片地图的驿道通常超过一屏。只在路肩布点，接近村口时自然收疏。
    const seen=new Set(),list=k==='s'?snowTrail:plainTrail;
    const lanes=QLand.select(k).lanes;
    for(const line of lanes.values())for(const v of line){
      if(seen.has(v))continue;
      seen.add(v);
      const a={x:v.u/.85,y:v.v/.527},n=QNear(a.x,a.y);
      if(distance(a,n)<655||distance(a,n)>1800)continue;
      const p=offset(a,126,v.angle+(v.r<0?-1:1)*Math.PI/2);
      if(!clear(p)||distance(p,n)<595||!visible(a,p))continue;
      if(result.some(s=>distance(s.home,p)<(s.road?556:318)))continue;
      add(n.id,list[result.length%list.length],p,true);
    }
    layouts.set(k,result);
    return result;
  }

  const NEAR=1500,FAR=2100;
  function place(g,post,from=post.home){
    const e=QL.enemy(post.id,post.type,from,post);
    e.aggro=post.range;e.wildPoint=post;
    e.hx=post.home.x;e.hy=post.home.y;
    e.patrol=from===post.end?0:1%post.route.length;e.laps=0;
    e.restUntil=g.t+(post.seq%4)*.11;
    e.face=Math.atan2(post.route[e.patrol].y-from.y,post.route[e.patrol].x-from.x);
    // 刚打完站在原地时，新刷出的同一只怪不会立即缠住玩家。
    post.waitForMove=post.uid&&!post.passive&&distance(g.player,post.home)<200?
      {x:g.player.x,y:g.player.y}:null;
    post.uid=e.id;post.due=0;post.grace=g.t+2.4;
    return e;
  }
  function drop(g,e){
    const i=g.units.indexOf(e);if(i>=0)g.units.splice(i,1);
    if(e.wildPoint)e.wildPoint.uid=e.wildPoint.due=0;
    delete g.byId[e.id];
    for(const k of ['target','pick'])if(g.player[k]===e.id)g.player[k]=0;
  }
  function spawn(g){
    g.ridge.wild={posts:layout(g).map(p=>({...p})),check:0,quiet:g.t+2.4};
    stock(g,true);
  }
  // 怪窝换了一轮，旧的那窝等玩家看不见再收，正在打的不动。
  function stock(g,first=false){
    const w=g.ridge.wild,p=g.player,packs=Posts.packs();
    if(w.packs!==packs){
      const keep=new Set(packs);
      w.old=(w.old||[]).concat(w.packs||[]).filter(q=>!keep.has(q)&&g.byId[q.uid]?.alive);
      w.packs=packs;
    }
    if(w.old?.length)w.old=w.old.filter(q=>{
      const e=g.byId[q.uid];
      if(!e?.alive)return false;
      if(e.combat||distance(e,p)<760)return true;
      drop(g,e);return false
    });
    for(const list of [packs,w.posts])for(const post of list){
      const e=g.byId[post.uid],d=distance(p,post.home);
      if(e?.alive){
        if(d>FAR&&!e.combat)drop(g,e);
        continue;
      }
      if(post.uid&&!post.due)post.due=g.t+15+post.seq%6;
      if(d>NEAR)continue;
      if(post.due&&g.t<post.due)continue;
      let from=post.home;
      if(!first){
        if(d<116&&distance(p,post.end)>d)from=post.end;
        const clearance=!post.due||g.t-post.due<5?64:32;
        if(distance(p,from)<clearance||g.units.some(u=>u.alive&&u.combat&&distance(u,from)<90))continue;
      }
      place(g,post,from);
    }
    Posts.elite(g);
  }

  function begin(g){
    const w=g.ridge.wild;
    if(!w)return;
    // 自动模式仍可锁定指定怪和还击。无指定目标时只在当前画面内寻找新对手。
    const p=g.player,o=g.autoOpt;
    // 基础自动只会攻击已进战的目标。明确点击视野内的一只怪即可引它上前。
    // 切换目标、手动模式以及隔墙选中仍只改目标，不代玩家开战。
    const chosen=g.byId[g.input.target];
    const busy=g.units.some(e=>e.team===1&&e.alive&&(e.combat||e.reset));
    if(!busy&&g.khBasic&&!g.auto&&p.alive&&chosen?.wildPoint&&chosen.alive&&
       distance(p,chosen)<460&&visible(p,chosen))engage(g,chosen,p);
    if(g.auto&&o){
      const want=Posts.hunt();      // 该打的怪；做满了是空表；没有打怪的事时为 null
      if(want||Math.hypot(g.input.mx,g.input.my)>.05){o.ax=p.x;o.ay=p.y}
      const anchor={x:o.ax,y:o.ay},home=QNear(anchor.x,anchor.y);
      const safe=camps.has(home.id)&&distance(anchor,home)<175||g.npcs.some(n=>distance(n,anchor)<122);
      o.r=g.ridge.road?0:want?want.length?600:0:safe?0:330;o.mobs=want;
      // 自动只挑任务里的怪。别的怪不去惹，打过来的照样还手。
      if(want)for(const e of g.units)if(e.team===1&&!e.combat&&!want.includes(e.mob))e.fieldBlocked=g.t+.2;
    }
    hush(g)
  }
  // 追击、脱战回窝和普通巡游共享地形寻路。直线畅通时不跑路径搜索。
  // 什么时候旁边的怪先不来：照任务自动赶路；正跟首领打；身上已经缠着三只。打完歇一秒半，好让人走得开。
  function hush(g){
    const w=g.ridge.wild,p=g.player;let n=0,boss=false;
    for(const e of g.units)if(e.team===1&&e.alive&&(e.combat||e.reset)){n++;if(e.elite)boss=true}
    if(!p.alive||g.ridge.road||boss||n>=3||!n&&w.busy)w.quiet=g.t+1.5;
    w.busy=n
  }
  function steer(g,e,goal,pace){
    let next=goal;
    // 在石角刚看得见目标时，仍走完已规划的转角，避免过早切向
    // 目标擦进岩石。目标明显移动或路径过期时照常重新判断。
    const recent=e.detour&&e.detour.until>g.t&&distance(e.detour,goal)<=38;
    if((recent&&e.detour.path.length>1)||!visible(e,goal)){
      if(!recent){
        e.detour={x:goal.x,y:goal.y,until:g.t+.58,path:QGeo.path(e.x,e.y,goal.x,goal.y)||[]};
      }
      const path=e.detour.path;
      while(path.length&&distance(path[0],e)<7)path.shift();
      if(!path.length){e.mx=e.my=0;return false}
      next=path[0];
    }else e.detour=null;
    const dx=next.x-e.x,dy=next.y-e.y,d=Math.hypot(dx,dy);
    const v=Math.min(pace/Math.max(.001,d),30/(e.spd||145));
    e.mx=dx*v;e.my=dy*v;
    if(d>.5)e.face=Math.atan2(dy,dx);
    return true
  }
  function idle(g,e){
    const post=e.wildPoint;
    if(!post||e.combat||e.reset)return false;
    e.mx=e.my=0;e.watch=false;
    const p=g.player,w=g.ridge.wild,d=distance(p,e);
    if(d>870||e.stun>0||e.dash)return true;
    if(post.waitForMove&&distance(post.waitForMove,p)>104)post.waitForMove=null;
    if(!post.passive&&!post.waitForMove&&p.alive&&g.t>post.grace&&g.t>w.quiet&&!g.ridge.road&&
        d<post.range&&(p.lv-e.lv<4||d<post.range*.45)&&visible(e,p)){
      w.quiet=g.t+2.5;
      engage(g,e,p);
      return true;
    }
    // 已被玩家点选的目标停步；让近战能追上，避免和 NPC 或玩家的脚点重叠。
    if(p.target===e.id||p.pick===e.id||d<64){
      if(d<190){e.watch=true;e.face=Math.atan2(p.y-e.y,p.x-e.x)}
      return true;
    }
    if(e.restUntil>g.t){
      if(d<158&&visible(p,e)){e.watch=true;e.face=Math.atan2(p.y-e.y,p.x-e.x)}
      return true;
    }
    const goal=post.route[e.patrol];
    const gap=distance(e,goal);
    if(gap<4){
      e.patrol=(e.patrol+1)%post.route.length;
      e.laps++;
      const rest=(post.seq+e.laps*7)%5;
      e.restUntil=g.t+(rest<2?.14:.66+.26*rest);
      e.detour=null;
      return true;
    }
    const speed=.33+.025*((post.seq+e.laps)%5);
    const v=speed*Math.min(1,.33+gap/28,.34+(g.t-e.restUntil)*2.5);
    if(!steer(g,e,goal,v)){
      e.patrol=(e.patrol+1)%post.route.length;e.restUntil=g.t+.36;
    }
    return true;
  }
  function tick(g,dt){
    const w=g.ridge.wild;
    // 只统计本帧实际走过的路，卡墙、原地等待、传送都不会原地踏步。
    for(const e of g.units)if(e.team===1&&e.alive){
      const dx=e.x-(e.px??e.x),dy=e.y-(e.py??e.y);
      const ds=Math.hypot(dx,dy);
      e.stepDelta=ds>.015&&ds<35?ds:0;
      e.stepDistance=(e.stepDistance||0)+e.stepDelta;
      // 直接驱动旧版怪物的四帧动作，保留碰撞后的实际步距。
      if(e.wildPoint){
        e.walk=e.stepDistance*.11;
        e.moving=e.stepDelta>0?1:0;
      }
    }
    if(!w||g.t<w.check)return;
    w.check=g.t+.25;
    stock(g);
  }
 function label(c,u,x,y){
   // 化身任务的怪成片站着，名字会叠成一团，只写选中的那只和精英
   if(u.wildPoint?.mood&&!u.elite&&u.id!==G.player.target)return;
   c.save();const prey=u.postJob||Posts.hunt()?.includes(u.mob);
   khFoeName(c,u.name+'  '+u.lv,x,y,(prey?'700 11.5px ':'600 10.7px ')+FONT,prey?'#ffd766':u.wildPoint.passive?'#ffefb2':'#ffb1a2',2.8,'rgba(0,0,0,.85)');c.restore()
 }
  function gait(e,al,t){
    const id=e.def.art[1];
    if(id==='min'||id==='jiaochong'){
      return Math.floor(t*(id==='jiaochong'?16:10)+e.id)&3
    }
    if(!e.stepDelta)return 0;
    return Math.floor(Math.max(0,e.stepDistance-(1-al)*e.stepDelta)*.11*1.6)&3;
  }
  return {spawn,begin,idle,tick,hush,place,drop,steer,label,gait};
})();
