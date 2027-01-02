/* 唱诗女妖。哀歌躲石柱，紧接着钻三圈声浪；两轮之间断祷词、杀修女，保住石柱。
   石柱只挡声音，不挡路。影子和缺口按女妖当时站的位置现算，画面、判定、队友走位读同一组数。 */
(()=>{
  // 每根柱子最多挡四人。离女妖太近的柱子没有影子，所以坦克要把她带到四柱正中。
  const CAP=4,NEAR=125,WIDE=38,REACH=150,RISE=9;
  // 缺口每圈顺时针转四分之一圈，方向永远不变。
  const TURN=PI/2,R0=42,THICK=26;
  // 两档难度只差这张表：唱多久、转多快、缺口多宽、掉多少血、第几次失误灭团。队友怎么走是同一套。
  const RULE={
    normal:{dirge:7.5,bare:1.2,echo:.5,grow:.04,wind:3.4,gap:3.1,speed:[170,170,170],half:.52,ring:.85,rest:[28,24,21],slip:2,cap:3},
    heroic:{dirge:6,bare:1.7,echo:.45,grow:.13,wind:3,gap:2.9,speed:[190,190,255],half:.45,ring:1.2,rest:[26,21,18],slip:2,cap:2}
  };
  // 声浪没散之前治疗只剩这么多。撞一圈救得回来，连撞两圈就难了。
  const MEND=.35;
  const rule=g=>g.heroic?RULE.heroic:RULE.normal;
  // 表里写的是减伤前的量，满套装的人连护盾带减伤会吃掉一半。
  // 满血的人挨一下总能剩一口气：够狠的那几下先打一小段，量出他这会儿实际吃几成，剩下的按这个收口。
  function hurt(g,b,u,pct,name){
    if(!u.alive||g.state!=='play')return;
    const hit=v=>dealDmg(g,b,u,v,{raw:1,khEcho:1,khN:name}),pool=()=>u.hp+(u.shield||0),all=u.hpMax*pct,keep=u.hpMax*.1;
    if(u.hp<u.hpMax*.9||all<=pool()-keep)return hit(all);
    const first=Math.min(all*.4,u.hpMax*.35),had=pool();
    hit(first);
    if(!u.alive)return;
    // 有的减伤只管一下，第二段会更疼，多留两成余地。
    const k=clamp((had-pool())/first*1.25,.35,1),rest=Math.min(all-first,(pool()-keep)/k);
    if(rest>0)hit(rest)
  }
  const log=(n,k,v=1)=>{const s=n.songLog;s[k]=(s[k]||0)+v};

  /* ---------------- 石柱 ---------------- */
  const CORNERS=[[-168,-118],[168,-118],[168,118],[-168,118]];
  // 一轮换一个地方：正中、右、正中、左。她留在原地不动，里侧两根就贴着她，没有影子。
  function raise(g,b,n,at){
    const a=b.arena,way=[0,1,0,-1][n.round%4];
    let spot;
    for(const d of [170,110,55,0]){
      spot={x:a.x+way*d,y:a.y+70};
      if(CORNERS.every(([x,y])=>ntRoomHas(a,spot.x+x*1.62,spot.y+y*1.62,18)))break
    }
    n.spot=spot;
    n.posts=CORNERS.map(([x,y],i)=>({x:spot.x+x,y:spot.y+y,r:30,t:0,i,born:at,ready:at+RISE,gone:0,draw:post}));
    g.pillars=[...g.pillars.filter(p=>p.gone&&g.t-p.gone<9),...n.posts]
  }
  function crack(g,n,p){
    if(!p||p.gone)return;
    p.gone=g.t;ev(g,{k:'boom',kind:'circle',x:p.x,y:p.y,r:46,n:0})
  }
  // 影子是一段往外张开的梯形，从柱子背后开始，约一百五十码长。
  function shade(b,p,t){
    if(p.gone||t<p.ready)return null;
    const dx=p.x-b.x,dy=p.y-b.y,l=len2(dx,dy);
    return l<NEAR?null:{p,l,ux:dx/l,uy:dy/l}
  }
  const shades=(g,b,n)=>n.posts.map(p=>shade(b,p,g.t)).filter(Boolean);
  function under(b,s,u){
    const dx=u.x-b.x,dy=u.y-b.y,al=dx*s.ux+dy*s.uy;
    return al>s.l+12&&al<s.l+REACH&&Math.abs(dy*s.ux-dx*s.uy)<=WIDE*al/s.l
  }
  // 两片影子叠在一起时，算在离得近的那根上。
  function cover(b,list,u){
    let best=null,d=1e9;
    for(const s of list)if(under(b,s,u)&&dist(u,s.p)<d){best=s;d=dist(u,s.p)}
    return best
  }
  function seat(b,s,k){
    const al=s.l+(k===4?66:k<2?46:84),w=k===4?0:(k%2?1:-1)*(k<2?17:22);
    return {x:b.x+s.ux*al-s.uy*w,y:b.y+s.uy*al+s.ux*w}
  }

  /* ---------------- 哀歌 ---------------- */
  function dirge(g,b,n){
    // 开唱还活着的修女，各带走她守着的那根柱子。
    for(const q of n.nuns)if(g.byId[q.id]?.alive){crack(g,n,q.post);ntDismiss(g,q.id)}
    n.nuns=[];
    const r=rule(g),j=ntJob(g,b,'dirge',r.dirge);
    j.at=g.t+r.dirge;j.nudge=r.dirge*.55;j.come={};j.plan={};j.first=g.rnd()*TAU;
    b.swing=null;b.bc={id:'ntDirge',n:'哀歌',dur:r.dirge+.2,t:0,intr:0,hard:1};b.act='cast';b.actT=0;
    share(g,b,n,j);
    ntSay(g,'躲到石柱背后 · 每根四人',j.at);bpRound(g);
    if(n.court)n.court.stats.song++
  }
  // 队友分柱子：就近站，每根先只站三个，留一个空位给玩家。玩家走到哪根，那根满了就有人让开。
  function share(g,b,n,j){
    const list=shades(g,b,n),p=g.player,plan=j.plan;
    const team=liveP(g).filter(u=>u!==p);
    let mine=null;
    if(p.alive&&list.length){
      mine=cover(b,list,p)||list.reduce((a,s)=>dist(p,seat(b,s,4))<dist(p,seat(b,a,4))?s:a);
      plan[p.id]={s:mine,k:4}
    }
    const count=new Map(list.map(s=>[s.p,0]));
    for(const u of team){
      const v=plan[u.id],s=v&&list.find(s=>s.p===v.s.p);
      if(s){v.s=s;count.set(s.p,count.get(s.p)+1)}else delete plan[u.id]
    }
    const room=s=>(s===mine||list.length*3>=team.length?3:CAP)-count.get(s.p);
    const put=(u,s)=>{
      const used=new Set(team.filter(v=>v!==u&&plan[v.id]?.s.p===s.p).map(v=>plan[v.id].k));
      plan[u.id]={s,k:[0,1,2,3].find(k=>!used.has(k))??3};count.set(s.p,count.get(s.p)+1)
    };
    // 先让出玩家那根多出来的人，挑去别处最近的。
    while(mine&&count.get(mine.p)>3){
      let who=null,to=null,d=1e9;
      for(const u of team)if(plan[u.id]?.s.p===mine.p)for(const s of list)if(s!==mine&&count.get(s.p)<CAP){
        const v=dist(u,seat(b,s,0));if(v<d){d=v;who=u;to=s}
      }
      if(!who)break;
      count.set(mine.p,count.get(mine.p)-1);delete plan[who.id];put(who,to)
    }
    for(;;){
      let who=null,to=null,d=1e9;
      for(const u of team)if(!plan[u.id])for(const s of list)if(room(s)>0){
        const v=dist(u,seat(b,s,0));if(v<d){d=v;who=u;to=s}
      }
      if(!who)break;
      put(who,to)
    }
  }
  function silence(g,b,n,j){
    const r=rule(g),list=shades(g,b,n),held=new Map(list.map(s=>[s.p,[]])),bare=[];
    b.bc=null;
    for(const u of liveP(g)){
      const s=cover(b,list,u);
      if(s)held.get(s.p).push(u);else bare.push(u)
    }
    // 先到先得。玩家优先，多出来的是最后挤进去的队友。
    for(const a of held.values()){
      a.sort((u,v)=>(v===g.player)-(u===g.player)||(j.come[u.id]?.t??g.t)-(j.come[v.id]?.t??g.t));
      bare.push(...a.splice(CAP))
    }
    log(n,'哀歌');log(n,'躲柱人次',liveP(g).length);log(n,'没躲住',bare.length);
    if(bare.includes(g.player))log(n,'玩家没躲住');
    // 前几轮躲好的人只掉一两成，和没躲的七八成拉开。每唱一轮重一分，英雄第八轮起躲好也掉六七成，靠它卡输出。
    const echo=r.echo+r.grow*n.round;
    for(const a of held.values())for(const u of a)hurt(g,b,u,echo,'哀歌余音');
    for(const u of bare){
      hurt(g,b,u,r.bare,'哀歌');
      if(g.state!=='play')return;
      if(!u.alive)continue;
      u.ntMuteUntil=g.t+3;cancelCast(g,u);
      if(u.kind==='bot'){skMis(g,u,'hit');khCrewLearn(g,u,'dirge')}
    }
    // 唱完四根全碎，新的在下一个地方慢慢长出来。
    for(const p of n.posts)crack(g,n,p);
    n.round++;raise(g,b,n,g.t+4);
    // 你自己没躲住就算一次失误，只有你重伤，不给全队叠烙印。三个人以上没躲住才连累全队。
    const own=bare.includes(g.player),bad=own||bare.length>=3||bare.length>0&&!liveP(g).some(u=>!bare.includes(u));
    let warn='';
    if(bad){
      const why=own&&bare.length<3?'你没躲住哀歌':'哀歌 '+bare.length+' 人没躲住';
      log(n,'哀歌失误');
      if(own&&bare.length<3){
        n.faults=(n.faults||0)+1;
        if(n.faults>=r.cap)ntWipe(g,why+' · 第'+(r.cap===2?'二':'三')+'次失误，永夜吞没全团')
      }else ntFaultWave(g,'dirge',why);
      if(g.state!=='play'||!liveP(g).length)return;
      warn=r.cap-n.faults===1?'再错一次团灭':'还能错一次';
      const tip=(own?'你没躲住':bare.length+' 人没躲住')+' · '+warn;
      if(own)ntPlanFail(g,'dirge',tip);else{khReviewFault(g,'dirge');ntNote(g,false,tip)}
    }
    rings(g,b,n,j.first,bad,warn)
  }

  /* ---------------- 三圈声浪 ---------------- */
  function rings(g,b,n,first,bad,warn){
    const r=rule(g),j=ntJob(g,b,'songRing',r.wind+2*r.gap+4);
    j.x=b.x;j.y=b.y;j.half=r.half;j.bad=bad;j.hits=0;j.mine=0;j.nudge=99;j.woke={};
    j.list=r.speed.map((v,i)=>({i,v,go:g.t+r.wind+i*r.gap,a:first+i*TURN,done:{}}));
    b.swing=null;b.bc={id:'ntRing',n:'三圈声浪',dur:j.list[2].go-g.t+.35,t:0,intr:0,hard:1};b.act='cast';b.actT=0;
    // 刚错过一次的，先把还剩几次说清楚，不然马上被这句盖掉。
    ntSay(g,warn?warn+' · 快钻缺口':'钻缺口 · 顺时针转',j.list[2].go)
  }
  const reachOf=(w,t)=>R0+(t-w.go)*w.v;
  const gapOff=(j,w,u)=>angDiff(w.a,datan2(u.y-j.y,u.x-j.x));
  function sweep(g,b,n,j){
    const r=rule(g);
    let left=false;
    for(const w of j.list){
      const R=reachOf(w,g.t);
      if(R<R0){left=true;continue}
      for(const u of liveP(g)){
        if(w.done[u.id])continue;
        const d=dist(u,j);
        if(R-THICK/2>d+4){w.done[u.id]=1;log(n,'过圈人次');continue}
        if(R<750)left=true;
        if(R+THICK/2<d-4||Math.abs(gapOff(j,w,u))<=j.half)continue;
        w.done[u.id]=2;j.hits++;log(n,'过圈人次');log(n,'撞圈');
        hurt(g,b,u,r.ring,'声浪');
        ev(g,{k:'ntTerrorHit',key:'songRing',t:u.id});
        if(u===g.player){log(n,'玩家撞圈');j.mine++;ntPlanFail(g,'songRing','撞上声浪 · 从缺口钻')}
        else if(u.kind==='bot'){j.woke[u.id]=g.t+.35;skMis(g,u,'hit');khCrewLearn(g,u,'songRing')}
        if(g.state!=='play')return
      }
    }
    if(left)return;
    b.bc=null;ntDrop(g);log(n,'声浪');
    const calm=!j.bad&&!j.mine&&j.hits<=r.slip;
    if(calm){
      log(n,'失声');n.won++;n.weakK=1.25;n.weak=g.t+6;
      ntNote(g,true,'女妖失声 · 易伤');
    }else if(j.hits>=4){
      // 撞的人太多，整队叠一层永夜烙印，后面越来越疼。
      log(n,'声浪烙印');ntPlanBrand(g,b,'songRing');ntNote(g,false,'撞圈的人太多 · 永夜烙印')
    }
    // 血越少唱得越勤。
    n.next=g.t+r.rest[b.hp>b.hpMax*.5?0:b.hp>b.hpMax*.25?1:2];n.choir=g.t+(calm?4.5:2.5)
  }

  /* ---------------- 修女拆柱 ---------------- */
  function choir(g,b,n){
    n.choir=Infinity;
    for(let i=0;i<n.stage;i++){
      const p=n.posts[(n.round*2+i*2+1)%4],away=datan2(p.y-n.spot.y,p.x-n.spot.x);
      const s=ntSpawn(g,b,'nt_choir',ntNear(b,p.x+44*dcos(away),p.y+44*dsin(away),30),{hpK:2});
      // 站在柱子边上念，不追人。
      s.def={...s.def,ranged:2000};
      s.abil=[{a:{...s.abil[0].a,cast:2.9,cd:5.2},t:1.8+i*3.1}];
      n.nuns.push({id:s.id,post:p})
    }
    ntSay(g,'断祷词 · 杀修女保石柱',g.t+6)
  }
  function pray(g,b,n){
    for(const q of n.nuns){
      const s=g.byId[q.id];
      if(q.cast&&s?.bc!==q.cast){
        if(q.cast.t>=q.cast.dur){
          log(n,'漏断祷词');crack(g,n,q.post);ntNote(g,false,'祷词念完 · 碎了一根石柱');
          q.post=n.posts.filter(p=>!p.gone&&!n.nuns.some(v=>v!==q&&v.post===p)).sort((x,y)=>dist(x,s||b)-dist(y,s||b))[0]||null
        }
        q.cast=null
      }
      if(s?.alive&&s.bc?.intr)q.cast=s.bc
    }
    n.nuns=n.nuns.filter(q=>g.byId[q.id]?.alive)
  }

  /* ---------------- 主流程 ---------------- */
  function start(g,b,n){
    n.title='哀歌';n.round=0;n.nuns=[];n.songLog={};
    n.choir=Infinity;n.next=g.t+15;n.look=0;
    // 她平时隔着两百多码唱。这一战要坦克带位，改成贴着坦克走。
    n.was=b.def;b.def={...b.def,ranged:52};
    raise(g,b,n,g.t+1)
  }
  function tick(g,b,n){
    if(n.stage===1&&b.hp<=b.hpMax*.5){n.stage=2;ntNote(g,true,'双修女 · 一人守一根石柱')}
    const j=n.cast,s=n.court;
    // 核心机制快开始和进行时，重击与双坦考验让路。
    if(s&&(j||n.next-g.t<8.5)){
      if(s.clock)s.clock.cool=Math.max(s.clock.cool,g.t+(j?3:.3));
      if(j||n.next-g.t<4)s.next=Math.max(s.next,g.t+(j?3.5:.3))
    }
    if(j?.kind==='dirge'){
      const list=shades(g,b,n);
      for(const u of liveP(g)){
        const at=cover(b,list,u)?.p,o=j.come[u.id];
        if(!at)delete j.come[u.id];else if(o?.p!==at)j.come[u.id]={p:at,t:g.t}
      }
      if(g.t>=n.look){n.look=g.t+.2;share(g,b,n,j)}
      if(g.t>=j.at)silence(g,b,n,j);
      return
    }
    if(j?.kind==='songRing')return sweep(g,b,n,j);
    if(n.nuns.length)pray(g,b,n);
    if(g.t>=n.choir&&n.next-g.t>9)choir(g,b,n);
    if(g.t<n.next){
      if(n.next-g.t<4&&n.warned!==n.round){
        n.warned=n.round;
        ntSay(g,isTank(g,g.player)&&dist(b,n.spot)>60?'哀歌将至 · 拉进金圈':'哀歌将至 · 看好石柱',n.next)
      }
      return
    }
    if(s?.trial||s?.crush||b.stun>0)return;
    dirge(g,b,n)
  }

  /* ---------------- 队友怎么走 ---------------- */
  // 普通和英雄是同一套：每轮每人只判一次反应，就在这里判。
  // 走神的人不会整招站着不动：哀歌唱到一半看见别人都躲了，或者撞上一圈疼醒了，就会跟上。
  function awake(g,u,j){
    if(u.kind!=='bot')return true;
    const r=ntReacts(g,u,j);
    return g.t>=(j.woke?.[u.id]??j.t0+(r.forgot?j.nudge:r.late))
  }
  function hide(g,b,n,u,j){
    if(!awake(g,u,j))return 0;
    const v=j.plan[u.id];
    if(!v)return 0;
    const to=seat(b,v.s,v.k);
    return dist(u,to)<8&&under(b,v.s,u)?dutyStand(g,u):ntWalkTo(g,u,to,6)
  }
  // 钻缺口：挑一个赶得上的远近，站到缺口里离自己最近的那一边。钻过去再赶下一圈。
  function slip(g,b,n,u,j){
    if(!awake(g,u,j))return 0;
    const w=j.list.find(w=>!w.done[u.id]);
    if(!w){u.target=b.id;return dutyStand(g,u)}
    const next=j.list[w.i+1],spd=Math.max(110,u.spd||150)*(hasBuff(u,'slow')?.6:1),d0=dist(u,j);
    const melee=CLS[u.cls]?.auto?.melee,now=datan2(u.y-j.y,u.x-j.x);
    let best=null,bv=1e9;
    for(const R of melee?[74,100,140,190]:[d0,90,130,175,225,280]){
      if(R<60)continue;
      const tight=Math.max(.06,j.half-Math.max(.1,15/R));
      const a=w.a+clamp(angDiff(w.a,now),-tight,tight),x=j.x+R*dcos(a),y=j.y+R*dsin(a);
      if(!ntRoomHas(b.arena,x,y,16))continue;
      const go=len2(x-u.x,y-u.y)/spd,come=w.go-g.t+(R-THICK/2-R0)/w.v;
      let v=go+(come-go<.12?30-(come-go)*4:0);
      // 路上会不会迎头撞上这一圈。
      for(const k of [.3,.6,.85]){
        const X=lerp(u.x,x,k),Y=lerp(u.y,y,k),p={x:X,y:Y};
        if(reachOf(w,g.t+go*k)+THICK/2>dist(p,j)-4&&Math.abs(gapOff(j,w,p))>j.half)v+=20
      }
      // 下一圈转过去还来得及。太远的地方绕不过去。
      if(next){
        const turn=2*R*dsin(Math.max(0,TURN-tight*1.6)/2)/spd,slack=next.go-w.go+(R-R0)*(1/next.v-1/w.v);
        if(turn+.35>slack)v+=(turn+.35-slack)*6
      }
      if(melee)v+=Math.max(0,R-80)*.004;
      if(v<bv){bv=v;best={x,y}}
    }
    if(!best)return 0;
    return len2(best.x-u.x,best.y-u.y)<7?dutyStand(g,u):ntWalkTo(g,u,best,5)
  }
  function duty(g,b,n,u){
    const j=n.cast;
    if(j?.kind==='dirge')return hide(g,b,n,u,j);
    if(j?.kind==='songRing')return slip(g,b,n,u,j);
    if(!isTank(g,u)||b.target!==u.id||b.stun>0)return 0;
    // 把她领到四柱正中。永远只比她快一步，她跟上来再往前。
    const dx=n.spot.x-b.x,dy=n.spot.y-b.y,d=len2(dx,dy);
    if(d<24)return 0;
    u.target=b.id;
    const step=Math.min(d+60,b.r+u.r+74);
    return ntWalkTo(g,u,ntNear(b,b.x+dx/d*step,b.y+dy/d*step,24),9)
  }
  function target(g,b,n,u){
    if(n.cast||u===g.tank)return b;
    const q=n.nuns.find(q=>g.byId[q.id]?.alive);
    return q?g.byId[q.id]:b
  }

  /* ---------------- 画面 ---------------- */
  const art={};
  function sprite(key,w,h,fn){
    const old=art[key];
    if(old&&!old.ctx.isContextLost?.())return old.cv;
    const q=khTryLayer(w*2,h*2);if(!q)return null;
    q.ctx.scale(2,2);fn(q.ctx,w,h);art[key]=q;return q.cv
  }
  const poly=(c,p,fill,edge,w=1.4)=>{
    c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  };
  // 孔雀蓝石身、金箍、裂口的柱头。底边在 h-14。
  function shaft(c,w,h){
    const x=w/2,y=h-14,ink='#120f1f';
    const g=c.createLinearGradient(x-22,0,x+22,0);
    for(const [k,v] of [[0,'#1d3243'],[.3,'#5f8fa3'],[.48,'#a9cfd6'],[.66,'#466f86'],[1,'#172a3a']])g.addColorStop(k,v);
    poly(c,[x-27,y,x-24,y-11,x+24,y-11,x+27,y,x+18,y+9,x-18,y+9],'#3b4d5e',ink);
    poly(c,[x-24,y-11,x-21,y-17,x+21,y-17,x+24,y-11],'#8b7244',ink,1);
    poly(c,[x-19,y-17,x-17,y-101,x+17,y-101,x+19,y-17],g,ink);
    c.lineWidth=1.2;
    for(const k of [-11,-4,4,11]){c.strokeStyle=k<0?'#e2f6f733':'#0a162455';c.beginPath();c.moveTo(x+k,y-18);c.lineTo(x+k*.9,y-100);c.stroke()}
    for(const k of [y-36,y-86]){poly(c,[x-20,k,x+20,k,x+19,k-7,x-19,k-7],'#c39a52',ink,1);c.fillStyle='#ffe6a3';c.fillRect(x-12,k-6,15,1.6)}
    poly(c,[x-24,y-101,x-27,y-112,x-15,y-118,x-5,y-113,x+6,y-122,x+17,y-114,x+27,y-117,x+23,y-101],'#6f95a5',ink);
    poly(c,[x-15,y-118,x-5,y-113,x+6,y-122,x+17,y-114,x+3,y-108],'#b7d6da','#31505f',1);
    // 柱身的静音符，蓝光。
    c.strokeStyle='#9af7ee';c.lineWidth=2;c.beginPath();c.arc(x,y-61,8,0,TAU);c.moveTo(x-6,y-55);c.lineTo(x+6,y-67);c.stroke()
  }
  function rubble(c,w,h){
    const x=w/2,y=h-14,ink='#120f1f';
    for(const [dx,dy,s,col] of [[-20,1,11,'#3c5565'],[17,-2,13,'#4f7283'],[-3,-5,15,'#6f95a5'],[4,7,9,'#33495a'],[-27,9,6,'#587c8b'],[28,8,6,'#c39a52']])
      poly(c,[x+dx-s,y+dy,x+dx-s*.5,y+dy-s*.9,x+dx+s*.5,y+dy-s*.75,x+dx+s,y+dy-s*.1,x+dx+s*.3,y+dy+s*.45,x+dx-s*.6,y+dy+s*.4],col,ink,1.2)
  }
  // 由共用的柱子绘制按前后次序调用。长起来时从地里升，挡住自己时变淡。
  function post(c,p,t){
    const [x,y]=W2S(p.x,p.y),z=VIEW.z,w=84*z,h=150*z;
    if(p.gone){
      const k=clamp((t-p.gone-5)/4,0,1),im=sprite('rubble',84,70,rubble);
      if(!im||k>=1)return;
      c.save();c.globalAlpha*=1-k;c.drawImage(im,x-w/2,y-56*z,w,70*z);c.restore();return
    }
    const up=clamp((t-p.born)/RISE,0,1);
    if(up<=0)return;
    const im=sprite('shaft',84,150,shaft);if(!im)return;
    const P=G.player,near=P.alive&&P.y<p.y&&p.y-P.y<150&&Math.abs(P.x-p.x)<40;
    c.save();
    c.fillStyle='rgba(6,6,20,.45)';c.beginPath();c.ellipse(x,y+2,31*z,31*z*KY*.8,0,0,TAU);c.fill();
    if(near)c.globalAlpha*=.42;
    if(up<1){
      c.beginPath();c.rect(x-w,y-160*z,w*2,160*z+7*z);c.clip();
      const shake=Math.sin(t*38+p.i*2)*.9*z;
      c.drawImage(im,x-w/2+shake,y-136*z+(1-up)*132*z,w,h)
    }else c.drawImage(im,x-w/2,y-136*z,w,h);
    c.restore()
  }
  function shadePath(c,b,s){
    const q=[[s.l+12,-1],[s.l+REACH,-1],[s.l+REACH,1],[s.l+12,1]];
    c.beginPath();
    for(const [al,k] of q){const w=WIDE*al/s.l*k,[x,y]=W2S(b.x+s.ux*al-s.uy*w,b.y+s.uy*al+s.ux*w);c.lineTo(x,y)}
    c.closePath()
  }
  function ground(c,g,n,b,t){
    const j=n.cast,z=VIEW.z,p=g.player;
    c.lineJoin='round';
    if(j?.kind==='songRing')return waves(c,g,n,b,j,t);
    const soon=n.next-t;
    if(!j&&n.spot&&soon<22){
      // 金圈是女妖该站的地方。拉到了就暗下去，没到就闪。
      const ok=dist(b,n.spot)<=45,me=b.target===p.id,a=ok?.3:me?.65+.3*Math.sin(t*6):.55;
      c.save();c.globalAlpha*=a;
      ntDisk(c,n.spot,46,'#ffd873',ok?null:'#f0b43a30',me&&!ok?4:2);
      if(!ok){c.setLineDash([7,6]);ntDisk(c,n.spot,58,'#ffe9ad',null,1.5);c.setLineDash([])}
      c.restore()
    }
    for(const q of n.nuns){
      const s=g.byId[q.id];if(!s?.alive||!q.post)continue;
      const [x,y]=W2S(s.x,s.y),[X,Y]=W2S(q.post.x,q.post.y),k=q.cast?q.cast.t/q.cast.dur:0;
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle='#ff86df';c.lineWidth=q.cast?4:1.6;c.stroke();
      if(k){ntDisk(c,q.post,46,'#ff86df',null,2);ntDisk(c,q.post,46*k,'#ffc0ef','#e04fb455',2)}
    }
    if(j?.kind!=='dirge'&&!(soon<4))return;
    const list=shades(g,b,n),mine=cover(b,list,p);
    for(const s of list){
      const k=crowd(g,b,list,s),me=s===mine,full=k>=CAP&&!me;
      shadePath(c,b,s);
      c.fillStyle=j?me?'rgba(92,240,138,.42)':full?'rgba(255,88,80,.26)':'rgba(120,226,255,.26)':'rgba(120,226,255,.12)';c.fill();
      c.lineWidth=me?4:2.4;c.strokeStyle=me?'#a8ffb4':full?'#ff8a7c':'#a9f0ff';c.stroke()
    }
    // 贴着女妖的柱子没有影子，打叉。
    for(const q of n.posts)if(!q.gone&&t>=q.ready&&!list.some(s=>s.p===q)){
      const [x,y]=W2S(q.x,q.y);ntDisk(c,q,44,'#ff7466','#e03c2c30',2.5);
      c.strokeStyle='#ff9c8c';c.lineWidth=4;c.beginPath();
      for(const k of [-1,1]){c.moveTo(x-15*z*k,y-9*z);c.lineTo(x+15*z*k,y+9*z)}c.stroke()
    }
    if(!j)return;
    // 歌声一圈圈往外推，越临近越亮。
    const k=clamp(1-(j.at-t)/rule(g).dirge,0,1);
    c.save();ntYardClip(c,b.arena);
    for(let i=0;i<3;i++){
      const f=(t*.55+i/3)%1;
      c.globalAlpha=(1-f)*(.18+.4*k);ntDisk(c,b,50+f*430,'#f59ce0',null,3)
    }
    c.restore();
    notch(c,b,j.first,rule(g).half,t,.35+.65*k)
  }
  const crowd=(g,b,list,s)=>{let k=0;for(const u of g.party)if(u.alive&&cover(b,list,u)===s)k++;return k};
  // 第一圈的缺口提前在她脚边亮出来。
  function notch(c,b,a,half,t,al){
    const [x,y]=W2S(b.x,b.y),z=VIEW.z;
    c.save();c.globalAlpha*=al;c.translate(x,y);c.scale(z,z*KY);
    c.lineWidth=9;c.strokeStyle='#ff77cf';c.beginPath();c.arc(0,0,64,a+half,a-half+TAU);c.stroke();
    // 箭头放到人堆外面，描黑边。
    const k=4*Math.sin(t*7);
    c.rotate(a);c.lineWidth=5;c.strokeStyle='#0d2418';c.fillStyle='#8dffb6';
    for(const d of [118,150]){c.beginPath();c.moveTo(d+34+k,0);c.lineTo(d+k,-25);c.lineTo(d+9+k,0);c.lineTo(d+k,25);c.closePath();c.stroke();c.fill()}
    c.restore()
  }
  function waves(c,g,n,b,j,t){
    const z=VIEW.z,p=g.player,[x,y]=W2S(j.x,j.y);
    const w=j.list.find(w=>!w.done[p.id]),h=j.half;
    c.save();ntYardClip(c,b.arena);c.translate(x,y);c.scale(z,z*KY);
    const wedge=(q,fill,edge,lw)=>{
      c.beginPath();c.moveTo(R0*dcos(q.a-h),R0*dsin(q.a-h));
      c.lineTo(470*dcos(q.a-h),470*dsin(q.a-h));c.arc(0,0,470,q.a-h,q.a+h);c.lineTo(R0*dcos(q.a+h),R0*dsin(q.a+h));
      if(fill){c.fillStyle=fill;c.fill()}c.lineWidth=lw;c.strokeStyle=edge;c.stroke()
    };
    // 该钻的缺口整条亮绿，再下一个只描虚边。
    const next=w&&j.list[w.i+1];
    if(next){c.setLineDash([12,11]);wedge(next,'','rgba(168,236,255,.55)',2.5);c.setLineDash([])}
    if(w)wedge(w,'rgba(90,240,140,.20)','rgba(160,255,178,.9)',3);
    for(const q of j.list){
      const R=reachOf(q,t);
      if(R<R0||R>760)continue;
      const a=q.a+h,e=q.a-h+TAU;
      c.globalAlpha=R>560?clamp((760-R)/200,.15,1):1;
      for(const [lw,col] of [[THICK+8,'rgba(28,6,34,.55)'],[THICK,q.v>210?'#ff5f6e':'#e253b8'],[THICK*.4,q.v>210?'#ffc2a8':'#ffb6ec']]){
        c.lineWidth=lw;c.strokeStyle=col;c.beginPath();c.arc(0,0,R,a,e);c.stroke()
      }
      // 缺口两头用亮色收口。
      c.lineWidth=9;c.strokeStyle='#fff3a0';
      for(const k of [a,e]){
        c.beginPath();c.moveTo((R-THICK*.85)*dcos(k),(R-THICK*.85)*dsin(k));c.lineTo((R+THICK*.85)*dcos(k),(R+THICK*.85)*dsin(k));c.stroke()
      }
      c.globalAlpha=1
    }
    // 起手时女妖脚边一段弧箭头，指明往哪边转。
    if(w){
      c.lineWidth=7;c.strokeStyle='#fff3a0';c.beginPath();c.arc(0,0,60,w.a+.1,w.a+1.25);c.stroke();
      const k=w.a+1.3;c.translate(60*dcos(k),60*dsin(k));c.rotate(k+PI/2);
      c.fillStyle='#fff3a0';c.beginPath();c.moveTo(15,0);c.lineTo(-6,-13);c.lineTo(-6,13);c.closePath();c.fill()
    }
    c.restore()
  }
  function top(c,g,n,b,t){
    const j=n.cast,p=g.player,z=VIEW.z;
    const say=(u,s,col,up)=>{const [x,y]=W2S(u.x,u.y);txt(c,s,x,y-up*z,'700 14px '+FONT,col,'center',3.5)};
    if(!j){
      if(n.spot&&n.next-t<22&&b.target===p.id&&dist(b,n.spot)>45){
        const [x,y]=W2S(n.spot.x,n.spot.y);txt(c,'把女妖拉到这里',x,y+5,'700 13px '+FONT,'#ffe39a','center',3.5)
      }
      return
    }
    if(j.kind==='dirge'){
      const list=shades(g,b,n),mine=cover(b,list,p);
      for(const s of list){
        const k=crowd(g,b,list,s),me=s===mine,q=seat(b,s,4);
        let [x,y]=W2S(q.x,q.y);
        // 左上角有按钮，数字往石柱那边让一让。
        if(x<288&&x>150&&y<205)x=288;
        txt(c,k+'/'+CAP,x,y+6,'800 19px '+FONT,k>=CAP?'#ff8d7c':me?'#b6ffbf':'#dcfbff','center',4.5)
      }
      if(p.alive){
        const over=mine&&crowd(g,b,list,mine)>CAP;
        say(p,mine?over?'这根挤了 · 换一根':'躲好了':'躲到石柱背后',mine&&!over?'#b6ffbf':'#ff9a86',92)
      }
      return
    }
    const w=j.list.find(w=>!w.done[p.id]);
    if(!w||!p.alive)return;
    const ok=Math.abs(gapOff(j,w,p))<=j.half;
    say(p,ok?'站稳 · 等它过去':'去绿色缺口',ok?'#b6ffbf':'#ffe39a',92)
  }
  function status(g,b,n){
    const j=n.cast;
    if(j?.kind==='dirge')return '哀歌 · 每根石柱挡四人';
    if(j?.kind==='songRing'){
      const i=j.list.findIndex(w=>!w.done[g.player.id]);
      return i<0?'三圈都过了':'第 '+(i+1)+' 圈 · 顺时针转'
    }
    const left=n.posts.filter(p=>!p.gone).length;
    if(n.nuns.length)return '修女 '+n.nuns.length+' · 石柱剩 '+left;
    return left<4?'石柱剩 '+left+' 根':'石柱完好'
  }
  function reset(g,b,n){
    g.pillars=[];
    if(n.was)b.def=n.was;
    if(b.bc?.id==='ntDirge'||b.bc?.id==='ntRing')b.bc=null
  }

  NT_DEADLY.add('nt_siren');
  // 没躲住的人当场掉八成血，失误本身不再另补一次全团重击。
  NT_HERO_FAULT.dirge=['哀歌没躲住',0];
  ntPlan('nt_siren',{
    name:'哀歌',title:'哑者',hardTip:'每轮都躲住哀歌，一圈声浪都没撞上',remove:['失声回音'],
    notes:['把女妖拉进金圈，四柱才都有影子','开唱前抬满，躲稳再刷','断祷词，杀修女保石柱，再钻缺口'],
    fault:['哀歌没躲住','躲到石柱背后，每根只挡四人'],
    area:{start,tick,duty,target,ground,top,status,reset},
    cap:[RULE.normal.cap,RULE.heroic.cap],rule:RULE,task:g=>g.night?.cast,
    // 声浪没散之前几乎加不上血。带着余音的伤，撞一圈剩个血皮，连撞两圈就倒。
    heal:(g,b,s,src,tg,v)=>g.night?.cast?.kind==='songRing'?v*MEND:v,
    block(g,u,id){if(u.ntMuteUntil>g.t&&ntCanCount(id))return 'mute'}
  });
  KH_RELAY_DUTIES.nt_siren=['拉进金圈，断音前开减伤','躲稳再刷，断音后原坦抬过半血','杀修女保石柱，钻完一圈顺时针转'];
  KH_REVIEW.dirge=['哀歌没躲住','躲到石柱背后，每根只挡四人，满了换一根'];
  KH_REVIEW.songRing=['撞上声浪','从缺口钻过去，下一个缺口永远在顺时针那边'];
})();
