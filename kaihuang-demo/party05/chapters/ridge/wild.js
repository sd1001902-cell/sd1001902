// 常驻敌怪走原有战斗、点击选敌和受击流程。鹿群、家畜等仍由 Beast 驱动。
// 每个据点给出初始脚点，第四列为近身警戒半径，缺省时只在受到攻击后还击。
const QWild=(()=>{
  const posts={
    s01:[['xuanhu',661,209],['ershu',355,303],['ershu',542,301]],
    s02:[['ershu',168,266],['xuanhu',624,169],['min',345,277]],
    s03:[['min',387,122],['ershu',321,288]],
    s04:[['xuanhu',225,158,72],['ershu',495,161],['xuanhu',633,254,73]],
    s05:[['xuanhu',322,165,79],['ershu',226,253],['xuanhu',587,240,74],['min',441,302]],
    s06:[['ershu',201,160],['min',665,169]],
    s07:[['chishu',642,251,74],['chishu',203,156],['yiji',596,160,65],['chishu',315,279]],
    s08:[['ershu',161,224],['ershu',543,284]],
    s09:[['min',218,164],['ershu',632,202]],
    s10:[['min',542,142],['xuanhu',200,243],['ershu',338,295]],
    s11:[['jiaochong',300,164,65],['fengzi',586,163],['fengzi',184,236],['jiaochong',339,292]],
    s12:[['jiaochong',569,235,65],['fengzi',651,151],['jiaochong',208,213,65],['fengzi',289,296]],
    s13:[['ershu',161,242],['min',630,271]],
    s14:[['xuanbao',586,160,83],['xuanbao',274,158,78],['xuanhu',533,293],['qique',390,112]],
    s15:[['qique',648,161],['min',153,124]],
    s16:[['min',208,160],['qique',638,165]],
    s17:[['ershu',168,226],['ershu',660,229]],
    s18:[['qique',299,127],['xuanhu',606,268]],
    g01:[['wolf',598,232],['cihao',324,126],['jiajiao',273,289]],
    g02:[['cihao',637,160],['chimeng',465,305]],
    g03:[['silou',352,297],['wolf',645,264],['cihao',457,105]],
    g04:[['chebing',577,230,74],['cihao',214,241],['wolf',389,295,71],['jiajiao',670,166]],
    g05:[['wolf',617,166,73],['cihao',461,105],['chimeng',464,300,77]],
    g06:[['cihao',590,258,72],['wolf',206,240],['haozhu',347,294]],
    g07:[['wolf',602,164],['wolf',292,277,77],['haozhu',384,110],['silou',542,298,71]],
    g08:[['wolf',569,184,70],['cihao',375,301],['jiajiao',356,123],['chimeng',195,196,74]],
    g09:[['wolf',232,202],['chimeng',514,292],['cihao',345,138]],
    g10:[['wolf',552,204,80],['wolf',665,137],['cihao',212,155],['haozhu',435,311,67]],
    g11:[['cihao',646,140],['chimeng',386,297]],
    g12:[['jiajiao',224,269],['cihao',530,225]],
    g13:[['silou',452,104,73],['haozhu',319,303],['toujufu',621,222,71]],
    g14:[['toujufu',215,231],['chimeng',497,293,77],['cihao',327,149]],
    g15:[['chebing',579,184,75],['wolf',319,271],['silou',472,101]],
    g16:[['jiajiao',260,290],['chimeng',632,254],['silou',363,109]],
    g17:[['wolf',589,294],['haozhu',355,130],['silou',158,247,72],['chebing',537,128]],
    g18:[['cihao',401,297],['chimeng',661,248]]
  };
  const names={wolf:'草狼',min:'雪山火雀',yiji:'岩角兽',chebing:'双首并封',haozhu:'长尾诸犍'};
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
  function layout(g,slot){
    const k=g.ridge.id[0],demo=false,bank=k==='s'&&!!QL.state.bank;
    const key=k+(demo?'demo':bank?'bank':'');
    if(layouts.has(key))return layouts.get(key);
    const result=[],safe=[];
    for(const a of QAll){
      safe.push({...QXY(a.id,432,208),r:146});
      for(const [x,y,,job] of a.units)if(job)safe.push({...QXY(a.id,x,y),r:101});
      if(a.id==='s03')safe.push({...QXY('s03',761,218),r:88});
      if(Flight.pads[a.id]){
        safe.push({...QXY(a.id,...Flight.pads[a.id]),r:105});
        // 飞行任务可在整片落地区降落，中央瞄准点预留给刚着地的队伍。
        for(const target of Flight.targets(a.id))safe.push({x:target.x,y:target.y,r:96});
      }
    }
    function add(id,type,p,range,road=false){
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
      result.push({id,type,seq,home,end,route,range:range||0,passive:!range,road});
    }
    for(const a of QAll){
      let rows=posts[a.id];
      if(demo&&a.id==='g04')rows=[['wolf',619,223],['wolf',595,282],['cihao',198,254]];
      for(const [type,x,y,range] of rows)add(a.id,type,QXY(a.id,x,y),range);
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
      add(n.id,list[result.length%list.length],p,result.length%3?0:64,true);
    }
    layouts.set(key,result);
    return result;
  }

  function place(g,post,from=post.home){
    const [x,y]=pixel(post.id,from);
    const e=QL.enemy(post.id,post.type,x,y,names[post.type]);
    e.pack=-1;e.spawnI=-1;e.aggro=post.range;e.wildPoint=post;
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
  function spawn(g,slot){
    const w=g.ridge.wild={posts:layout(g,slot).map(p=>({...p})),demo:false,check:0,quiet:g.t+2.4};
    for(const p of w.posts)place(g,p);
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
      if(Math.hypot(g.input.mx,g.input.my)>.05){o.ax=p.x;o.ay=p.y}
      const anchor={x:o.ax,y:o.ay},home=QNear(anchor.x,anchor.y);
      const safe=camps.has(home.id)&&distance(anchor,home)<175||g.npcs.some(n=>distance(n,anchor)<122);
      const onTask=home.id===g.ridge.hunt&&distance(anchor,home)<440;
      o.r=g.ridge.road?0:onTask?640:safe?0:330;
    }
    if(!p.alive||g.ridge.road||busy||chosen?.combat){
      w.quiet=g.t+1.5;
    }
  }
  // 追击、脱战回窝和普通巡游共享地形寻路。直线畅通时不跑路径搜索。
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
    for(const post of w.posts){
      if(g.byId[post.uid]?.alive)continue;
      if(!post.due)post.due=g.t+(w.demo?5.5:13+post.seq%6);
      if(g.t<post.due)continue;
      let from=post.home;
      if(distance(g.player,from)<116&&distance(g.player,post.end)>distance(g.player,from))from=post.end;
      const clearance=g.t-post.due<5?64:32;
      if(distance(g.player,from)<clearance||g.units.some(u=>u.alive&&u.combat&&distance(u,from)<128))continue;
      place(g,post,from);
    }
  }
  // 若玩家先清了任务点附近的怪，再开始任务，沿用原刷新点补位。
  function summon(g,id,type,target){
    const w=g.ridge.wild;
    if(!w)return null;
    const post=w.posts.find(s=>!s.road&&s.id===id&&s.type===type&&distance(target,s.home)<165&&!g.byId[s.uid]?.alive);
    return post?place(g,post):null;
  }
 function label(c,u,x,y){
   c.save();const passive=u.wildPoint.passive;
   txt(c,u.name+'  '+u.lv,x,y,'600 10.7px '+FONT,passive?'#ffefb2':'#ffb1a2','center',2.8);c.restore()
 }
  function gait(e,al,t){
    const id=e.def.art[1];
    if(id==='min'||id==='jiaochong'){
      return Math.floor(t*(id==='jiaochong'?16:10)+e.id)&3
    }
    if(!e.stepDelta)return 0;
    return Math.floor(Math.max(0,e.stepDistance-(1-al)*e.stepDelta)*.11*1.6)&3;
  }
  return {spawn,begin,idle,tick,summon,steer,label,gait};
})();
