// 人生档案决定去哪，街上的时间只管走位和表演。进出副本和换角色都不会向存档写动作。
const khStreet=(()=>{
  const posts={
    // 东西两城的店面、阶梯、石门不在同一位置。站位留出行走和点击的空隙。
    seal:[['shop',321,609],['shop',519,637],['rest',605,594],['arena',755,647],
      ['arena',838,585],['bg',1013,602],['bg',1195,599],['square',1280,646],
      ['gate',1382,579],['dg',1468,602],['dg',1547,668],['square',1640,661]],
    star:[['shop',293,598],['shop',467,650],['rest',545,578],['arena',718,636],
      ['arena',810,561],['bg',983,546],['bg',1156,572],['square',1236,642],
      ['gate',1312,551],['dg',1413,604],['dg',1502,658],['square',1618,645]]
  };
  const going={gate:'走向城门',dg:'赶往集合石',shop:'去找商人',arena:'去练身手',bg:'前往战场',square:'在广场散步',rest:'去街边歇脚'};
  const here={gate:'在城门等人',dg:'在集合石候队',shop:'在摊前看货',arena:'在练招',bg:'在等战场开场',square:'在广场看热闹',rest:'坐在街边歇脚'};
  const paired={师父:'向师父请教',徒弟:'给徒弟示范',同门:'和同门练招',固定搭档:'与搭档碰头',对手:'和对手切磋',老友:'和老友叙旧',同会:'和会友商量行程'};
  const near=(p,q)=>Math.abs(p.x-q.x)+.5*Math.abs(p.y-q.y);
  const activity=a=>a.bio.place===a.post?a.bio.action:here[a.post];
  function show(S,a,j,arrive,t){
    const [where,x,y]=posts[S.fac][j];
    a.slot=j;a.post=where;
    const goal={x:clamp(x,S.left,S.right),y};
    a.goal=arrive?null:goal;
    if(arrive){a.x=goal.x;a.y=y}
    a.action=arrive?activity(a):going[where];
    a.stop=t+9+a.seed()*17;
    a.facing=where==='rest'?1:where==='square'?(x<900?1:-1):x<S.npcs[['gate','shop','dg','arena','bg'].indexOf(where)].x?1:-1;
    if(arrive){
      a.dir=a.facing;
      if(where==='arena'||where==='bg'){a.pose='practice';a.poseAt=t+a.seed()*3}
      if(where==='shop'){a.pose='wave';a.poseAt=t+a.seed()*4}
      if(a.seed()>.68)a.stop=t+2+a.seed()*7
    }
  }
  function station(S,a){
    let best=-1,score=-1e4;
    for(const [j,[post,x,y]] of posts[S.fac].entries()){
      if(j===a.slot||S.people.some(m=>m.slot===j))continue;
      if(x<S.left-28||x>S.right+28)continue;
      let v=a.seed()*4;
      if(a.bio.place===post)v+=12;
      if(post==='square'&&a.mount)v+=12;
      if(post==='dg'&&S.evening)v+=4;
      if(post==='rest'&&S.quiet)v+=3;
      if(Math.abs(x-S.me.x)<(khRideOf(CH)?132:94)&&Math.abs(y-S.me.y)<100)v-=10;
      for(const b of S.people){
        const spot=posts[S.fac][b.slot];if(!spot)continue;
        const d=Math.abs(spot[1]-x)+.45*Math.abs(spot[2]-y);
        if(d<60)v-=30;
        if(d<154){
          const link=a.friends.find(k=>k.i===b.i);
          if(link)v+=link.label==='闹别扭'?-32:14;
        }
      }
      if(v>score){best=j;score=v}
    }
    return best
  }
  function leave(S,a,t,delay=0){
    a.slot=-1;a.road='out';a.start=t+delay;a.action='去城外历练';a.ride='';a.say=null;
    a.goal={x:S.lane.x+14,y:S.lane.base+5};
  }
  function refresh(S,W,t){
    const at=socNow(),h=socHour(at),day=socDayN(at);
    S.evening=h>=19&&h<23;S.quiet=h<7||h>=23.5;
    const members=new Set(CH.guild?.mem?.map(m=>m.i));
    const on=socOnlineList(W,S.fac,at),active=new Set(on.map(p=>p.i));
    // 只挑当天有空并且确实在线的人。超过一分钟的空档根据现在的作息重排。
    const slots=posts[S.fac].filter(q=>q[1]>=S.left-28&&q[1]<=S.right+28).length;
    const busy=S.evening?10:h>=13&&h<19?9:S.quiet?4:8;
    const want=Math.min(FX.low?(S.evening?6:5):busy,busy,on.length,slots-1);
    const reset=t-S.sync>60||S.hour!=null&&Math.abs(h-S.hour)>1||S.day!=null&&day!==S.day;
    S.sync=t+3;S.hour=h;S.day=day;
    S.people=reset?[]:S.people.filter(a=>active.has(a.i)&&!a.gone);
    S.people.length=Math.min(S.people.length,Math.max(0,want));
    const first=!S.people.length;
    let stock=S.people.map(a=>a.i);
    if(!S.swap||reset)S.swap=t+22;
    if(t>S.swap&&S.people.length>=want&&on.length>want){
      const visitors=S.people.filter(a=>!a.road&&!a.seeing&&!(a.meet>t));
      const a=visitors.find(m=>m.post==='dg'||m.post==='gate')||visitors.find(m=>!m.known)||visitors[0];
      if(a){
        const b=visitors.find(m=>m!==a&&near(a,m)<156&&a.friends.some(q=>q.i===m.i&&q.label!=='闹别扭'))||
          visitors.find(m=>m!==a&&near(a,m)<171&&['gate','dg'].includes(m.post)&&!a.friends.some(q=>q.i===m.i&&q.label==='闹别扭'));
        leave(S,a,t);
        if(b&&S.people.length>5){leave(S,b,t,1.08);a.action=b.action='结伴出城'}
        S.departed=[a.i,b?.i];
        S.swap=t+24+a.seed()*17;
      }
    }
    if(S.people.length<want){
      const rot=socR(W.seed,day,Math.floor(h*12),903);
      const pool=on.filter(p=>!stock.includes(p.i)).map(p=>{
        const known=khRelRank(CH.khRel?.people?.[p.i],at);
        const guild=members.has(p.i);
        const v=rot()*10+Math.min(5,known)*1.7+(guild?3:0)-(S.departed?.includes(p.i)?25:0);
        return {p,v,known,guild}
      }).sort((a,b)=>b.v-a.v);
      while(pool.length&&S.people.length<want){
        const {p,known,guild}=pool.shift(),lv=socLv(W,p,at),seed=socR(W.seed,p.i,day,734);
        const bio=khAimProfile(W,p,at),friends=khKinLinks(W,p,at);
        const a={role:'folk',i:p.i,n:p.n,lv,bio,known,guild,seed,friends,speed:89+seed()*28,
          style:khRelTraits(p)[0],mount:bio.ride||((p.wing&&'emberwing')||''),ride:'',mv:0,dir:1,step:0};
        const j=station(S,a);if(j<0)break;
        const fromGate=!first||S.people.length===want-1&&want>=5;
        show(S,a,j,!fromGate,t);
        if(fromGate){
          a.x=S.lane.x+22;a.y=S.lane.gate+18;a.action='刚从城外回来';a.road='in';
          a.start=t+S.people.filter(b=>b.road==='in').length*1.18;
          a.end=a.goal;a.goal={x:S.lane.x+22,y:S.lane.base+6};
        }
        S.people.push(a);
        // 尽量让彼此熟悉的同伴同时出现，不把尚未登录的师徒硬拉到场上。
        if(S.people.length%2&&pool.length){
          const match=pool.findIndex(x=>a.friends.some(k=>k.i===x.p.i&&k.label!=='闹别扭'));
          if(match>0)pool.unshift(pool.splice(match,1)[0])
        }
      }
    }
    for(const a of S.people){
      if(!a.bioAt||t>=a.bioAt){
        const p=W.P[a.i];a.guild=members.has(p.i);
        if(a.bioAt){
          a.lv=socLv(W,p,at);a.bio=khAimProfile(W,p,at);a.friends=khKinLinks(W,p,at);
          a.mount=a.bio.ride||(p.wing?'emberwing':'')
        }
        a.bioAt=t+17+a.seed()*8
      }
    }
  }
  const exchanges={
    师父:['师父，再教我一遍？','先看我的起手。'],徒弟:['跟着我，慢一点。','这一招我记住了！'],
    同门:['一起练两手？','好，我先起手。'],对手:['再来一场？','这回换我先。'],
    老友:['好久没见，忙什么呢？','走，边走边聊。'],固定搭档:['人到齐就出发。','我在这儿，别急。'],
    同会:['公会晚上集合吗？','我去问问团长。'],同伴:['一起去看看？','等我收拾好。']
  };
  function speak(S,a,t,line,other,answer){
    if(!line||a.road)return;
    a.say={text:line,until:t+3.45};
    if(other&&answer)other.say={text:answer,from:t+3.6,until:t+6.5};
    S.nextTalk=t+7+a.seed()*4
  }
  function pair(S,t){
    let best=0,u,v,label;
    for(const a of S.people){
      if(a.goal||a.seeing||a.ride||a.post==='rest'||a.meet>t||a.again>t)continue;
      for(const b of S.people){
        if(a===b||b.goal||b.seeing||b.ride||b.post==='rest'||b.meet>t||b.again>t||near(a,b)>161||Math.abs(a.x-b.x)<62)continue;
        const link=a.friends.find(q=>q.i===b.i)?.label;
        if(link==='闹别扭')continue;
        const n=(link?10:0)+(a.post===b.post?5:0)+a.seed();
        if(n>best){u=a;v=b;label=link;best=n}
      }
    }
    if(!u)return;
    const duel=label==='对手'||(!label&&u.post==='arena'&&v.post==='arena');
    const [line,answer]=exchanges[label]||(duel?exchanges.对手:u.post==='shop'?['这边的东西怎么样？','看看再决定。']:u.post==='dg'?['还等几个人？','我去集合石看看。']:exchanges.同伴);
    for(const a of [u,v]){
      const b=a===u?v:u;
      const link=a.friends.find(q=>q.i===b.i)?.label;
      a.meet=t+6.8;a.again=t+14;a.stop=Math.max(a.meet+.8,a.stop);a.dir=b.x>a.x?1:-1;
      a.action=duel?'正在切磋':paired[link]||'在街边交谈';
      a.pose=duel||link==='徒弟'?'practice':'wave';a.poseAt=t+(a===u?0:duel?.72:3.5);
    }
    speak(S,u,t,line,v,answer)
  }
  function notice(S,t,id){
    const M=KH_MOUNTS[id],P=S.me;
    if(!M||M.q<3||P.mv>.08||P.y<S.lane.base-10||S.noticed?.[id]>t||S.people.some(m=>m.say?.until>t||m.seeing))return;
    let a,dest,score=-1e3;
    for(const m of S.people){
      if(m.road||m.meet>t||m.ride||m.goal)continue;
      const d=near(m,P);if(d>510)continue;
      const dir=m.x>P.x?1:-1;
      const spot={x:clamp(P.x+dir*148,S.left,S.right),y:clamp(P.y-6,S.lane.base+19,667)};
      if(Math.abs(spot.x-P.x)<113||S.people.some(b=>b!==m&&near(b,spot)<78)||S.npcs.some(b=>near(b,spot)<62))continue;
      const quiet=m.style==='高冷'||m.style==='佛系';
      const crowded=S.npcs.some(b=>b.look&&Math.abs(b.x-spot.x)<85)||S.people.some(b=>b!==m&&!b.goal&&Math.abs(b.x-spot.x)<72);
      const value=(m.bio.wish===id?7:m.bio.type==='mount'?5:0)+(m.known||0)+(m.guild?2:0)-(quiet?3:0)-(crowded?7:0)-d/82;
      if(value>score){a=m;score=value;dest=spot}
    }
    if(!a)return;
    (S.noticed||(S.noticed={}))[id]=t+90;
    a.seeing=id;a.goal=dest;a.action='走近看'+M.n;a.stop=t+9;
  }
  function arrive(S,a,t){
    a.goal=null;a.stop=t+10+a.seed()*16;
    if(a.road==='out'){a.road='bridge';a.goal={x:S.lane.x+4,y:S.lane.gate+9};return}
    if(a.road==='bridge'){a.gone=true;return}
    if(a.road==='in'){a.road='';a.goal=a.end;a.end=null;a.action=going[a.post];return}
    if(a.seeing){
      const id=a.seeing,n=KH_MOUNTS[id].n;
      a.dir=S.me.x>a.x?1:-1;
      if(khRideOf(CH)===id&&near(a,S.me)<225){
        a.action='端详'+n;a.stop=t+4.5;
        const line=id==='jukun'?(a.bio.type==='mount'?'巨鲲！你也听过北冥的回响？':a.guild?'看，咱们的巨鲲游过城门了！':'刚才那阵潮声，是这头巨鲲？'):
          a.mount===id?'缘分！我也骑'+n+'。':a.guild?'咱们会里也有'+n+'啦！':a.known>=3?'这身行头跟'+n+'真搭。':
          a.bio.wish===id||a.bio.type==='mount'?n+'！我也想骑。':a.style==='好胜'?'骑上'+n+'跟我赛一场？':
          a.style==='话痨'?'能让我摸摸'+n+'吗？':id==='kunpeng'?'这就是传说中的鲲鹏？':n+'，好气派。';
        a.pose='wave';a.poseAt=t;
        if(a.style!=='高冷'&&a.style!=='佛系')speak(S,a,t,line)
      }else a.stop=t;
      return
    }
    a.dir=a.facing;a.action=activity(a);
    if(a.post==='arena'||a.post==='bg'){a.pose='practice';a.poseAt=t+.4}
    if(a.post==='shop'){a.pose='wave';a.poseAt=t+.2}
  }
  function step(S,t,dt,id){
    const W=SAVE.soc;
    if(!W?.P)return;
    if(S.resync||t>=S.sync||S.low!==FX.low){S.resync=false;S.low=FX.low;refresh(S,W,t)}
    if(t>=(S.plan||0)){
      S.plan=t+.45;
      if(id)notice(S,t,id);
      let moving=0;
      for(const a of S.people)if(a.goal)moving++;
      for(const a of S.people){
        if(a.goal||a.gone||a.meet>t)continue;
        if(a.meet){a.meet=0;a.action=activity(a);a.dir=a.facing}
        const ride=a.mount&&a.post==='square'&&!a.seeing&&near(a,S.me)>163;
        if(ride&&!a.ride&&!S.people.some(b=>b.ride))a.ride=a.mount;
        if(a.ride&&(!ride||a.ride!==a.mount)){a.ride='';a.action=activity(a)}
        if(a.ride)a.action='展示'+KH_MOUNTS[a.ride].n;
        if(a.stop<=t&&moving<(FX.low?2:3)){
          const j=station(S,a);if(j<0)continue;
          a.ride='';a.seeing='';show(S,a,j,false,t);moving++
        }
      }
      if(t>=S.nextTalk&&!S.route.length&&!S.stick&&!S.people.some(a=>a.seeing&&a.goal)){
        pair(S,t);
        if(t>=S.nextTalk){
          const a=S.people.find(m=>!m.road&&!m.seeing&&!m.goal&&m.style!=='高冷'&&(!m.spoke||m.spoke<t-36));
          if(a){a.spoke=t;speak(S,a,t,a.ride?'看，它听见我们说话了。':a.bio.line)}
          else S.nextTalk=t+3
        }
      }
    }
    for(const a of S.people){
      if(a.gone||a.start>t)continue;
      if(!a.goal){a.mv=Math.max(0,a.mv-dt*7);continue}
      const dx=a.goal.x-a.x,dy=(a.goal.y-a.y)*2.3,d=Math.hypot(dx,dy),v=a.speed*dt;
      if(d<=v){a.x=a.goal.x;a.y=a.goal.y;arrive(S,a,t);continue}
      a.x+=dx*v/d;a.y+=dy*v/d;
      if(Math.abs(dx)>2)a.dir=dx>0?1:-1;
      a.mv=Math.min(1,a.mv+dt*7);a.step+=v*.061
    }
  }
  // 按画面内的人保留少量姿态图。共用融合版笔触，省电档简化步态，每帧最多新画两张。
  function paint(a,key,frame,steps){
    const tile=a.tile,L=tile.L,px=tile.px;
    const riding=key==='ride',w=riding?194:110,h=riding?148:110;
    const cv=mkCv(w*px,h*px),c=cv.getContext('2d');
    c.scale(px,px);c.translate(w/2,h-9);
    if(riding)khDrawRider(c,0,0,L,{t:1.5,s:.86,dir:1,noShadow:true},a.ride);
    else{
      const seated=key==='sit',walk=key==='walk',gesture=key==='wave'||key==='practice';
      let y=0;
      if(seated){
        const leg=FIG.mountLeg(L)*FIG_K;y=leg*.31;
        c.strokeStyle='#241922';c.lineWidth=1.4;c.fillStyle='#925435';
        for(const x of [-15,7]){c.fillRect(x,-leg*.64,4,leg*.64);c.strokeRect(x,-leg*.64,4,leg*.64)}
        c.fillStyle='#b67c49';c.fillRect(-19,-leg*.74,34,4);c.strokeRect(-19,-leg*.74,34,4);
      }
      const act=gesture?{k:key==='practice'?L.O.act||'slash':'greet',p:[.18,.42,.58,.82][frame],preview:true}:null;
      FIG.draw(c,0,y,L,{s:FIG_K,t:1.2,a:0,dir:1,act,ph:walk?TAU*frame/steps:0,mv:walk?1:0,
        riding:seated?{trim:'#936348'}:null,battle:true,noShadow:true,passive:true,effects:false})
    }
    return {cv,w,h}
  }
  function folk(c,S,a,X,Y,s,t,z,tags,bodies){
    if(a.gone||a.road==='in'&&a.start>t)return;
    const p=SAVE.soc.P[a.i];if(!p)return;
    const low=FX.low,steps=low?4:6;
    const px=low?1:Math.min(1.75,Math.max(1.25,Math.round(PXS*3)/4));
    if(!a.tile||a.tile.lv!==a.lv||a.tile.px!==px){
      const L=socLook(p,a.lv);
      a.tile={lv:a.lv,px,L,hh:(FIG.height(L.B)+FIG.top(L))*FIG_K*.71,frames:{}}
    }
    const tile=a.tile,wait=t-a.poseAt,phase=wait>=0?wait%1.48:2;
    const kind=a.mv>.15?'walk':a.ride?'ride':a.post==='rest'&&!a.seeing?'sit':
      wait<3&&phase<1.08?a.pose:'idle';
    const pose=kind==='walk'?Math.floor(a.step*steps/TAU)%steps:
      kind==='wave'||kind==='practice'?Math.min(3,Math.floor(phase*4)):0;
    const key=kind==='ride'?a.ride:kind+pose;
    let frame=tile.frames[key];
    if(!frame&&S.budget>0){S.budget--;frame=tile.frames[key]=paint(a,kind,pose,steps)}
    if(!frame)frame=tile.prev;
    if(!frame)return;
    tile.prev=frame;
    const mount=kind==='ride',w=mount?47:19;
    const line=!S.route.length&&!S.stick&&!a.road&&a.say?.until>t&&!(a.say.from>t)?a.say.text:'';
    // 交会时半隐路人，保留玩家的装备外形和落脚点。
    let fade=Math.min(1,Math.max(.24,near(a,S.me)/(khRideOf(CH)?122:83)));
    if(a.goal){
      for(const b of S.npcs)if(b.look)fade=Math.min(fade,Math.max(.36,near(a,b)/68));
      for(const b of S.people)if(!b.goal)fade=Math.min(fade,Math.max(.38,near(a,b)/(b.ride?98:64)))
    }
    const bridge=a.road==='in'||a.road==='bridge'?clamp((a.y-S.lane.gate-10)/44,0,1):1;
    s*=mount?1.03:S.people.length>7?.9:.98;
    c.save();c.globalAlpha*=Math.min(fade,bridge);c.translate(X,Y);c.scale(a.dir*s,s);
    if(!mount){c.fillStyle='#110d2180';c.beginPath();c.ellipse(0,1,16,4,0,0,TAU);c.fill()}
    if(line){
      c.strokeStyle='#ffda87d4';c.lineWidth=1.3;
      c.beginPath();c.ellipse(0,1,mount?38:21,mount?8:5,0,0,TAU);c.stroke()
    }
    c.drawImage(frame.cv,-frame.w/2,9-frame.h,frame.w,frame.h);
    c.restore();
    const head=Y-s*(mount?88:tile.hh-(kind==='sit'?7:0));
    bodies.push([X-w*s,head+3,X+w*s,Y]);
    if(fade<.6||bridge<.6)return;
    const hit=clamp(w*s+3,12,32);
    SOCU.folkHit.push({x0:(X-hit)*z,x1:(X+hit)*z,y0:(head-3)*z,y1:(Y+4)*z,i:a.i});
    if(S.route.length||S.stick||a.road)return;

    if(line||!a.goal)tags.push({a,X,head,line,rank:(line?200:0)+(a.guild?100:0)+a.known*9+(mount?50:a.meet>t?8:0)})
  }
  function labels(c,tags,bodies,W,H,z){
    let shown=0;
    tags.sort((a,b)=>b.rank-a.rank||a.a.i-b.a.i);
    for(const {a,X,head,line} of tags){
      if(!line&&shown>=(FX.low?1:3))continue;
      const label=line||a.n;
      const f=line?'600 11px '+FONT:'600 10px '+FONT;
      c.save();c.font=f;
      const w=Math.ceil(c.measureText(label).width*.5)+(line?8:2);
      const minX=SAFE.l/z+w+5,maxX=W-SAFE.r/z-w-5;
      let x=clamp(X,minX,maxX),y=head-(line?31:9);
      const blocked=()=>y<(x>W-210-w?88:49)||y>H-84||Math.abs(x-X)>w||
        bodies.some(([l,b,r,d])=>x+w>l&&x-w<r&&y+10>b&&y-11<d);
      // 先让出路标和角色脸部，气泡短距离错开，尾尖始终指向发言人。
      if(line&&blocked()){
        const shift=Math.min(53,w-1);
        for(let n=1;n<35&&blocked();n++){
          const m=n%5;
          x=clamp(X+(m===0?0:(m%2?-1:1)*shift*(m>2?1:.48)),minX,maxX);
          y=head-31-Math.floor(n/5)*10
        }
      }
      if(blocked()){c.restore();continue}
      if(line){
        rr(c,x-w,y-11,2*w,20,5);c.fillStyle='#1c1720ed';c.fill();
        c.strokeStyle='#d1af71c9';c.lineWidth=.9;c.stroke();
        const v=clamp(X,x-w+9,x+w-9);
        c.beginPath();c.moveTo(v-4,y+8);c.lineTo(v,y+13);c.lineTo(v+4,y+8);c.fill();c.stroke();
        c.save();c.font='600 10px '+FONT;
        const half=c.measureText(a.n).width*.5+2;
        const nick=clamp(X,SAFE.l/z+half+4,W-SAFE.r/z-half-4);
        if(!bodies.some(([l,b,r,d])=>nick+half>l&&nick-half<r&&head>b&&head-14<d)){
          txt(c,a.n,nick,head-4,c.font,'#ffe5a9','center',2.8);
          bodies.push([nick-half,head-14,nick+half,head])
        }
        c.restore()
      }
      txt(c,label,x,y+3,f,line?'#ffe2a6':a.guild?'#b5edaf':'#ffeccb','center',line?0:2.8);
      c.restore();shown++;bodies.push([x-w,y-11,x+w,y+10])
    }
  }
  return {step,folk,labels}
})();
function khStreetActivity(i){
  const S=khPlaza.state;
  if(!S||S.owner!==CH||G)return '';
  return S.people.find(a=>!a.gone&&a.i===i)?.action||''
}
