// 犀渠。瞄线、判定和绘图共用同一条射线。树只在真正撞中的区段倒下。
(()=>{
 const {alive,angle,pt,walk,hit,stun,circle,line,label,sound}=tqPlanKit;
 const id='tq_xiqu';
 MOB[id].m7=MOB[id].m7.filter(a=>a.k==='rampage');
 // 每个新招只在本场头一次出现时说一句。
 const tip=(g,s,k,t)=>{const m=s.told??={};if(!m[k]){m[k]=1;khCall(g,'bpTip',t)}};
 function aim(g,b,s,r){
   const a=b.arena,p=m7Far(g,b,{})||bpLeader(g);if(!p)return;
   r.mark=p.id;r.a=angle(b,p);r.x=b.x;r.y=b.y;
   const v=(b.x-a.x)*dcos(r.a)+(b.y-a.y)*dsin(r.a);
   const l=-v+Math.sqrt(Math.max(0,v*v+a.r*a.r-dist(b,a)**2));
   r.to=pt(b,r.a,l);r.key=(Math.round(angle(a,r.to)*4/PI)+8)%8;
 }
 function on(r,u,margin=0){
   const x=u.x-r.x,y=u.y-r.y,c=dcos(r.a),d=dsin(r.a);
   return x*c+y*d>16&&Math.abs(x*d-y*c)<40+u.r+margin
 }
 function fallen(f,u,m=0){
   return f.ends.some(q=>{
     const c=dcos(q.a),d=dsin(q.a),x=u.x-q.x,y=u.y-q.y;
     return x*c+y*d>=-u.r&&x*c+y*d<=q.l+u.r&&Math.abs(x*d-y*c)<32+u.r+m
   })
 }
 function mistake(g,b,s,u){
   if(u===g.player)khReviewFault(g,id);
   if(!g.heroic)return;
   const last=s.trapped[u.id];
   if(last&&g.t-last>4&&g.t-last<34){
     hit(g,b,u,.36,'旧伤崩裂');
     if(Object.entries(s.trapped).some(([k,t])=>+k!==u.id&&g.t-t<34))khAftershock(g,b,'落木震地',.61,3,[55,1.10,1.64]);
   }
   s.trapped[u.id]=g.t
 }
 function crash(g,b,s,r){
   const p=g.byId[r.mark],caught=alive(p)&&on(r,p);
   for(const u of g.party.filter(u=>alive(u)&&on(r,u))){
     const k=isTank(g,u)?.55:(u===p?(g.heroic?1.05:.75):.30);
     hit(g,b,u,k,'抵角');if(!isTank(g,u))mistake(g,b,s,u);
   }
   r.crash=!caught&&!s.bare[r.key];
   s.streak=r.crash?s.streak+1:0;
   s.combo=!caught&&p===g.player?s.combo+1:0;
   s.best=Math.max(s.combo,s.best);
   s.hard=s.best>=5;
   r.from={x:b.x,y:b.y};r.end=caught?pt(p,r.a+PI,b.r+p.r):pt(r.to,r.a+PI,b.r+5);
   r.time=.34;b.act='charge';b.actT=0;
 }
 khPlan(id,{
   name:'斗牛',notes:['副坦站远接角，白线再闪','看住引牛的人，躲倒树','站最远引牛，线白再侧闪'],
   fault:['被犀渠撞倒','等线变白再横移，避开倒树'],title:'斗牛士',hardTip:'亲自引牛，连闪五次不断',reward:'红绸角饰',
   init(g,b,s){Object.assign(s,{cd:12,trapped:{},bare:[],streak:0,combo:0,best:0,hard:false})},
   task(g,b,s,u){return s.fall||s.ram},
   tick(g,b,s,dt){
     s.cd-=dt/(b.hp<.3*b.hpMax?.65:1);
     if(s.cd<=0&&!s.ram){
       bpRound(g);s.cd+=24;
       const c=g.tanks.find(u=>alive(u)&&u.id!==b.target)||g.tanks.find(alive)||bpLeader(g);
       s.ram={steps:{},c:c?.id,t:3,lock:s.streak>=2?.95:g.heroic?1.05:1.1,mark:0};
       b.bc={id:'tqAim',t:0,dur:3,n:'抵角',hard:1};b.swing=null;
       tip(g,s,'ram','抵角 · 最远的人引牛，线变白就横闪');
     }
     const r=s.ram;
     if(r){
       if(r.from){
         r.time-=dt;const k=clamp(1-r.time/.34,0,1);
         b.x=r.from.x+(r.end.x-r.from.x)*k;b.y=r.from.y+(r.end.y-r.from.y)*k;clampB(g,b);
         if(k===1){
           s.ram=null;
           if(r.crash){
             s.bare[r.key]=true;
             // 非坦克主动去最远处引牛需要停手跑位，英雄成功闪开后多给一档破绽。
             const bait=g.byId[r.mark];
             stun(b,Math.min(6,3+s.streak),g.heroic&&alive(bait)&&!isTank(g,bait)?1.30:1.20,8);
             const n=g.heroic?4:3;
             tip(g,s,'fall','撞树 · 躲开红色倒树，趁它晕着打');
             s.fall={t:2.4,steps:{},ends:Array.from({length:n},(_,i)=>{
               // 中间一棵向冲撞路线倒，另外几棵向两侧展开。每根树干有单独的落点。
               const center=angle(r.to,b.arena),axis=bpLeader(g)||b.arena;
               const delta=clamp(angDiff(center,angle(r.to,axis)),-.91,.91);
               const a=center+(i===0?delta:i===1?-.67:i===2?.67:0);
               return {...r.to,a,l:b.arena.r*2}
             })};
           }
         }
       }else{
         r.t-=dt;
         if(!r.locked){
           aim(g,b,s,r);b.face=r.a;
           if(r.t<=r.lock){r.locked=true;sound(g,'hit');
             if(g.heroic&&g.khDuty)g.khDuty.nextBolt=Math.max(g.khDuty.nextBolt||0,g.t+r.t+3.7)}
         }
         if(r.t<=0)crash(g,b,s,r)
       }
     }
     const f=s.fall;if(!f)return;
     f.t-=dt;if(f.t>0)return;
     const victims=g.party.filter(u=>alive(u)&&fallen(f,u));
     for(const u of victims){
       dealDmg(g,b,u,2100*b.pow*m7K(b),{raw:1,khN:'落木'});
       u.stun=Math.max(u.stun||0,.8);mistake(g,b,s,u)
     }
     if(victims.length>=3)khAftershock(g,b,'落木震地',.61,3,[55,1.10,1.64]);
     s.fall=null
   },
   duty(g,b,s,u){
     const f=s.fall,r=s.ram;
     if(f?.steps[u.id])return walk(g,u,f.steps[u.id],5);
     if(f&&fallen(f,u,10)){
       let q,best=1e6;
       for(const d of [75,135,210,285])for(let i=0;i<16;i++){
         const p={...pt(u,i*PI/8,d),r:u.r};
         if(dist(p,b.arena)>b.arena.r-u.r||fallen(f,p,8))continue;
         const v=d+.15*dist(b,p);if(v<best){best=v;q=p}
       }
       if(q){f.steps[u.id]=q;return walk(g,u,q,5)}
     }
     if(!r||r.from)return 0;
     const c=g.byId[r.c];
     if(r.locked){
       if(r.steps[u.id])return walk(g,u,r.steps[u.id],5);
       if(!on(r,u,9))return r.mark===u.id?2:0;
       if(u.id===r.c&&u!==g.player){
         if(r.hold===undefined)r.hold=khCrewMastery(g,u)<6||g.rnd()<Math.min(1,2*raidCrewRate(g,u,'me'));
         if(r.hold)return 2
       }
       const left=pt(u,r.a+PI/2,117),right=pt(u,r.a-PI/2,117);
       const side=r.steps[u.id]=dist(left,b.arena)<dist(right,b.arena)?left:right;
       return walk(g,u,side,3)
     }
     if(u===c||u===g.player&&!isTank(g,u)){
       if(u===c&&u!==g.player&&g.player.alive&&dist(g.player,b)>dist(u,b)+30)return 2;
       const a=angle(b,u),rad=b.arena.r-(u===g.player?28:75);
       return walk(g,u,pt(b.arena,a,rad),8)
     }
     if(u.id!==b.target&&on(r,u,18))return walk(g,u,pt(u,r.a+PI/2,108),6);
     return 0
   },
   ground(c,g,b,s){
     const a=b.arena,r=s.ram;
     for(let i=0;i<8;i++)for(let j=-2;j<=2;j++){
       const p=pt(a,i*PI/4+j*.145,a.r+10),[x,y]=W2S(p.x,p.y);
       c.fillStyle='#553829';c.fillRect(x-3,y-7,6,8);
       if(s.bare[i])continue;
       for(let k=0;k<3;k++){
         c.beginPath();c.moveTo(x-15+k*2,y-6-k*10);c.lineTo(x,y-33-k*10);c.lineTo(x+15-k*2,y-6-k*10);c.closePath();
         c.fillStyle=['#1a3433','#27534c','#467562'][k];c.fill();c.strokeStyle='#101f24';c.stroke()
       }
     }
     if(r?.to&&!r.from){
       m7Band(c,r.x,r.y,r.to.x,r.to.y,80);c.fillStyle=r.locked?'#fff8d088':'#9bafbf45';c.fill();
       c.strokeStyle=r.locked?'#fff9df':'#adb6c4';c.lineWidth=2;c.stroke();
       if(r.locked)for(let i=0;i<9;i++)circle(c,pt(b,TAU*i/9,45+(r.lock-r.t)*56),6,null,'#e8c78377');
       const p=g.byId[r.mark];if(p)circle(c,p,30,'#ffcd75')
     }
     if(s.fall)for(const q of s.fall.ends){
       const end=pt(q,q.a,q.l);m7Band(c,q.x,q.y,end.x,end.y,64);
       c.fillStyle='#ae342a69';c.fill();c.strokeStyle='#ff9371';c.stroke();
       line(c,q,pt(q,q.a,q.l*(1-s.fall.t/2.4)),'#886544',10)
     }
   },
   draw(c,g,b,s){
     const r=s.ram,p=r?.to&&!r.from&&g.byId[r.mark];
     if(p)label(c,p,r.locked?'闪':'等白线',r.locked?'#fff':'#d6d9df',-58)
   }
 })
})();
