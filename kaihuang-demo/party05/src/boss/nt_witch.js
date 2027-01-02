/* 镜中女巫 · 影子追你（用户 2027-01-02 定）。
   照镜：三片镜片散到场边，轮到的人去收。三秒后他的倒影把他走过的路原样走一遍，碰到倒影、踩到倒影走过的线都重伤，还掉一片。
   摇杆方向一律正常，绝不反着推（用户 2027-01-01：左右不分，没法玩）。
   半血后：照镜收尾再分出三个女巫，有影子的两个是假的，没影子的那个是真身。 */
(()=>{
  const DELAY=3;          // 倒影慢几秒
  const BODY=30,LINE=13;  // 碰到倒影、踩到影线的距离
  const HOLE=55,PULL=150; // 黑洞半径；女巫离镜子不到这么远就算贴着镜子
  const HOLES=2,CAP=1300; // 黑洞个数；一轮最好走的路不超过这么长
  // 普通和英雄是同一套招、同一套队友走法，只差伤害和宽松程度（用户 2027-01-02）。touch、hole、wrong、glare 是真正掉的血。
  // rest 是留给看图、愣神和走偏的秒数，限时跟着这一轮的路长走；born 是倒影晚几秒才记；life 是影线几秒散；slips 是第几次失误灭团。
  const RULE={
    normal:{rest:7,born:2.2,life:5,touch:.38,hole:.34,find:13,wrong:.30,glare:.24,need:.010,slips:3},
    heroic:{rest:4,born:1.6,life:99,touch:.62,hole:.48,find:10.5,wrong:.45,glare:.34,need:.015,slips:2}
  };
  const rule=g=>g.heroic?RULE.heroic:RULE.normal;
  // 镜片只落在这几处（相对场地中心），路也只在 BOX 里找。都在画面里，躲开队伍框、技能键和脚下的血条。
  const EDGE=[[-360,50],[-335,185],[-335,-130],[-225,-285],[65,-320],[235,-295],[335,-160],[350,30],[325,175],[-150,200],[150,200]];
  const BOX=[-430,410,-350,250],inBox=(a,x,y,k=0)=>x-a.x>=BOX[0]-k&&x-a.x<=BOX[1]+k&&y-a.y>=BOX[2]-k&&y-a.y<=BOX[3]+k;
  const TRIO=[[-272,112],[0,-4],[272,112]];      // 三个女巫的站位，相对玩家镜头的中心，别钻到按键和血条底下
  const hurt=(g,b,u,pct,name)=>raidHit(g,b,u,pct/(b.khRaidTune?.[2]||1),name);
  const count=(n,k)=>{n.tally[k]=(n.tally[k]||0)+1};

  /* ---------------- 找路：不穿洞、不踩走过的路 ---------------- */
  // 点到线段有多远。
  function gap(z,a,c){
    const x=c.x-a.x,y=c.y-a.y,k=clamp(((z.x-a.x)*x+(z.y-a.y)*y)/(x*x+y*y||1),0,1);
    return len2(z.x-a.x-x*k,z.y-a.y-y*k)
  }
  const CELL=36,GW=33,GH=23,GX=-576,GY=-400,mask=new WeakMap();
  function floor(a){
    let m=mask.get(a);
    if(!m){
      m=new Uint8Array(GW*GH);
      for(let i=0;i<m.length;i++)m[i]=ntRoomHas(a,a.x+GX+(i%GW)*CELL,a.y+GY+(i/GW|0)*CELL,28)?1:0;
      mask.set(a,m)
    }
    return m
  }
  // 从一点走到另一点。past 是已经走过的折线，脚边八十码以内不算，刚转身时总会挨着它。
  function leg(a,from,to,holes,past){
    const free=(x,y,line)=>{
      for(const z of holes)if(len2(x-z.x,y-z.y)<HOLE+22)return false;
      if(past.length>1&&len2(x-from.x,y-from.y)>80){
        const q={x,y};
        for(let i=1;i<past.length;i++)if(!past[i].cut&&gap(q,past[i-1],past[i])<line)return false
      }
      return true
    };
    const m=floor(a),cx=v=>clamp(Math.round((v-a.x-GX)/CELL),0,GW-1),cy=v=>clamp(Math.round((v-a.y-GY)/CELL),0,GH-1);
    const s=cy(from.y)*GW+cx(from.x),e=cy(to.y)*GW+cx(to.x);
    const cost=new Float32Array(GW*GH).fill(1e9),prev=new Int16Array(GW*GH).fill(-1),state=new Uint8Array(GW*GH);
    const at=i=>({x:a.x+GX+(i%GW)*CELL,y:a.y+GY+(i/GW|0)*CELL}),guess=i=>Math.hypot(i%GW-e%GW,(i/GW|0)-(e/GW|0));
    const open=[s];cost[s]=0;
    while(open.length){
      let k=0;for(let i=1;i<open.length;i++)if(cost[open[i]]+guess(open[i])<cost[open[k]]+guess(open[k]))k=i;
      const i=open[k];open[k]=open[open.length-1];open.pop();
      if(i===e)break;
      if(state[i]===2)continue;state[i]=2;
      const x=i%GW,y=i/GW|0;
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){
        const X=x+dx,Y=y+dy,o=Y*GW+X;
        if(!dx&&!dy||X<0||Y<0||X>=GW||Y>=GH||state[o]===2)continue;
        if(!state[o]){
          const p=at(o);      // 起点可能在框外，框外也走得通，只是贵
          if(o!==e&&(!m[o]||!free(p.x,p.y,46))){state[o]=2;continue}
          state[o]=1
        }
        const p=at(o),v=cost[i]+(dx&&dy?1.414:1)*(inBox(a,p.x,p.y)?1:3);
        if(v<cost[o]-1e-4){if(cost[o]>1e8)open.push(o);cost[o]=v;prev[o]=i}
      }
    }
    if(cost[e]>1e8)return null;
    const pts=[to];for(let i=prev[e];i>=0&&i!==s;i=prev[i])pts.push(at(i));
    pts.push({x:from.x,y:from.y});pts.reverse();
    // 拉直：能直着走到的就不拐。
    const clear=(p,q)=>{
      const d=len2(q.x-p.x,q.y-p.y),n=Math.ceil(d/16);
      for(let i=1;i<n;i++){const x=p.x+(q.x-p.x)*i/n,y=p.y+(q.y-p.y)*i/n;if(!ntRoomHas(a,x,y,24)||!free(x,y,36)||!inBox(a,x,y,20)&&inBox(a,p.x,p.y,20))return false}
      return true
    };
    const out=[pts[0]];
    for(let i=0;i<pts.length-1;){let k=pts.length-1;while(k>i+1&&!clear(pts[i],pts[k]))k--;out.push(pts[k]);i=k}
    return out
  }
  const ORDERS={1:[[0]],2:[[0,1],[1,0]],3:[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]};
  const orders=(from,shards)=>ORDERS[shards.length].map(o=>{
    let p=from,d=0;for(const i of o){d+=dist(p,shards[i]);p=shards[i]}
    return {o,d}
  }).sort((p,q)=>p.d-q.d);
  // 把剩下的镜片按最短的顺序串起来。走不通返回空。
  function solve(a,from,shards,holes,past=[]){
    let best=null;
    const list=orders(from,shards);
    for(const {o,d} of list){
      if(best&&d>=best.len)break;
      let p=from,walk=past.length?past.concat([from]):[from],len=0,route=[],ok=true;
      for(const i of o){
        const step=leg(a,p,shards[i],holes,walk);
        if(!step){ok=false;break}
        for(let k=1;k<step.length;k++){len+=dist(step[k-1],step[k]);route.push({x:step[k].x,y:step[k].y})}
        walk=walk.concat(step.slice(1));p=shards[i]
      }
      if(ok&&(!best||len<best.len))best={route,len}
    }
    return best
  }
  // 先近后远直着走。没看明白的人就这么走。
  function greedy(from,shards){
    const left=shards.slice(),out=[];let p=from;
    while(left.length){left.sort((a,c)=>dist(p,a)-dist(p,c));p=left.shift();out.push(p)}
    return out
  }
  // 顺着先近后远直走，会不会踩到自己走过的路。
  function snag(w){
    for(let k=2;k<w.length;k++){
      const d=dist(w[k-1],w[k]),m=Math.ceil(d/22);
      for(let i=1;i<m;i++){
        const q={x:lerp(w[k-1].x,w[k].x,i/m),y:lerp(w[k-1].y,w[k].y,i/m)};
        for(let h=1;h<k;h++)if(gap(q,w[h-1],w[h])<20&&(h<k-1||dist(q,w[k-1])>110))return true
      }
    }
    return false
  }
  // 最近的一片摆在中间，另外两片分在两边：先拿近的，再从一边去另一边，就要横穿自己的脚印。
  // 看出来的人从一边绕到另一边，一笔画完。
  function fork(g,a,p){
    const t=g.rnd()*TAU,r=200+g.rnd()*90,c=dcos(t),s=dsin(t),m=r*(.3+.4*g.rnd()),tilt=(g.rnd()-.5)*.5,side=g.rnd()<.5?1:-1;
    const at=(k,w)=>{const q=t+side*(PI/2+tilt);return {x:p.x+c*m+dcos(q)*k*w,y:p.y+s*m+dsin(q)*k*w}};
    const list=[{x:p.x+c*r,y:p.y+s*r},at(1,195+g.rnd()*110),at(-1,235+g.rnd()*170)];
    return list.every((q,i)=>inBox(a,q.x,q.y,-55)&&ntRoomHas(a,q.x,q.y,34)&&list.every((v,h)=>h<=i||dist(v,q)>190))?list:null
  }
  // 摆镜片和黑洞。挑「先近后远直着走」一定会踩到自己脚印的摆法，不先想好顺序就要吃亏。黑洞堵在「先近后远直着走」的半路上，逼人绕。每次都先把整条路算通，算不通就换一组。
  function arrange(g,b,p){
    const a=b.arena,all=EDGE.map(([x,y])=>({x:a.x+x,y:a.y+y})).filter(q=>ntRoomHas(a,q.x,q.y,34)&&dist(q,p)>190);
    let best=null;
    const trap=180;
    for(let k=0,runs=0;k<trap+60&&runs<5;k++){
      let s=k<trap?fork(g,a,p):null;
      if(k>=trap){
        const pool=all.slice();s=[];
        while(s.length<3&&pool.length){const q=pool.splice(g.rnd()*pool.length|0,1)[0];if(s.every(v=>dist(v,q)>300))s.push(q)}
        if(s.length<3||orders(p,s)[0].d>CAP*.82&&k<trap+40)continue      // 直着走都嫌远的不用细算
      }
      if(!s)continue;
      const w=[p,...greedy(p,s)],holes=[];
      if(k<trap&&!snag(w))continue;
      // 前三处在顺路上，后面的补位。最后一个留着，女巫贴着镜子才打开。
      for(const [i,c,f] of [[1,2,.5],[2,3,.3],[2,3,.7],[0,1,.5],[2,3,.5],[1,3,.5],[0,2,.5],[0,3,.5],[1,3,1.35],[1,2,1.4],[0,1,1.6]]){
        const z={x:lerp(w[i].x,w[c].x,f),y:lerp(w[i].y,w[c].y,f)};
        if(holes.length<=HOLES&&dist(z,p)>100&&s.every(q=>dist(q,z)>HOLE+38)&&holes.every(q=>dist(q,z)>130)&&ntRoomHas(a,z.x,z.y,20))holes.push(z)
      }
      if(holes.length<=HOLES)continue;
      const r=solve(a,p,s,holes);runs++;
      if(!r||best&&r.len>=best.len)continue;
      best={shards:s,holes:holes.slice(0,HOLES),extra:holes[HOLES],route:r.route,len:r.len};
      if(r.len<=CAP)break
    }
    return best||{shards:greedy(p,all).filter((q,i,l)=>!i||dist(q,l[0])>300).slice(0,3),holes:[],route:null,len:0}
  }

  /* ---------------- 照镜 ---------------- */
  // 单数轮玩家去，双数轮队友轮着去。正扛着女巫的坦克不去，他要拉怪。
  function pick(g,b,n){
    const p=g.player,bots=g.party.filter(u=>u.alive&&u!==p&&!isTank(g,u)&&roleOf(u)==='dps'&&!(u.stun>0)&&!u.swal);
    n.turns=(n.turns||0)+1;
    if(n.turns%2&&p.alive&&!p.swal&&!(isTank(g,p)&&b.target===p.id))return p;
    return bots[(n.turns/2|0)%(bots.length||1)]||(p.alive?p:g.party.find(u=>u.alive))
  }
  function fresh(j,born){j.trail=[];j.head=0;j.born=born}
  // 镜子立在女巫背后，往哪拉由空地决定：那边要走得出四百码，同样宽敞就选坦克现在站的那一侧，少走几步。
  function outward(g,b){
    const tk=g.byId[b.target]||g.tank,now=datan2(tk.y-b.y,tk.x-b.x);let best,top=-1e9;
    for(let i=0;i<24;i++){
      const a=i*TAU/24,p=ntNear(b,b.x+420*dcos(a),b.y+420*dsin(a),40),v=Math.min(dist(p,b),400)-Math.abs(angDiff(a,now))*22;
      if(v>top){top=v;best=p}
    }
    return best
  }
  function begin(g,b,n){
    const R=rule(g),u=pick(g,b,n);if(!u)return;
    const set=arrange(g,b,u),j=ntJob(g,b,'mirror',R.rest+clamp(set.len/158*1.2,6.5,10.5));
    if(u===g.player)bpRound(g);
    n.next=Infinity;count(n,'mirror');count(n,u===g.player?'mine':'theirs');
    const pull=outward(g,b),c=datan2(b.y-pull.y,b.x-pull.x);
    Object.assign(j,ntNear(b,b.x+92*dcos(c),b.y+92*dsin(c),70),{owner:u.id,found:0,hits:0,holes:set.holes.map(z=>({...z,next:g.t+1})),extra:set.extra,
      check:g.t+4.6,route:set.route,order:[]});
    j.shards=set.shards.map(q=>({x:q.x,y:q.y,pt:q}));
    j.pull=pull;fresh(j,g.t+R.born);
    // 银镜给其余的人打，立在女巫身边。
    const e=ntMinion(g,b,'nt_image',ntNear(b,b.x+84*dcos(c+1.6),b.y+84*dsin(c+1.6)),'nt_choir','银镜',{hpK:g.heroic?4.1:3.1});
    e.def={...e.def,art:['dyb','nt_witch',.52],ranged:900,spd:0};
    e.spd=0;e.r=22;e.prio=4;
    e.abil=[{a:{k:'cast',n:'镜刺',cast:2.2,dmg:540,eff:'bolt',cd:4.9},t:2.25}];
    n.manor.adds=[{u:e,end:j.until}];
    ntSay(g,u===g.player?'去拾镜 · 别走回头路':b.target===g.player.id?'把女巫拖出紫圈':u.name+'拾镜 · 你打银镜',j.until)
  }
  // 倒影沿着走过的路重走。返回碰到了什么。
  function touched(g,j,u){
    const h=j.trail,t=g.t;
    if(t>=j.born)h.push({t,x:u.x,y:u.y,f:u.face,w:u.walk,m:u.moving});
    while(j.head<h.length&&h[j.head].t<=t-DELAY)j.head++;
    if(!j.head)return '';
    if(dist(u,h[j.head-1])<BODY)return '倒影';
    const life=rule(g).life;
    for(let i=3;i<j.head;i+=3){
      const a=h[i-3],c=h[i];
      if(t-DELAY-a.t>life||Math.abs(a.x-u.x)>60||Math.abs(a.y-u.y)>60||dist(a,c)>70)continue;
      if(gap(u,a,c)<LINE)return '影线'
    }
    return ''
  }
  // 掉一片：落到另一处场边，先算过从这里走得到。
  function spill(g,b,j,u){
    const q=j.order.pop();if(!q)return;
    const a=b.arena,rest=j.shards.filter(v=>!v.done);
    const list=EDGE.map(([x,y])=>({x:a.x+x,y:a.y+y})).filter(p=>ntRoomHas(a,p.x,p.y,34)&&dist(p,u)>240&&rest.every(v=>dist(v,p)>200)&&j.holes.every(z=>dist(z,p)>100))
      .sort((p,c)=>dist(p,u)-dist(c,u));
    const spot=list.slice(0,4).find(p=>solve(a,u,[...rest,p],j.holes))||list[0]||q;
    q.x=spot.x;q.y=spot.y;q.pt={x:spot.x,y:spot.y};q.done=false;q.fell=g.t;j.found--
  }
  function haunt(g,b,n,j,u){
    const why=touched(g,j,u);if(!why)return;
    count(n,why==='倒影'?'touch':'line');if(u===g.player)count(n,'myHit');
    j.hits++;j.route=null;fresh(j,g.t+1);
    ev(g,{k:'boom',x:u.x,y:u.y,r:46});
    hurt(g,b,u,rule(g).touch,why==='倒影'?'撞上倒影':'踩到影线');
    if(g.state!=='play'||!u.alive)return;
    const lost=j.found>0;spill(g,b,j,u);
    if(u===g.player)khCall(g,'mirrorHit',(why==='倒影'?'撞上倒影':'踩到走过的路')+(lost?' · 掉了一片':''),-1)
  }
  // 关键失误只有一本账（n.faults）：漏收镜片、没打破真身、回响读完、棱光扫中三人、反刺没补上都算。
  // 英雄第二次灭团由公用规则管；普通那边公用规则只重击不灭团，这里补上：多给一次，第三次才灭。
  function ledger(g,n){
    const cap=rule(g).slips,k=n.faults||0;
    if(ntFaultCap(g,n)<=cap||k===(n.slips||0))return;
    n.slips=k;
    if(k>=cap)ntWipe(g,'第'+k+'次关键失误，全团被镜子吞没');
    else khCall(g,'mirrorSlip','关键失误 '+k+' 次'+(k===cap-1?' · 再错一次团灭':' · 还能错一次'),-1)
  }
  function finish(g,b,n,j){
    const ok=j.found===3,mine=j.owner===g.player.id;
    if(mine&&(!ok||j.hits))g.bp.hard=false;
    for(const a of n.manor.adds)if(a.u.alive)ntDismiss(g,a.u.id);
    n.manor.adds=[];ntDrop(g);count(n,ok?'full':'short');if(mine&&ok)count(n,'myFull');
    const late=n.stage>=2;
    // 拾镜结束女巫还赖在紫圈里：坦克这一招没做，单独记一次关键失误，收齐了也没有易伤。
    j.stuck=dist(b,j)<PULL&&g.t-j.t0>4;
    if(ok&&j.stuck){count(n,'stuck');ntPlanFail(g,'mirror','女巫没拖出紫圈',false);ntFaultWave(g,'mirror','女巫没拖出紫圈')}
    else if(ok){n.weak=g.t+7;n.weakK=1.30;ntNote(g,true,'镜甲已碎 · 七秒易伤')}
    else{ntPlanFail(g,'mirror','漏收 '+(3-j.found)+' 片碎镜',false);ntFaultWave(g,'mirror','漏收镜片')}
    // 前半场：照镜、回响、棱光轮着来。后半场棱光停掉，换成认真身。
    n.veilAt=late?g.t+8:Infinity;
    n.manor.cast=late?Infinity:j.t0+22;
    n.next=late?Infinity:Math.max(j.t0+36,g.t+18)
  }
  function mirror(g,b,n,j){
    const t=g.t,m=n.manor;
    m.adds=m.adds.filter(a=>a.u.alive);
    let u=g.byId[j.owner];
    if(!u.alive){
      // 倒下就近换人接着收，多给几秒。
      const left=j.shards.filter(q=>!q.done);
      u=g.party.filter(v=>v.alive&&!isTank(g,v)&&!v.swal).sort((p,q)=>Math.min(...left.map(z=>dist(z,p)))-Math.min(...left.map(z=>dist(z,q))))[0]||g.party.find(v=>v.alive);
      if(!u)return;
      j.owner=u.id;j.route=null;j.reacts={};j.until=Math.max(j.until,t+3+3*left.length);fresh(j,t+1);
      ntSay(g,u===g.player?'换你拾镜 · 别走回头路':u.name+'接着拾镜',j.until)
    }
    // 坦克的活：四秒多还没把女巫拖出紫圈，镜光先照伤全队、多开一个黑洞，提醒快拖。赖着不走，每四秒再照一次。
    if(t>=j.check){
      if(dist(b,j)>=PULL)j.check=t+.25;
      else{
        j.check=t+4;count(n,'glare');
        if(j.extra){j.holes.push({...j.extra,next:t+1.2});j.extra=null;count(n,'extra')}
        khCall(g,'mirrorHole','女巫贴着镜子 · 快拖出紫圈',-1);
        for(const v of g.party)if(v.alive&&g.state==='play')hurt(g,b,v,rule(g).glare,'镜光灼身');
        if(!u.alive||g.state!=='play')return
      }
    }
    for(const z of j.holes)if(dist(u,z)<HOLE&&!(z.next>t)){
      z.next=t+1.4;count(n,'hole');hurt(g,b,u,rule(g).hole,'黑镜洞');
      if(!u.alive||g.state!=='play')return
    }
    haunt(g,b,n,j,u);
    if(!u.alive||g.state!=='play')return;
    for(const q of j.shards)if(!q.done&&dist(q,u)<30&&!(t-q.fell<.4)){
      q.done=true;j.found++;j.order.push(q);ev(g,{k:'boom',x:q.x,y:q.y,r:30});
      dealDmg(g,null,b,b.hpMax*.008,{raw:1,khEcho:1,nocrit:1,ntMirror:1});
      if(!b.alive)return
    }
    if(t>=j.until||j.found===3)finish(g,b,n,j)
  }

  /* ---------------- 三个女巫 ---------------- */
  function veil(g,b,n){
    const R=rule(g),a=b.arena,j=ntJob(g,b,'veil',R.find),real=g.rnd()*3|0;
    n.veilAt=Infinity;count(n,'veil');
    b.swing=null;b.bc=null;b.act='raise';b.actT=0;
    Object.assign(j,{unlit:b.id,fakes:[],found:0,dealt:0,need:b.hpMax*R.need,wrong:0,tries:0});
    // 镜头在玩家和场地中心之间（render/crown.js 的 crownFocus），照着它摆。
    const me=g.player,cx=a.x+.42*(me.x-a.x),cy=a.y+10+.27*(me.y-a.y);
    TRIO.forEach(([x,y],i)=>{
      const p=ntNear(b,cx+x,cy+y,50);
      ev(g,{k:'boom',x:p.x,y:p.y,r:60});
      if(i===real){b.x=b.px=p.x;b.y=b.py=p.y;b.face=PI/2;return}
      const f=ntMinion(g,b,'nt_veil',p,'nt_witch','镜中女巫');
      // 样子、名字、血量、身上挂着的咒和流血都和真身一样，只差脚下的影子。
      f.kind='boss';f.mob='nt_witch';f.buffs=b.buffs.map(z=>({...z}));f.hpMax=b.hpMax;f.hp=b.hp;f.r=b.r;f.spd=0;f.abil=[];f.face=PI/2;f.act='raise';f.actT=0;f.prio=0;
      j.fakes.push(f.id)
    });
    // 谁都丢了目标。真人自己找，队友过几秒才有人认出来。
    for(const u of g.party){
      if(u.cast)cancelCast(g,u);
      u.queue=null;u.target=0;u.pick=0;if(u.pet)u.pet.tid=0
    }
    g.input.target=0;
    const c=n.court;if(c){c.crush=null;c.next=Math.max(c.next,j.until+2)}
    j.look=g.t+3.2;      // 先留三秒给真人自己找，两个难度一样
    ntSay(g,'找没影子的女巫',j.until)
  }
  function scatter(g,j){
    for(const id of j.fakes){
      const e=g.byId[id];if(!e?.alive)continue;
      ev(g,{k:'boom',x:e.x,y:e.y,r:44});m7Gone(e);
      for(const u of g.party)if(u.target===id)u.target=0
    }
    j.fakes=[]
  }
  // 认出真身：假的当场碎掉，全队跟着打。
  function spot(g,b,n,j,u){
    j.found=g.t;j.by=u.id;count(n,u===g.player?'mySpot':'botSpot');
    scatter(g,j);
    for(const v of g.party)if(v!==g.player)v.target=b.id;
    if(u===g.player)g.bp.spotted=true;
    ntSay(g,u===g.player?'真身找到了 · 全力打':u.name+'认出真身 · 快转火',j.until)
  }
  function mistake(g,b,n,j,u,e){
    count(n,u===g.player?'myWrong':'botWrong');
    ev(g,{k:'boom',x:e.x,y:e.y,r:44});m7Gone(e);j.fakes=j.fakes.filter(id=>id!==e.id);
    for(const v of g.party)if(v.target===e.id)v.target=0;
    hurt(g,b,u,rule(g).wrong,'镜影反噬');
    if(g.state==='play'&&u===g.player)khCall(g,'veilWrong','这个有影子 · 是假的',-1)
  }
  function search(g,b,n,j){
    const t=g.t;
    if(j.wrong){const e=g.byId[j.wrong];j.wrong=0;if(e?.alive)mistake(g,b,n,j,g.player,e);if(g.state!=='play')return}
    if(!j.found&&t>=j.look){
      // 队友按熟练度认。反应按这一招各判一次，漏了的那个会先打错一个。
      const list=g.party.filter(u=>u.kind==='bot'&&u.alive&&!isTank(g,u)&&roleOf(u)==='dps'&&!(u.stun>0)).sort((p,q)=>khCrewMastery(g,q)-khCrewMastery(g,p)||p.id-q.id);
      const u=list[j.tries]||list[0]||g.party.find(v=>v.kind==='bot'&&v.alive);
      if(u){
        const r=ntReacts(g,u,j);
        if(!r.forgot&&t>=j.look+r.late)spot(g,b,n,j,u);
        else if(r.forgot&&t>=j.look+.3){
          const e=g.byId[j.fakes[0]];j.tries++;j.look=t+1.6;
          if(e?.alive)mistake(g,b,n,j,u,e);
          if(g.state!=='play')return
        }
      }
    }
    const won=j.found&&j.dealt>=j.need;
    if(!won&&t<j.until)return;
    scatter(g,j);ntDrop(g);
    for(const u of g.party)if(!u.target&&u!==g.player)u.target=b.id;
    if(won){count(n,'veilWon');n.weak=t+6;n.weakK=1.30;ntNote(g,true,'真身现形 · 六秒易伤')}
    else{count(n,'veilLost');ntPlanFail(g,'witch',j.found?'真身没打破':'没认出真身',false);g.bp.hard=false;ntFaultWave(g,'witch',j.found?'真身没打破':'没认出真身')}
    n.manor.cast=t+4;n.next=t+12
  }

  /* ---------------- 节拍 ---------------- */
  function tick(g,b,n,dt){
    const t=g.t,m=n.manor,j=n.cast;
    if(b.hp*2<=b.hpMax)n.stage=2;
    for(const id in m.debt){
      const u=g.byId[id],pct=m.debt[id];delete m.debt[id];m.reflect[id]=t+2;
      if(u?.alive)raidHit(g,b,u,pct,'镜甲反伤')
    }
    if(g.state==='play')ledger(g,n);
    if(g.state!=='play')return;
    // 两坦合接要七秒多，离照镜、认真身近了就先让路。
    const c=n.court?.clock,soon=Math.min(n.next,n.veilAt);
    if(c&&soon-t<7.8)c.cool=Math.max(c.cool,t+.6);
    if(j)return j.kind==='veil'?search(g,b,n,j):mirror(g,b,n,j);
    const busy=n.court?.trial||m.read||b.bc||b.stun>0||n.tr?.list?.length;
    if(t>=n.veilAt&&!busy)return veil(g,b,n);
    if(t>=n.next-1e-6&&!busy)return begin(g,b,n);
    if(soon-t>4||m.read)NT_MANOR.cast(g,b,n,m)
  }

  /* ---------------- 队友怎么走 ---------------- */
  function collect(g,b,j,u){
    const r=ntReacts(g,u,j);
    if(g.t<j.t0+(r.forgot?1.5:r.late))return 0;
    const left=j.shards.filter(q=>!q.done).map(q=>q.pt);
    if(!left.length)return 0;
    // 每收一片不重算，路线本来就串好了。被撞散、换人、走偏才重算。
    // 漏看的人先近后远直着走，多半会撞上；一半的时候只是起步晚。
    if(r.forgot&&(j.blind??=g.rnd()<.5)&&!j.hits)j.route=greedy(u,left);
    else if(!j.route){
      const past=[];for(let i=0;i<j.trail.length;i+=9)past.push(j.trail[i]);
      const s=solve(b.arena,u,left,j.holes,past)||solve(b.arena,u,left,j.holes);
      j.route=s?s.route.slice():greedy(u,left)
    }
    while(j.route.length>1&&dist(u,j.route[0])<7)j.route.shift();
    if(j.route.length===1&&dist(u,j.route[0])<5)j.route=null;
    return j.route?ntWalkTo(g,u,j.route[0],4):0
  }
  function duty(g,b,n,u){
    const j=n.cast;if(!j)return 0;
    if(j.kind==='veil'){
      const r=ntReacts(g,u,j);
      if(j.found&&g.t>=j.found+Math.min(1.6,r.late))return 0;
      // 没认出来之前都收着手，免得替真人指出真身。治疗照常抬血。
      dutyHold(u);u.mx=u.my=0;u.target=j.found?b.id:0;
      if(roleOf(u)!=='heal'||g.party.every(v=>!v.alive||v.hp>v.hpMax*.86)){u.gcd=Math.max(u.gcd,.12);u.autoT=Math.max(u.autoT,.12)}
      return 2
    }
    if(u.id===j.owner)return collect(g,b,j,u);
    if(u.id===b.target&&isTank(g,u)){
      // 女巫离人两百多码就站住放法，坦克要走得够远她才会跟。
      if(dist(b,j)<PULL+34)return ntWalkTo(g,u,j.pull,10);
      return dutyStand(g,u)
    }
    return NT_MANOR.duty(g,b,n,u)
  }
  function target(g,b,n,u){
    const j=n.cast;
    if(j?.kind==='veil')return j.found?b:null;
    return NT_MANOR.target(g,b,n,u)
  }
  function damage(g,b,n,src,tg,d,o){
    const j=n.cast,me=g.player;
    if(j?.kind==='veil'){
      // 只认真人自己选中并打到的。持续伤害、溅射、契兽不算，也不显示，免得跳字露底。
      const hand=src===me&&!g.auto&&!j.found&&me.target===tg.id&&!o.khEcho;
      if(tg!==b){if(hand&&j.fakes.includes(tg.id))j.wrong=tg.id;return 0}
      if(!j.found){if(!hand)return 0;spot(g,b,n,j,me)}
      j.dealt+=d;return d
    }
    // 拾镜的人边跑边出手不吃反伤，他只管走路。
    if(j&&src?.id===j.owner)return d;
    return NT_MANOR.damage(g,b,n,src,tg,d,o)
  }

  /* ---------------- 画面 ---------------- */
  // 倒影：把人涂成暗紫的影子。借一块小画布染色，一帧一次。
  let dye=null,shade=null;
  function ghost(c,u,s,t,alpha){
    const k=VIEW.z*1.06,W=150,H=150,S=2;
    dye??=mkCv(W*S,H*S);
    const q=dye.getContext('2d');
    q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,W*S,H*S);
    q.setTransform(S,0,0,S,0,0);
    drawHuman(q,W/2,H-22,heroLook(u),{s:k,a:s.f,walk:s.w,mv:s.m,t,noShadow:true});
    q.globalCompositeOperation='source-atop';q.fillStyle='#2b0d55';q.globalAlpha=.74;q.fillRect(0,0,W,H);
    q.globalCompositeOperation='source-over';
    const [x,y]=W2S(s.x,s.y);
    c.save();c.globalAlpha=alpha;c.drawImage(dye,x-W/2,y-H+22,W,H);c.restore()
  }
  // 假女巫脚下拖着的长影子，只画一次存着。
  function long(){
    if(shade)return shade;
    const cv=mkCv(260,220),q=cv.getContext('2d');
    if(!khBeastMotion.portrait(q,'nt_witch',260,220))return null;
    q.globalCompositeOperation='source-in';q.fillStyle='#0c0420';q.fillRect(0,0,260,220);
    return shade=cv
  }
  function trail(c,g,j,u,mine){
    const h=j.trail,life=rule(g).life;if(h.length<2)return;
    const draw=(from,to)=>{
      let pen=false;c.beginPath();
      for(let i=from;i<=to;i+=4){
        const p=h[Math.min(i,to)],q=h[Math.max(from,i-4)],far=Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>110;
        const [x,y]=W2S(p.x,p.y);pen&&!far?c.lineTo(x,y):c.moveTo(x,y);pen=true
      }
      const e=h[to],[x,y]=W2S(e.x,e.y);c.lineTo(x,y)
    };
    c.save();c.lineJoin=c.lineCap='round';
    let from=0;while(from<j.head&&g.t-DELAY-h[from].t>life)from++;
    // 走过的线：踩上去就算碰到。倒影还没走到的那段画成脚印。
    if(j.head-from>2){
      draw(from,j.head-1);
      c.strokeStyle=mine?'rgba(24,6,52,.72)':'rgba(24,6,52,.35)';c.lineWidth=LINE*2*VIEW.z*.8+3;c.stroke();
      c.strokeStyle=mine?'rgba(186,120,255,.92)':'rgba(186,120,255,.4)';c.lineWidth=mine?4:2.5;c.stroke()
    }
    if(mine&&h.length-j.head>4){
      draw(Math.max(0,j.head-1),h.length-1);
      c.setLineDash([2,9]);c.strokeStyle='rgba(232,214,255,.8)';c.lineWidth=3.4;c.stroke()
    }
    c.restore()
  }
  function ground(c,g,n,b,t){
    const j=n.cast;
    if(j?.kind==='veil'){
      const cv=long();
      for(const id of j.fakes){
        const e=g.byId[id];if(!e?.alive)continue;
        const [x,y]=W2S(e.x,e.y),z=VIEW.z;
        c.save();c.fillStyle='rgba(6,0,18,.78)';c.beginPath();c.ellipse(x,y,62*z,62*z*KY,0,0,TAU);c.fill();
        // 影子朝画面下方拖出去，不会被身子挡住。
        if(cv){c.translate(x,y+3);c.transform(1,0,.36,-.46,0,0);c.globalAlpha=.82;c.drawImage(cv,-150*z,-218*z*.98,300*z,254*z*.98)}
        c.restore()
      }
      if(j.found)ntDisk(c,b,64,'#ffe07a','#ffd45a2e',4);
      return
    }
    NT_MANOR.ground(c,g,n,b,t);if(!j)return;
    const u=g.byId[j.owner],mine=u===g.player,tank=b.target===g.player.id;
    c.save();
    for(const d of j.holes){
      ntDisk(c,d,HOLE,'#c08bff','#0b061af0',mine?3:2);ntDisk(c,d,40,'#5b2f99','#06050c');ntDisk(c,d,20,'#1f1537','#020106')
    }
    // 女巫还贴着镜子时亮出紫圈，坦克一看就知道要拖出去。
    if(dist(b,j)<PULL+6)ntDisk(c,j,PULL,tank?'#ff8bf0':'#c68bff99',tank?'#b04bff2e':null,tank?4:2);
    ntDisk(c,j,17,'#fff5db','#7ee1ff84');
    const [x,y]=W2S(j.x,j.y),r=26*VIEW.z;
    c.fillStyle='#71ceff70';c.strokeStyle='#ecdfbd';c.lineWidth=2;
    c.beginPath();c.ellipse(x,y-r,r*.53,r*1.4,0,0,TAU);c.fill();c.stroke();
    trail(c,g,j,u,mine);
    for(const q of j.shards)if(!q.done)ntDisk(c,q,30,'#7aefff',mine?'#3ad0e65c':'#3ad0e626',mine?3:1.6);
    c.restore()
  }
  // 这一点是不是被队伍框、按键、小地图、血条挡着。
  function covered(x,y){
    return x<24||x>LW-24||y<62||x<226&&y<196||x>LW-214&&y>150||x>LW-150&&y<92||y>(HUD.vitals?.y||LH-60)-10
  }
  function top(c,g,n,b,t){
    const j=n.cast;if(!j)return;
    c.save();
    if(j.kind==='veil'){
      if(j.found){const [x,y]=W2S(b.x,b.y);txt(c,'真身',x,Math.max(72,y-132*VIEW.z*1.6),'800 17px '+FONT,'#ffe889','center',4)}
      c.restore();return
    }
    const u=g.byId[j.owner],mine=u===g.player,h=j.trail;
    // 倒影：头三秒从起点慢慢站起来，之后沿线追人。
    if(h.length&&g.t>=j.born){
      const s=h[Math.max(0,j.head-1)],up=clamp((g.t-j.born)/DELAY,0,1),[x,y]=W2S(s.x,s.y);
      ntDisk(c,s,BODY,j.head?'#ff6fd8':'#c89bff',mine?'#a024d83d':null,mine?3:1.5);
      ghost(c,u,s,t,(j.head?.94:.25+.5*up)*(mine?1:.6));
      if(mine&&!j.head)txt(c,'倒影 '+Math.max(0,j.born+DELAY-g.t).toFixed(1),x,y+18,'700 12px '+FONT,'#e6c6ff','center',3)
    }
    if(!mine&&u.alive){const [x,y]=W2S(u.x,u.y);txt(c,'拾镜',x,y-92*VIEW.z,'700 12px '+FONT,'#9cf3ff','center',3)}
    for(const q of j.shards)if(!q.done){
      const [a,k]=W2S(q.x,q.y),lift=Math.sin(t*3+q.x)*3,sz=mine?1.35:.9;
      // 镜片在按键、血条后面或屏幕外时，在看得见的地方画个箭头指过去。
      if(mine&&covered(a,k)){
        const ox=LW/2,oy=LH*.52;let f=1;while(f>.1&&covered(ox+(a-ox)*f,oy+(k-oy)*f))f-=.03;
        c.save();c.translate(ox+(a-ox)*f,oy+(k-oy)*f);c.rotate(Math.atan2(k-oy,a-ox));
        c.beginPath();c.moveTo(-10,-10);c.lineTo(10,0);c.lineTo(-10,10);c.lineTo(-4,0);c.closePath();
        c.fillStyle='#7aefff';c.fill();c.lineWidth=2;c.strokeStyle='#123';c.stroke();c.restore()
      }
      c.save();c.translate(a,k-8+lift);c.scale(sz,sz);c.fillStyle='#7aefff';c.strokeStyle='#f8ffff';c.lineWidth=2;
      c.beginPath();c.moveTo(-8,-4);c.lineTo(5,-13);c.lineTo(9,1);c.lineTo(-4,13);c.closePath();c.fill();c.stroke();c.restore()
    }
    c.restore()
  }
  // 开场职责和复盘的旧话也换掉。这两处的表在公用文件里，只改女巫自己的格子。
  KH_RELAY_DUTIES.nt_witch=['镜子一出就把女巫拖出紫圈，两坦合接反刺','盯住拾镜的人，双坦合接前预铺','拾镜别走回头路，没影子的才是真身'];
  KH_REVIEW.witch=['没打破真身','没影子的是真身，认出来全队马上转火；万镜回响一读就断'];
  ntPlan('nt_witch',{
    rule:RULE,name:'拾镜',ask:'倒影(?!反刺)|影子|镜片|照镜|真身|真假',title:'镜外人',hardTip:'每次拾镜都不碰倒影，并亲手点中一次真身',remove:['碎镜'],terror:['prism'],
    // 照镜、回响、认真身快到了就不出棱光，镜裂落地前也先等着，一次只叫人做一件事。半血后不再出棱光。
    pause:(g,b,n)=>n.stage>=2||n.court?.event?.k==='mirror'||n.manor.cast<=g.t+.1||n.next-g.t<4.5,
    notes:['镜子一出就把女巫拖出紫圈','盯住拾镜的人，打断万镜回响','拾镜别走回头路。半血后没影子的才是真身'],
    fault:['照镜没做好','先想好路再走，走过的线别再踩；三个女巫里没影子的是真身'],
    task:g=>g.night?.cast,reset(g,b,s){if(!s.spotted)s.hard=false},
    area:{...NT_MANOR,start(g,b,n){
      NT_MANOR.start(g,b,n);n.tally={};n.turns=0;n.next=g.t+14;n.veilAt=Infinity;n.manor.cast=g.t+32;n.manor.spawn=Infinity
    },
      tick,duty,ground,top,target,damage,
      rest(g,b,n,e){return n.cast?.kind==='veil'&&(e===b||e.ntOwner===b.id)},
      status(g,b,n){
        const j=n.cast,s=j?Math.max(0,Math.ceil(j.until-g.t)):0;
        return j?.kind==='veil'?(j.found?'集火真身 · ':'有影子的是假的 · ')+s+'秒':j?'拾镜 '+j.found+'/3 · '+s+'秒':
          n.weak>g.t?'镜甲已碎 · 集火':n.manor.read?'打断万镜回响':'镜甲完好'
      }
    }
  });
})();
