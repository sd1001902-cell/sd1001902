// 每次入本使用独立的场地对象。区、首领编号和每招的距离不变，移动空间随实景拓宽。
function crownSetup(g){
  g.crown=g.rideDemo=true;
  const outlines={
    nt_gargoyle:[[-821,-300],[-610,-365],[-423,-328],[38,-350],[173,-305],[441,-356],[790,-341],[842,-135],[824,310],[519,356],[301,297],[-115,347],[-441,321],[-630,364],[-809,317]],
    nt_wolf:[[-799,-125],[-626,-361],[-392,-314],[-319,-178],[-159,-202],[119,-363],[540,-459],[739,-211],[815,145],[618,315],[192,383],[48,541],[-352,494],[-460,335],[-737,296]],
    nt_count:[[-664,-163],[-485,-293],[-211,-272],[-80,-344],[212,-312],[445,-257],[670,-268],[680,395],[451,512],[210,417],[-145,448],[-290,574],[-610,500]],
    nt_witch:[[-647,-135],[-408,-430],[-56,-297],[118,-450],[422,-370],[483,-186],[643,-89],[520,183],[632,367],[251,521],[-114,411],[-399,517],[-477,279],[-654,113]],
    nt_siren:[[-654,-151],[-344,-161],[-249,-294],[229,-294],[354,-150],[662,-178],[651,303],[375,318],[261,595],[-229,610],[-374,321],[-625,286]],
    nt_king:[[-770,-208],[-674,-288],[-278,-288],[-231,-290],[231,-290],[278,-288],[674,-288],[770,-208],[760,333],[524,488],[237,423],[47,575],[-408,529],[-632,412],[-763,291]],
    nt_dragon:CROWN_ROOF
  };
  const arenas=g.map.arenas.map(a=>{
    const rim=outlines[a.boss];if(!rim)return a;
    return {...a,y:a.y+(a.zone===16?210:0),concave:true,...crownShape(rim,a.zone===3?[-360,145]:a.zone===17?[0,78]:null)}
  });
  const decks=g.map.decks.map(d=>d.dome?{...d,x1:4950}:d);
  // 只挪动实景版的街巷摆件。四处扩建后的战场需让出脚圈，双阶王座上层的石柱移到下层两端。
  const props={
    '-2071':[-2071,380],'-3228':[-3228,460],'-1553':[-1553,-1360],'-2647':[-2647,-1360],
    '-6866':[-6866,-1350],'-5735':[-5735,-1380],6828:[6828,675],5773:[5773,675],
    2013:[1870,-180],3237:[3370,-180]
  };
  const islands=g.map.islands.map(p=>{
    if(p.x===-875)return {...p,y:902,r:188};
    const xy=p.prop!=null&&props[p.x];
    return xy?{...p,x:xy[0],y:xy[1]}:p
  });
  g.map={...g.map,arenas,decks,islands};
  for(const b of g.bossU){
    b.arena=arenas.find(a=>a.boss===b.mob);
    if(b.mob==='nt_dragon'){
      b.y=b.py=b.hy=b.wand.y=b.arena.y-230;
      g.crownClimb={id:b.id,phase:'waiting',time:0};
    }
    if(b.mob==='nt_king'){
      // 等候点在王座，下楼的终点和交战中心都在红毯上；重整直接回到下层。
      b.hy=b.wand.y=b.arena.y;
      b.y=b.py=g.map.zones[15].y-565;
      g.crownKing={id:b.id,phase:'throne',from:b.y,to:b.hy};
    }
  }
}
// 梯下石沿是持续生效的地形。两端向相邻宫室和桥座收坡，战后仍从地面离开。
function crownTread(t){return .76*t+.24*t*t}
const CROWN_HALL={line:-1040,west:1750,east:3500};
function crownHallBound(u,r=u.r||0){
  const L=CROWN_HALL;
  if(u.y>=0||u.x<L.west-275||u.x>L.east+190)return;
  const edge=Math.max(0,L.west-u.x,u.x-L.east);
  const line=L.line+r-edge*(u.x<L.west?3.6:.74);
  if(u.y<line){
    u.y=line;if(u.dash)u.dash=null;
    if(u.py<line&&u.px===u.x)u.py=line;
  }
}
// 开打按钮确认后，伪王沿中阶逐级下行。保持无仇恨，落脚前禁止起手和转火。
function crownKingEntry(g,dt){
  const k=g.crownKing,b=g.byId[k.id],i=g.input;
  if(!b?.alive||b.combat||g.state!=='play')return;
  if(k.phase==='throne'){
    if(!i.pull||i.ntPullId&&i.ntPullId!==b.id||raidPullTarget(g)!==b)return;
    k.phase='walk';k.time=0;k.order=true;
  }
  i.pull=0;i.ntPullId=0;
  if(!g.player.alive||g.seal||raidFighting(g)||!raidInRoom(b.arena,g.player))k.order=false;
  k.time+=dt;
  // 15 级台阶的步深与绘制使用同一条曲线。随后再走 7 步进入大厅。
  const f=clamp(k.time/3.6,0,1),step=f*22;
  const pace=step-Math.sin(step*TAU)*.105;
  const last=b.y;
  b.x=b.hx;b.crownStride=step*PI;
  b.y=pace<=15?k.from+450*crownTread(pace/15):lerp(k.from+450,k.to,(pace-15)/7);
  b.walk+=Math.abs(b.y-last)*.11;b.face=PI/2;b.moving=1;
  if(f>=1){
    b.moving=0;b.y=k.to;delete b.crownStride;k.phase='ready';
    if(k.order&&raidPullTarget(g)===b){i.pull=1;i.ntPullId=b.id}
  }
}

// 战场的背沿容纳龙颚的判定圈。人物脚下另走内沿，让出悬崖、龙头和双爪。
// 从吊桥开口、钟楼到观星台，最后沿南侧残墙折返。包括桥口的一段用于场外位移扫掠。
function crownShape(rim,navPivot){
  return {rim,navPivot,edges:crownEdges(rim),w:15+Math.max(...rim.map(p=>Math.abs(p[0]))),h:15+Math.max(...rim.map(p=>Math.abs(p[1])))};
}
function crownEdges(rim){
  return rim.map(([x,y],i)=>{
    const [u,v]=rim[(i+1)%rim.length],d=Math.hypot(u-x,v-y),nx=(v-y)/d,ny=(x-u)/d;
    return {x,y,u,v,nx,ny,h:nx*x+ny*y,d}
  });
}
const CROWN_RAMPART=[[649,-163],[873,-76],[943,-38],[818,262],[614,521],[394,534],[260,439],[59,537],[-192,567],[-271,466],[-447,592],[-711,377],[-869,189],[-900,167]];
const CROWN_ROOF=[[-900,-47],[-762,-217],[-480,-309],[-285,-293],[212,-293],[456,-324],...CROWN_RAMPART];
const CROWN_FOOT=[[-900,-47],[-762,-217],[-525,-245],[-379,-178],[-325,-152],[-257,-152],[-173,-190],[-103,-191],[-51,-178],[51,-178],[114,-191],[176,-193],[255,-152],[326,-152],[383,-182],[516,-240],...CROWN_RAMPART];
const CROWN_LEDGE={x:5850,y:-960,concave:true,edges:crownEdges(CROWN_FOOT)};
const CROWN_LANDING={...CROWN_LEDGE,edges:crownEdges([[-1350,-210],[-1120,-210],...CROWN_FOOT,[-1120,210],[-1350,210]])};
function crownOnLedge(g){
  return !!g.crownClimb;
}
// 缺口折线同时用于画落石边缘、碰撞扫掠和判断何时可以安全塌桥。落地的龙颚在 (0,125)。
const CROWN_CHASM=[
  [-258,-190],[-254,-128],[-245,-105],[-248,-79],[-234,-55],[-228,-4],[-233,18],
  [-219,45],[-219,88],[-206,102],[-212,134],[-194,152],[-162,161],[-149,154],
  [-130,169],[-103,165],[-86,174],[-49,170],[-31,183],[0,182],[28,185],[58,173],
  [73,177],[108,164],[128,171],[156,157],[176,162],[194,152],[211,129],[207,103],
  [220,82],[216,46],[231,17],[226,-16],[243,-51],[239,-94],[255,-122],[258,-190]
];
// 新战场中心在虚空里。无上帧的候选落点从后廊投射，防止落进断口。
const CROWN_BROKEN={
  x:5850,y:-960,concave:true,projectY:-690,
  edges:crownEdges([...CROWN_FOOT.slice(0,6),...CROWN_CHASM.slice(1,-1),...CROWN_FOOT.slice(12)])
};
function crownBreach(g){
  const n=g.night;
  return g.crownClimb&&(n?.type==='nt_dragon'&&n.breach||g.crownFallen?.breach);
}
const CROWN_JOINTS=[{x:5480,y:-1043,i:0},{x:6220,y:-1043,i:1}];
const CROWN_JOINT_R=23;
function crownBreachReady(g){
  // 断面只在最后一位成员及其契兽走出危险区后更换，切换时原坐标保持不变。
  const clear=(p,r)=>ntRoomHas(CROWN_BROKEN,p.x,p.y,r)&&CROWN_JOINTS.every(w=>dist(w,p)>=r+CROWN_JOINT_R);
  for(const u of g.party)if(u.alive){
    if(!clear(u,u.r)||u.pet&&!clear(u.pet,8))return false;
  }
  return true;
}
function crownWalkable(g){
  return crownBreach(g)?.breakAt?CROWN_BROKEN:CROWN_LEDGE;
}
// 闪现、翻滚和暗影步的目标已按起点至终点做过扫掠。余下路程每拍移动后再测一次，
// 即使半途塌桥也不会越过新边缘。把状态挂到本次黑龙战上，重整自动清空。
const CROWN_RUSH=900;
function crownRushBegin(g,u){
  if(u.team!==0||g.byId?.[u.id]!==u||len2(u.x-u.px,u.y-u.py)<=CROWN_RUSH*TICK+.001)return;
  if(g.night?.type!=='nt_dragon')return;
  (g.night.crownRush||={})[u.id]={x:u.x,y:u.y};
  u.x=u.px;u.y=u.py;
}
function crownRushStep(g,u,dt){
  const rush=g.night?.crownRush,t=rush?.[u.id];
  if(!t)return false;
  const dx=t.x-u.x,dy=t.y-u.y,d=len2(dx,dy),s=Math.min(d,CROWN_RUSH*dt);
  if(d<=s||u.dash)delete rush[u.id];
  if(d<.001||u.dash)return false;
  u.x+=dx/d*s;u.y+=dy/d*s;u.moving=1;u.walk+=s*.11;
  return true;
}
// 路标排列在真实的后廊上。必须先绕过近端断角，再绕过另一端，不能把连线投到空中。
function crownBreachPath(u,x,y,r=u.r){
  const a=CROWN_BROKEN;
  if(ntRiderClear(a,u.x,u.y,x,y,r))return null;
  const cy=a.y+260,s=x<a.x?-1:1;
  const side=a.x+320*s,other=a.x-320*s;
  const clear=(tx,ty)=>ntRiderClear(a,u.x,u.y,tx,ty,r);
  if(clear(side,cy)&&len2(side-u.x,cy-u.y)>9)return [side,cy];
  if(clear(a.x,cy)&&len2(a.x-u.x,cy-u.y)>9)return [a.x,cy];
  if(clear(other,cy)&&len2(other-u.x,cy-u.y)>9)return [other,cy];
  const ax=a.x+(u.x<a.x?-448:448);
  return clear(ax,cy)?[ax,cy]:[ax,a.y+66];
}
// 腾空期间，原来的龙颚目标在城外。契兽跑回主人的同一侧，并沿后廊绕到翼根或落地后的头部。
function crownPetRoute(g,u,dt){
  const q=crownBreach(g);
  const pet=u.pet,t=g.byId[u.target],a=CROWN_BROKEN;
  const attacking=t?.alive&&t.team===1&&t.combat&&!t.reset;
  // 首阶段转火颚鳞和回位时，也不触发通用的 420 距离直接召回。
  if(!q&&(g.night?.type!=='nt_dragon'||attacking||dist(u,pet)<360))return false;
  const focus=attacking&&(t.ntSide||q?.landAt&&t.id===g.crownClimb.id);
  const tx=focus?t.x:u.x,ty=focus?t.y:u.y;
  // 龙心前的石沿是龙颚最近的合法近战位置。最后一小段交回原契兽攻击逻辑。
  const dy=focus&&t===g.boss?Math.max(a.y+211,ty):ty;
  const bend=q?.breakAt&&crownBreachPath(pet,tx,dy,8);
  if(!bend&&focus)return false;
  const dx=(bend?bend[0]:tx)-pet.x,vy=(bend?bend[1]:dy)-pet.y,d=len2(dx,vy);
  const step=clamp(d-(bend?1:13),0,215*dt);
  pet.px=pet.x;pet.py=pet.y;pet.actT+=dt;pet.t-=khPetDelta(g,u,dt)*(khBurstKey(g,u)==='h_pack'?2:1);
  pet.mv=step>0?1:0;pet.tid=0;
  if(step>0){
    pet.x+=dx/d*step;pet.y+=vy/d*step;
    pet.walk+=step*.11;pet.face=datan2(vy,dx)
  }
  return true;
}
function crownClimbEntry(g,dt){
  const c=g.crownClimb,b=g.byId[c.id],i=g.input;
  if(!b?.alive||b.combat||g.state!=='play')return;
  if(c.phase==='waiting'){
    if(!i.pull||i.ntPullId&&i.ntPullId!==b.id||raidPullTarget(g)!==b)return;
    c.phase='climb';c.order=true;
  }
  i.pull=i.ntPullId=0;
  if(!g.player.alive||g.seal||raidFighting(g)||!raidInRoom(b.arena,g.player)||dist(g.player,b.arena)>660)c.order=false;
  c.time=Math.min(5.8,c.time+dt);
  if(c.time>=5.8-1e-6){
    c.time=5.8;c.phase='ready';
    if(c.order&&raidPullTarget(g)===b){i.pull=1;i.ntPullId=b.id}
  }
}
// 攀城时队伍步行散开，给站在队伍后排的远程和沿桥跟来的成员留出入口。
function crownClimbFollow(g,u){
  const c=g.crownClimb;if(c?.phase!=='climb'||!c.order)return false;
  const front=CLS[u.cls].auto?.melee;
  const row=g.party.filter(p=>p.alive&&p!==g.player&&!!CLS[p.cls].auto?.melee===!!front);
  const i=row.indexOf(u);
  const x=5850+(i-(row.length-1)*.5)*(front?97:128);
  const y=-960+(front?16:209)+(i%2?15:-15);
  if(navTo(g,u,x,y,10))u.face=datan2(-1190-u.y,5850-u.x);
  return true;
}

// 龙爪砸毁石柱的一拍起，柱基只剩可穿行的碎片。冲锋和闪现用整条线段判断。
const CROWN_COLUMNS=[{x:5600,y:-940},{x:6100,y:-940}];
function crownColumnClip(g,u,r){
  // 前场石柱已毁。折翼时翼根占据两座城垛的前沿，各自折断后释放相应位置。
  const z=crownBreach(g);
  if(z&&(!z.breakAt||z.fallAt))return;
  const dx=u.x-u.px,dy=u.y-u.py,sq=dx*dx+dy*dy;
  for(const p of z?CROWN_JOINTS:g.night?.pillars||CROWN_COLUMNS){
    if(z?z.broken[p.i]:p.broken)continue;
    const R=(z?CROWN_JOINT_R:32)+r,X=u.px-p.x,Y=u.py-p.y;
    if(sq>400&&X*X+Y*Y>=R*R-1e-6){
      const dot=-(X*dx+Y*dy),cross=X*dy-Y*dx,k=sq*R*R-cross*cross;
      if(dot>0&&k>0){
        const t=(dot-Math.sqrt(k))/sq;
        if(t<1){
          u.x=u.px+dx*Math.max(t,0);u.y=u.py+dy*Math.max(t,0);
          if(u.dash)u.dash=null;
          return;
        }
      }
    }
    const x=u.x-p.x,y=u.y-p.y;
    if(x*x+y*y>=R*R)continue;
    let theta=datan2(y,x);
    if(u.kind==='bot'&&sq>0&&sq<=400)theta+=(X*dy>Y*dx?1:-1)*Math.sqrt(sq)*.45/R;
    u.x=p.x+(R+.03)*dcos(theta);u.y=p.y+(R+.03)*dsin(theta);
    // 跟随队友贴柱时，切向避让也要消耗本帧步长。两圆交点同时满足脚圈和移速。
    if(u.kind==='bot'&&sq>0&&sq<=400&&(u.x-u.px)**2+(u.y-u.py)**2>sq&&X*X+Y*Y>=R*R-1e-6){
      const radius=R+.03,base=len2(X,Y),k=radius/base;
      const c=clamp((base*base+radius*radius-sq)/(2*base*radius),-1,1);
      const s=(X*dy>Y*dx?1:-1)*Math.sqrt(1-c*c);
      u.x=p.x+(X*c-Y*s)*k;u.y=p.y+(Y*c+X*s)*k;
    }
    if(u.dash)u.dash=null;
  }
}
