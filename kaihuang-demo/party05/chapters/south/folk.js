/* 南境的居民、过路人和小动物。只站着、走动、闲聊，不发任务。据点里发任务的人也登记在这里，由 posts.js 给出站位。 */
const SouthFolk=(d,hosts)=>{
  const p=d.p,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let crowd=[],fauna=null;
  // 居民按地标加偏移摆放。地形变化时吸附到同一片走得到的地面。
  function offset(z,k,dx,dy){
    const a=DT.maps[z].points[k],len=Math.hypot(dx,dy);
    let best=a,score=0;
    for(const angle of [0,.36,-.36,.8,-.8,1.57,-1.57,2.2,-2.2,Math.PI]){
      const b=DT.snap(z,a.x+dx*Math.cos(angle)-dy*Math.sin(angle),a.y+dy*Math.cos(angle)+dx*Math.sin(angle));
      if(!DT.clear(z,a,b))continue;
      const value=Math.min(len,dist(a,b))-Math.abs(angle)*len*.08;
      if(value>score){score=value;best=b}
      if(score>=len*.97)break
    }
    return best
  }
  const residents={
    pine:[['herb',-15,2,'priest','dwarf','朵拉'],['mill',37,8,'hunter','human','磨坊主'],['bridge',35,3,'hunter','elf','松伯'],['watch',-65,42,'hunter','dwarf','牧童'],[460,344,0,'warrior','dwarf','老麦']],
    peach:[['herb',-1,-20,'mage','qingqiu','细枝'],['ferry',-19,-1,'hunter','zhong','船家'],['bridge',-30,8,'hunter','kuafu','樵夫']],
    waste:[['camp',42,3,'priest','elf','驿卒']],
    bell:[['market',-21,0,'priest','dwarf','面包师'],['tower',-14,10,'warrior','dwarf','星钟匠'],['plaza',-248,-28,'paladin','human','守誓人'],['gate',15,4,'paladin','human','卫兵'],['port',-15,5,'hunter','human','船工'],['arena',-22,6,'hunter','elf','司锣人'],['stone',-20,5,'mage','elf','拓碑人'],['battle',23,1,'warrior','dwarf','巡守官']],
    sun:[['market',15,8,'mage','qingqiu','灯贩'],['tree',-19,4,'priest','zhong','守树人'],['plaza',-248,-44,'warrior','kuafu','鼓手'],['port',-17,3,'hunter','zhong','船夫'],['gate',-35,1,'warrior','zhong','过客'],['arena',-17,9,'hunter','kuafu','武师'],['stone',-16,8,'mage','qingqiu','守碑人'],['battle',23,1,'warrior','kuafu','战旗官']]
  };
  const walks={
    bell:[['gate','market','hunter','elf',21],['tower','port','paladin','human',19],['battle','arena','warrior','dwarf',23],['market','stone','mage','human',17]],
    sun:[['tree','gate','paladin','kuafu',18],['port','arena','hunter','zhong',23],['market','stone','mage','qingqiu',19],['battle','tree','warrior','zhong',21]],
    peach:[['watch','herb','priest','qingqiu',19],['ferry','dam','hunter','zhong',16]]
  };
  const cache={};
  function locals(z){
    return cache[z]||(cache[z]=[...hosts(z),...residents[z].map(([k,x,y,cls,race,name])=>({...(typeof k==='number'?{x:k,y:x}:offset(z,k,x,y)),k,cls,race,name}))])
  }
  function enter(){
    const z=d.zone,town=z==='bell'||z==='sun';
    crowd=locals(z).map(a=>({...a,base:a,face:1,moving:false}));
    if(z==='waste'){const at=Hollow.rim();crowd.push({...DT.snap(z,at.x-19,at.y+6),k:'well',cls:'priest',race:'human',name:'井婆',face:1});crowd.at(-1).base={...crowd.at(-1)}}
    if(town)crowd.push(...Capital.locals(z).map(a=>({...a,moving:false})));
    fauna=z==='pine'?pineWildlife(d,crowd):null;
    for(const [origin,destination,cls,race,speed] of walks[z]||[]){
      const P=DT.maps[z].points,from=P[origin],to=P[destination];
      const pts=town?Capital.street(z,from,to):DT.path(z,from,to);
      if(!pts.length)continue;
      const path=[from,...pts],j=(crowd.length*7)%(path.length-1);
      crowd.push({...path[j],cls,race,speed,path,at:j+1,step:1,face:1,moving:false,name:''})
    }
    for(const n of Capital.tutors(z))crowd.push({...n,moving:false})
  }
  // 路人和玩家交会时，先侧让。全部位移仍过同一条碰撞检测。
  function makeRoom(a,dt,spacing,other=p){
    const r=dist(a,other);
    if(r>=spacing)return false;
    const h=Math.min(dt*63,spacing-r+.1),xx=r>.05?(a.x-other.x)/r:-p.face,yy=r>.05?(a.y-other.y)/r:0;
    let best=DT.move(d.zone,a,xx*h,yy*h);
    if(dist(best,other)<r+.1||(fauna&&!fauna.dry(best))){
      if(fauna&&!fauna.dry(best))best=a;
      for(const t of [-1,1]){
        const q=DT.move(d.zone,a,yy*h*t,-xx*h*t);
        if((!fauna||fauna.dry(q))&&dist(q,other)>dist(best,other))best=q;
      }
    }
    if(Math.abs(best.x-a.x)>.03)a.face=best.x>a.x?1:-1;
    a.moving=dist(best,a)>.04;a.x=best.x;a.y=best.y;return true
  }
  // 在玩家即将经过时向侧面让路，避免跟着玩家一路后退。
  function yieldPath(a,dt){
    if(!p.moving)return false;
    const vx=p.dirX||0,vy=p.dirY||0,dx=a.x-p.x,dy=a.y-p.y;
    const along=dx*vx+dy*vy,side=dy*vx-dx*vy;
    if(along<0||along>37||Math.abs(side)>17)return false;
    const step=Math.sign(side||1)*Math.min(78*dt,17.2-Math.abs(side));
    const pos=DT.move(d.zone,a,-vy*step,vx*step);
    if(dist(pos,a)<.025||(fauna&&!fauna.dry(pos)))return false;
    if(Math.abs(pos.x-a.x)>.03)a.face=pos.x>a.x?1:-1;
    a.x=pos.x;a.y=pos.y;a.moving=true;a.pause=d.t+.4;
    return true
  }
  function moveCrowd(dt){
    const threats=d.zone!=='bell'&&d.zone!=='sun'&&(d.fight.info().units||[]);
    for(const a of crowd){
      a.moving=false;
      if(a.station||a.post)continue;
      if(a.path&&d.weak)continue;
      if(threats){
        const enemy=threats.find(u=>u.mob&&dist(a,u)<29);
        if(enemy&&makeRoom(a,dt,29,enemy)){
          a.pause=d.t+1;a.bumped=!!a.path;a.detour=null;continue
        }
      }
      if(yieldPath(a,dt)||makeRoom(a,dt,16)){if(a.path)a.bumped=true;a.detour=null;continue}
      if(a.pause>d.t)continue;
      const target=a.base||a.path[a.at],distance=dist(target,a);
      if(distance<=.2){
        if(a.base)continue;
        if(a.at===a.path.length-1)a.step=-1;
        else if(a.at===0)a.step=1;
        if(a.at===0||a.at===a.path.length-1)a.pause=d.t+1.8;
        a.at+=a.step;a.bumped=false;
        continue
      }
      let dest=target;
      if((a.bumped||a.base)&&!DT.clear(d.zone,a,target)){
        if(!a.detour?.length&&(!a.planAt||d.t>=a.planAt)){
          a.detour=DT.path(d.zone,a,target);a.planAt=d.t+.55
        }
        while(a.detour?.length&&dist(a.detour[0],a)<.15)a.detour.shift();
        if(!a.detour?.length)continue;
        dest=a.detour[0]
      }else a.detour=null;
      const ratio=Math.min(1,(a.speed||24)*dt/Math.max(.001,dist(a,dest)));
      const next=DT.move(d.zone,a,(dest.x-a.x)*ratio,(dest.y-a.y)*ratio);
      // 让路后只在玩家真正走开时归位，避免原地来回挪步。
      if(dist(p,next)<16||(fauna&&!fauna.dry(next)))continue;
      if(threats&&threats.some(u=>u.mob&&dist(next,u)<29))continue;
      if(Math.abs(next.x-a.x)>.025)a.face=next.x>a.x?1:-1;
      a.moving=dist(a,next)>.02;a.x=next.x;a.y=next.y
    }
  }
  // 事情都解决后的样子：河灯顺流、灯市挂起风灯、北河的渡船来回走。
  function scenery(c){
    const z=d.zone,t=d.weak?0:d.t,at=k=>DT.maps[z].points[k],inView=a=>Math.abs(a.x-p.x)<390&&Math.abs(a.y-p.y)<212;
    const oval=(x,y,w,h,fill,edge)=>DArt.oval(c,x,y,w,h,fill,edge,.8);
    const line=(x,y,u,v,col,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
    function lamp(x,y,tint='#e14b26'){
      oval(x,y,9,10,'#ffdc642c');oval(x,y,4.8,5.8,tint,'#652b20');oval(x,y+.5,2.3,4,'#ffd767');
      line(x-3.8,y-4.5,x+3.8,y-4.5,'#6f321c',1.25);line(x-3,y+4.5,x+3,y+4.5,'#6f321c',1.25);line(x,y+5,x,y+10,'#ffc859',1)
    }
    if(z==='peach'&&p.y>320)for(let j=0;j<5;j++){const v=(t*.032+.21*j)%1;lamp(660+45*v,555+219*v+7*Math.cos(t+j))}
    if(z==='sun'){
      ['#3ccca9','#f3a02c','#e35347'].forEach((col,j)=>lamp(428+j*14,577+Math.sin(t*3+j)*2,col));
      if(inView(at('tree')))for(let j=0;j<15;j++){const a=j*2.39;lamp(910+Math.sin(a)*158,220+Math.cos(a)*72+Math.sin(t*2+a)*3)}
    }
    if(z==='waste'&&p.y<478){const v=t/29%2,x=1148+314*(1-Math.abs(1-v));if(inView({x,y:271}))HollowLand.boat(c,x,271+Math.sin(t*1.7)*1.2,v>1)}
  }
  function draw(c){
    const battle=d.fight.info().battle;
    scenery(c);fauna?.draw(c);
    for(const a of crowd){
      if(Math.abs(a.x-p.x)>390||Math.abs(a.y-p.y)>212||!a.station&&dist(p,a)<3||a.path&&((!fauna&&battle)||d.weak))continue;
      PineRender.resident(d,a,!battle&&dist(p,a)<(a.post?240:99))
    }
  }
  function tick(dt){moveCrowd(dt);fauna?.tick(dt)}
  return {enter,tick,draw,residents:()=>crowd,residentsAt:locals,animals:()=>fauna?.animals||[],
    feed:()=>fauna?.canFeed()?{id:'pineFeed',label:'撒一把谷子',act:()=>fauna.feed()}:null}
};

// 动物只在松风村创建。活动半径、觅食点都相对于真实脚点，不参与选敌、寻路或战利品。
function pineWildlife(d,crowd){
  const p=d.p,animals=[],sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const free=(a,b)=>DT.clear('pine',a,b);
  // 居民和小动物尽量留在可见地面。岩壁、屋顶的绘制范围大于地基，
  // 水渠则允许玩家涉水，但鸡群和路人不会被挤到水中。只登记相交的小格。
  const cover=new Map();
  for(const o of PineLayout.objects){
    if(o.t!=='house'&&o.t!=='tree'&&o.t!=='groves')continue;
    const canopy=o.t==='tree'&&o.id<4;
    const width=canopy?o.w*.39:o.w*.5+8;
    const left=o.x-width,right=o.x+width,top=o.y-o.h-4,bottom=o.y+4;
    const box={left,right,top,bottom,canopy};
    for(let i=Math.floor(left/64);i<=right/64;i++)for(let j=Math.floor(top/64);j<=bottom/64;j++){
      const id=j*32+i;
      if(!cover.has(id))cover.set(id,[]);
      cover.get(id).push(box)
    }
  }
  function dry({x,y},open=false){
    if(x>662&&PineLayout.wet(x,y,7)&&!PineLayout.bridges.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t+4&&y<=b-4))return false;
    const group=cover.get((y>>6)*32+(x>>6));
    if(group)for(const o of group)if((open||!o.canopy)&&x>o.left&&x<o.right&&y>o.top&&y<o.bottom)return false;
    return true
  }
  function den(x,y){
    const initial=DT.snap('pine',x,y);
    if(dry(initial,true))return initial;
    for(let r=4;r<=52;r+=4)for(let i=0;i<12;i++){
      const q={x:x+Math.cos(i*.523599)*r,y:y+Math.sin(i*.523599)*r};
      if(dry(q,true)&&DT.free('pine',q.x,q.y)&&animals.every(a=>sq(a,q)>15**2))return q
    }
    return initial
  }
  function add(kind,x,y,size,face,pace,shy){
    const home=den(x,y),seed=animals.length*.873;
    const pad=({chick:3,hen:5,sheep:9,deer:9,hare:6})[kind]*size;
    const a={...home,kind,home,pad,size,face,pace,shy,seed,angle:seed,until:d.t+1+seed*.3,step:0};
    animals.push(a);return a
  }
  const hen=add('hen',363,711,1,1,10,11);
  add('chick',348,706,.93,1,15,9);
  add('chick',355,696,1,1,14,9);
  const flock=animals.slice();
  const sheep=[add('sheep',350,763,1,1,10,14),add('sheep',375,774,.81,-1,10,14)];
  add('hare',730,856,.86,1,17,31);
  add('hare',751,870,1,-1,18,34);
  add('deer',327,369,1,-1,15,46);
  add('deer',305,388,.71,1,18,39);
  add('hare',162,770,.9,1,17,34);
  add('hare',536,811,.96,1,17,35);
  // 走散的羊已经回栏，小兔也放了。
  add('hare',1220,710,.9,-1,16,22);
  let grain=null;
  const canFeed=()=>!grain&&!d.fight.info().battle&&sq(p,hen)<36**2&&free(p,hen);
  function feed(){
    if(!canFeed())return false;
    const r=Math.max(1,Math.sqrt(sq(p,hen)));
    grain={...DT.move('pine',p,(hen.x-p.x)*15/r,(hen.y-p.y)*15/r),until:d.t+6};
    for(const [i,a] of flock.entries()){
      const angle=i*2.094;
      const spot=DT.move('pine',grain,Math.cos(angle)*(i?6:9),Math.sin(angle)*(i?6:9));
      a.goal=free(a,spot)?spot:grain;
      a.until=grain.until;a.feeding=true;a.speed=30;
    }
    return true
  }
  function wander(a,away){
    const turn=away?Math.atan2(a.y-away.y,a.x-away.x):a.angle+=2.4;
    const origin=away?a:a.home,r=away?(a.shy>25?48:16):a.shy>25?20:10;
    for(const u of [0,.68,-.68,1.35,-1.35]){
      const dest={x:origin.x+r*Math.cos(turn+u),y:origin.y+r*.77*Math.sin(turn+u)};
      if(away&&sq(dest,a.home)>68**2||!free(a,dest)||!free(a.home,dest)||!dry(dest,true))continue;
      if(!dry({x:(a.x+dest.x)*.5,y:(a.y+dest.y)*.5}))continue;
      if(sq(dest,p)<a.shy**2||crowd.some(b=>sq(b,dest)<17**2)||animals.some(b=>a!==b&&sq(dest,b.goal||b)<(a.pad+b.pad+2)**2))continue;
      a.goal=dest;break
    }
    a.until=d.t+(away?1.7:3.2+Math.sin(a.angle));
    a.speed=away?(a.shy>25?60:31):a.pace;
  }
  function tick(dt){
    if(grain&&grain.until<d.t){
      grain=null;
      for(const a of flock)a.feeding=false
    }
    for(const a of animals){
      a.walk=false;
      if(Math.abs(p.x-a.x)>410||Math.abs(p.y-a.y)>238)continue;
      if(!a.feeding){
        const away=sq(p,a)<a.shy*a.shy?p:crowd.find(b=>sq(b,a)<13**2);
        if(away&&(!a.fleeUntil||a.fleeUntil<=d.t)&&free(a,away)){
          a.goal=null;wander(a,away);a.fleeUntil=d.t+.8
        }else if(!a.goal&&a.until<d.t)wander(a)
      }
      if(!a.goal){
        if(a.feeding&&grain)a.face=grain.x<a.x?-1:1;
        continue
      }
      const r=Math.sqrt(sq(a,a.goal)),k=Math.min(1,a.speed*dt/Math.max(.001,r));
      const dx=(a.goal.x-a.x)*k,dy=(a.goal.y-a.y)*k;
      let pos=DT.move('pine',a,dx,dy);
      // 受惊、归栏、吃谷子时也要看途中同伴的位置，避免两只动物叠在同一个脚点。
      const clear=q=>dry(q)&&!animals.some(b=>a!==b&&sq(q,b)<(a.pad+b.pad)**2&&sq(q,b)<sq(a,b));
      if(!clear(pos)){
        pos=null;
        for(const turn of [1,-1]){
          const side=DT.move('pine',a,-dy*turn,dx*turn);
          if(clear(side)&&sq(side,a)>.0001){pos=side;break}
        }
      }
      if(!pos){
        a.goal=null;a.until=d.t+.15;continue
      }
      const delta=Math.sqrt(sq(a,pos));
      if(Math.abs(pos.x-a.x)>.05)a.face=pos.x>a.x?1:-1;
      a.x=pos.x;a.y=pos.y;a.walk=delta>.01;a.step+=delta*(a.kind==='hare'?.42:.7);
      if(sq(a,a.goal)<.035||delta<.001)a.goal=null
    }
  }
  function draw(c){
    if(grain){
      c.fillStyle='#ffde73';
      for(let i=0;i<11;i++)c.fillRect(grain.x+Math.sin(i*9)*5,grain.y+Math.cos(i*2)*2,.95,.83);
    }
    for(const a of animals){
      if(Math.abs(p.x-a.x)>390||Math.abs(p.y-a.y)>220)continue;
      c.save();c.translate(a.x,a.y);c.scale(a.face*a.size,a.size);pineAnimal(c,a,d.t);
      if(a===sheep[1]){
        c.fillStyle='#c74928';c.fillRect(4,-8,6,1.5);
        c.beginPath();c.arc(7,-6,1.5,0,Math.PI*2);c.fillStyle='#f7ce6f';c.fill();
        c.strokeStyle='#824019';c.lineWidth=.55;c.stroke();
      }
      c.restore()
    }
  }
  return {draw,tick,animals,hen,canFeed,feed,dry}
}

function pineAnimal(c,a,t){
  const ink='#442d20',cream='#fff5da',gloss='#fffff5',warm='#d7ad7a',shade='#33251e55';
  const stride=a.walk?Math.sin(a.step):0,wave=t*2.8+a.seed;
  const bob=(a.walk?Math.abs(stride)*.64:Math.sin(wave)*.19);
  const eat=a.walk?0:Math.max(0,Math.sin(t*(a.feeding?8:3.6)+a.seed))**4;
  function oval(x,y,w,h,color,angle=0,width=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
    if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke()}
  }
  function line(x1,y1,x2,y2,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
  }
  function eye(x,y){
    oval(x,y,.8,1,'#271a16');oval(x+.22,y-.35,.26,.35,gloss)
  }
  if(a.kind==='hen'||a.kind==='chick'){
    const big=a.kind==='hen',scale=big?1:.59;
    c.scale(scale,scale);oval(.1,.1,6.7,1.7,shade);
    const v=big?eat*6.2:eat*3.7,x=(big?4.3:3.2)+v*.46,y=(big?-9.4:-7)+v-bob;
    for(const k of [-1,1]){
      const step=k*(1.4+stride*1.15);
      line(k,-3.9,step,-.5,'#864019',1.3);line(step,-.5,step+1,-.4,'#eda344',1)
    }
    if(big){
      oval(-5.5,-7.2-bob,1.6,3.7,'#244342',-.84,.7);
      oval(-5.3,-6.6-bob,1.3,3.1,'#5b7566',-1.23,.6)
    }
    oval(-.6,-5-bob,5.6,3.9,big?'#db7829':'#fcd05a',.1,.74);
    if(big){
      line(2,-6-bob,x,y,ink,5.6);line(2,-6-bob,x,y,'#ffd285',4.2);
      oval(x+.7,y+2,1,1.6,'#b42b22',0,.4);
      for(let i=-1;i<=1;i++)oval(x+1.13*i,y-2.6+Math.abs(i)*.55,.95,1.47,'#d43123',i*.4,.4)
    }
    oval(x,y,big?2.9:3.6,big?2.65:3.44,big?'#ffdf9d':'#ffe47a',0,.63);
    oval(x+3.05,y+.49,1.49,.8,'#f99b30',.18,.4);eye(x+.95,y-.36);
    oval(-1.5,-5.3-bob,3.48,2.25,big?'#ab4820':'#fff09f',-.35,.44);
    oval(-1.4,-6-bob,2.92,1,big?'#fcaa46':gloss,-.34);
    return
  }
  if(a.kind==='hare'){
    oval(0,.2,6,1.8,shade);
    const up=a.walk?Math.max(0,Math.sin(a.step))*3:bob,h=-7-up+eat*2.8;
    oval(-5,-4-up,2,2.3,gloss,0,.7);
    oval(-1,-4.3-up,5.6,4.2,cream,.15,.76);
    oval(-2.4,-1.14-up,3.4,1.31,warm,-.19,.55);
    for(const k of [-1,1]){
      const x=2.45+k*1.52-stride*2.1,rot=k*.3-stride*.46;
      oval(x,h-4,1.39,4.5,cream,rot,.64);oval(x,h-4,.68,3.1,'#ed9c8b',rot)
    }
    oval(3.4,h,3.7,3.32,gloss,0,.65);
    eye(4.65,h-.62);oval(6.8,h+.61,.68,.58,'#9a5246');return
  }
  const sheep=a.kind==='sheep';
  const leg=sheep?5.5:9.5,base=-(leg+3)-bob;
  oval(0,.25,10.7,2.8,shade);
  for(const i of [-1,1])for(const side of [-1,1]){
    const x=i*4.4+side*1.36,z=x+stride*i*side*2.1,y=-.3-(side<0?.9:0);
    line(x,base,z,y,ink,2.3);line(x,base,z,y-1.18,side<0?'#795436':'#c3976d',1.42)
  }
  if(sheep){
    oval(-8.1,base-1,2.35,2.61,cream,.28,.76);
    oval(-.6,base-.7,8.5,6.64,'#bc9874',0,.82);
    for(let j=0;j<7;j++){
      const angle=j*.9;oval(-.9+5.7*Math.cos(angle),base-1.55+3.3*Math.sin(angle),3.55,3.21,j<4?'#e7d7b9':cream);
    }
    oval(-1,base-2.47,6.4,3.65,cream);oval(-3,base-4,3.5,2.3,gloss);
    const x=7.47,y=base-1.2+eat*5;
    oval(x-3.6,y-1.4,2.8,1.3,'#836150',-.18,.63);
    oval(x,y,3.9,4.54,'#604339',-.42,.75);
    oval(x+.9,y+2.19,3.06,1.69,'#ae856b');oval(x+2.18,y+2.34,.5,.47,ink);
    eye(x+.84,y-.5);oval(x-.81,y-3.53,3.9,2.1,gloss,.14,.66);
    return
  }
  oval(-8.3,base-1.1,1.82,3.71,cream,-.62,.73);
  oval(-.5,base,9.37,5.41,'#b96331',.05,.81);
  oval(-.27,base+2.83,6.42,1.85,'#fed798',0);
  for(let j=0;j<6;j++)oval(-5+j*1.55,base-2+j%2*1.7,.8,.68,cream);
  const x=8.45+eat*2.37,y=base-7.6+eat*15;
  line(4,base,x,y,ink,6.53);line(4,base,x,y,'#bd6a34',5.36);
  if(a.size>.8){
    for(let i=0;i<2;i++){
      line(x-i*3,y-.8,x-2-i*3,y-7.2,'#714125',1.39);
      line(x-1-i*3,y-4,x+.8-i*3,y-6.2,'#714125',1.19)
    }
  }
  oval(x-3.1,y-1.78,3.2,1.47,'#f0bc75',.39,.63);
  oval(x,y,3.84,3.31,'#d69151',.4,.65);oval(x+2.38,y+1.79,2.94,1.75,cream,.49,.51);
  eye(x+.67,y-.43);oval(x+4.71,y+2.22,1.24,.87,ink)
}
