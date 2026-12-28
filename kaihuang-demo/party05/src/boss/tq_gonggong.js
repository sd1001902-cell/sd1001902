// 共工的四根天柱可单独拦截。实际坡面取断柱方向之和，正对的两根彼此抵消。
(()=>{
 const {alive,angle,pt,near,walk,hit,stun,circle,line,label}=tqPlanKit;
 const id='tq_gonggong',ram=MOB[id].m7.find(a=>a.k==='ram');
 MOB[id].m7=[];
 // 每个新招只在本场头一次出现时说一句。
 const tip=(g,s,k,t)=>{const m=s.told??={};if(!m[k]){m[k]=1;khCall(g,'bpTip',t)}};
 function height(a,u){return u.x*a.x+u.y*a.y}
 function choose(g,b,s){
   const p=g.player,left=s.cols.filter(q=>q.alive);
   if(!left.length)return;
   const pole=alive(p)?near(p,left):left[Math.floor(g.rnd()*left.length)];
   const gold=pt(pole,angle(pole,b),55),blue=pt(pole,angle(pole,b)+PI,59);
   const tanks=g.tanks.filter(alive),off=tanks.find(u=>u.id!==b.target)||tanks[0];
   const stacks=u=>s.bruise[u.id]?.until>g.t?s.bruise[u.id].n:0;
   // 英雄触柱优先把下一次交给撞伤层数较低的坦克。层数相同时仍由副坦接。
   const tank=g.heroic?tanks.reduce((a,u)=>stacks(u)<stacks(a)?u:a,off):
     off&&stacks(off)>=2?tanks.find(u=>!stacks(u))||off:off;
   const dur=Math.max(3.6,tank?(dist(tank,gold)-35)/Math.max(65,tank.spd-s.rate)+.74:0);
   b.bc={id:'tqRam',n:'触柱',dur,t:0,hard:1};b.swing=null;b.face=angle(b,pole);
   tip(g,s,'ram','触柱 · 坦克站金圈挡，站蓝圈一秒就放它撞断');
   bpRound(g);s.ram={pole,gold,blue,tank,t:dur,held:0};
 }
 function resolve(g,b,s,r){
   const {pole,gold}=r;
   // 两坦同圈时，按本轮分工而非队伍顺序接撞。漏位仍允许替挡，蓝圈放柱仍按原规则。
   const ready=u=>alive(u)&&dist(u,gold)<=61&&(!r.release||u===g.player);
   const c=g.heroic&&r.tank&&ready(r.tank)?r.tank:g.tanks.find(ready);
   let end=pt(pole,angle(pole,b),b.r+10);
   if(c){
     s.blocked++;s.hard=false;
     const old=s.bruise[c.id],n=old?.until>g.t?old.n:0;
     s.bruise[c.id]={until:g.t+45,n:n+1};
     hit(g,b,c,.55+.33*n,'撞伤');end=pt(c,angle(c,b),b.r+c.r+2)
   }else{
     pole.alive=false;s.count++;
     const x=s.cols.reduce((v,p)=>v+(p.alive?0:p.dx),0),y=s.cols.reduce((v,p)=>v+(p.alive?0:p.dy),0),l=len2(x,y);
     const was=s.dir;
     s.dir=l?{x:x/l,y:y/l}:null;
     s.slope=l?l>1.5?23:16:0;
     s.destTilt=l?(x<0?-1:1)*(s.slope===23?.131:.092):0;
     s.change={t:g.t,was};
     if(g.heroic&&s.ph>=2){
       const broken=s.cols.filter(q=>!q.alive),dir=was||s.dir||{x:1,y:0};
       const places=Object.create(null),room=new Map(broken.map(q=>[q,4]));
       for(const u of [g.player,...g.party.filter(u=>u!==g.player)].filter(alive)){
         const q=near(u,broken.filter(v=>room.get(v)>0));if(!q)break;
         places[u.id]=q;room.set(q,room.get(q)-1)
       }
       s.wave={t:4,dir,places};
       tip(g,s,'wave','换边浪 · 站上断柱石墩，一墩四人');
     }
     khAftershock(g,b,'天柱断裂',.36);
   }
   s.jump={start:{x:b.x,y:b.y},end,t:.36,down:!c};s.ram=null;b.act='charge';b.actT=0;
 }
 function wet(b,s,u){
   return s.count&&(dist(u,b.arena)>b.arena.r-50*s.count||
     s.dir&&height(s.dir,u)-height(s.dir,b.arena)>b.arena.r-100)
 }
 khPlan(id,{
   name:'天倾',deadly:1,notes:['金圈拦柱，撞伤高了换人','撞伤会叠，留群疗接洪荒','站蓝圈放倒柱子，沿上坡输出，洪荒往里靠'],
   fault:['陷入洪水','往上坡和内圈走，别踩外圈的水'],title:'补天石',hardTip:'一次不挡，四根天柱全撞断',
   init(g,b,s){
     Object.assign(s,{cd:12,ph:1,bruise:{},count:0,blocked:0,dir:null,rate:0,slope:0,tilt:0,destTilt:0,water:1,ramp:5,pressure:0});
     const a=b.arena;
     s.cols=ram.pillars.map(([x,y])=>({x:a.x+x*a.r,y:a.y+y*a.r,dx:Math.sign(x),dy:Math.sign(y),alive:true}))
   },
   reset(g,b,s){s.hard=s.hard&&!s.blocked&&s.count===4},
   angle(g,b,s){return s.tilt},
   damage(g,b,s,src,tg,n){
     return s.dir&&src?.team===0&&tg===b&&height(s.dir,src)<height(s.dir,b)-18?n*(s.slope===23?1.35:1.25):n
   },
   task(g,b,s,u){return s.wave||s.ram||s.eddy||(s.change&&g.t-s.change.t<3?s.change:null)},
   tick(g,b,s,dt){
     const p=g.player;
     s.rate=s.slope*(s.ph===3?1.25:1);
     s.tilt+=clamp(s.destTilt-s.tilt,-dt*.14,dt*.14);
     if(!s.ram&&!s.jump&&!s.roar&&s.ph<3&&b.hp<=b.hpMax*(s.ph===1?.7:.4)){
       s.ph++;b.m7ph=s.ph;s.roar=3;b.swing=null;
       b.bc={id:'tqPhase',n:s.ph===2?'怒潮':'天倾',t:0,dur:3,hard:1}
     }
     if(s.roar&&(s.roar-=dt)<=0){s.roar=0;for(const u of g.party)hit(g,b,u,.39,'怒潮')}
     if(s.ph===3&&(s.ramp-=dt)<=0){
       s.ramp+=5;
       // 四人完成倒灌分摊后的泄压期，下一波洪荒减轻。漏接、泡水和断柱仍照常结算。
       const relieved=g.heroic&&s.drained>g.t;
       for(const u of g.party)hit(g,b,u,(.145+s.pressure)*(relieved?.82:1),'洪荒');
       // 泄压点仍生效时冲走积水，本轮压力不额外增长。
       if(!relieved)s.pressure+=s.count===4?.017:.008;
       // 洪荒退潮在领队脚下留下低洼水涡；一拍预警后按洪水结算，连续浸泡会冲垮防线。
       const lead=bpLeader(g);
       if(g.heroic&&lead){s.eddy={x:lead.x,y:lead.y,r:76,warn:1.7,t:5};tip(g,s,'eddy','水涡 · 脚下变蓝就挪开')}
     }
     s.cd-=dt;
     if(!s.roar&&!s.jump&&!s.ram&&s.cd<=0){s.cd+=24;choose(g,b,s)}
     const r=s.ram;
     if(r){
       r.held=alive(p)&&dist(p,r.blue)<=44?r.held+dt:0;
       if(r.held>=1)r.release=true;
       if((r.t-=dt)<=0)resolve(g,b,s,r)
     }
     const j=s.jump;
     if(j){
       j.t-=dt;const k=clamp(1-j.t/.36,0,1);b.x=lerp(j.start.x,j.end.x,k);b.y=lerp(j.start.y,j.end.y,k);clampB(g,b);
       if(!j.down&&k===1)b.bc=null;
       if(k===1){if(j.down)stun(b,4,1.30,10);s.jump=null}
     }
     const w=s.wave;
     if(w&&(w.t-=dt)<=0){
       const safe=new Set();
       for(const q of s.cols)if(!q.alive){
         const shelter=g.party.filter(u=>alive(u)&&dist(q,u)<64).sort((a,v)=>dist(a,q)-dist(v,q));
         for(const u of shelter.slice(0,4))safe.add(u)
       }
       // 浪命中前就判定漏站，避免被浪击倒的人漏记。没分到石墩位置的人不算。
       const missed=bpMissed(g,g.party.filter(u=>alive(u)&&w.places[u.id]&&!safe.has(u)));
       for(const u of g.party)if(alive(u)&&!safe.has(u)){
         hit(g,b,u,.25,'换边浪');u.x-=w.dir.x*200;u.y-=w.dir.y*200;clampB(g,u)
       }
       s.wave=null;
       if(missed)bpStrike(g,'换边浪')
     }
     const hurt=(s.water-=dt)<=0;if(hurt)s.water+=1;
     const pool=s.eddy;
     if(pool){
       pool.warn-=dt;if((pool.t-=dt)<=0)s.eddy=null;
     }
     if(s.count||pool)for(const u of g.party)if(alive(u)){
       if(s.dir){u.x+=s.dir.x*s.rate*dt;u.y+=s.dir.y*s.rate*dt;clampB(g,u)}
       if(!hurt)continue;
       const inEddy=pool&&pool.warn<=0&&dist(u,pool)<pool.r;
       if(inEddy||wet(b,s,u)){
         hit(g,b,u,.118,'洪水');if(u===p)khReviewFault(g,id);
         if(inEddy){
           const soaked=pool.wet??={};
           soaked[u.id]=(soaked[u.id]||0)+1;
           if(soaked[u.id]===3){
             pool.bad=(pool.bad||0)+1;
             if((u===p||pool.bad===3)&&bpStrike(g,'泡在水涡里'))pool.bad=9;
             else if(pool.bad===3)khAftershock(g,b,'洪荒水压',.39,3,[20,.66,1.02])
           }
         }
       }
     }
   },
   duty(g,b,s,u){
     const a=b.arena,r=s.ram;
     // 主动扳平时先跑去对角选柱，仍按角色实际位置锁定，赶不上便改接。
     const style=s.strategy||'pair';
     if(u===g.player&&!r&&s.cd<4.6&&s.count===1&&style==='pair'){
       const gone=s.cols.find(q=>!q.alive),q=s.cols.find(q=>q.dx===-gone.dx&&q.dy===-gone.dy);
       return walk(g,u,q,28)
     }
     if(r){
       const want=style==='pair'?s.count<2:style==='hold'?s.count===0:false;
       if(u===g.player&&want&&!r.release)return walk(g,u,r.blue,7);
       if(u===r.tank&&!r.release)return walk(g,u,r.gold,8);
       if(isTank(g,u)&&r.release&&dist(u,r.gold)<85)return walk(g,u,a,20)
     }
     const shelter=s.wave?.places[u.id];if(shelter)return walk(g,u,shelter,24);
     const melee=CLS[u.cls].auto?.melee;
     if(s.eddy&&dist(u,s.eddy)<s.eddy.r+8){
       // 水涡总在首领脚边，近战绕着首领换一面站就行，不用退到场中间。
       if(melee&&u.id!==b.target){
         let best,cost=Infinity;
         for(let i=0;i<16;i++){
           const q=pt(b,i*PI/8,b.r+34);
           if(dist(q,s.eddy)<s.eddy.r+u.r+8||wet(b,s,q)||dist(q,a)>a.r-u.r)continue;
           const v=dist(u,q)+(s.dir&&height(s.dir,q)>height(s.dir,b)-18?60:0);
           if(v<cost){cost=v;best=q}
         }
         if(best)return walk(g,u,best,10)
       }
       const dir=angle(s.eddy,a);
       return walk(g,u,pt(s.eddy,dir+((u.id%5)-2)*.48,s.eddy.r+55),12)
     }
     if(!s.count)return 0;
     const inner=a.r-s.count*50-48;
     if(dist(u,a)>inner+24)return walk(g,u,pt(a,angle(a,u),inner-22),12);
     if(!s.dir)return 0;
     const t=datan2(-s.dir.y,-s.dir.x);
     if(b.target===u.id)return walk(g,u,pt(a,t,Math.min(180,inner-30)),22);
     if(height(s.dir,u)<height(s.dir,b)-38||g.zones.some(z=>z.team===0&&inZone(z,u.x,u.y,14)))return 0;
     const q=pt(b,t+(u.id%5-2)*.31,melee?b.r+38:280);
     return walk(g,u,dist(a,q)>inner?pt(a,angle(a,q),inner):q,17)
   },
   ground(c,g,b,s){
     const a=b.arena,r=s.ram;
     if(s.count){
       const [x,y]=W2S(a.x,a.y),z=VIEW.z;
       c.beginPath();c.ellipse(x,y,a.r*z,a.r*z*KY,0,0,TAU);c.ellipse(x,y,(a.r-s.count*50)*z,(a.r-s.count*50)*z*KY,0,0,TAU);
       c.fillStyle='#278ece55';c.fill('evenodd');
       if(s.dir){
         const an=datan2(s.dir.y,s.dir.x);
         tqPlanKit.sector(c,a,an+PI,.85,a.r-s.count*50,'#ffe09b25','#ffdf99',a.r-s.count*50-12);
         tqPlanKit.sector(c,a,an,.65,a.r,'#56c4ff66','#a6f3ff',a.r-100);
       }
     }
     if(s.eddy){const e=s.eddy;circle(c,e,e.r,'#9cdbff',e.warn>0?'#84cfff27':'#0b548897',3);circle(c,e,e.r*(e.t%1),'#4badce')}
     if(r){circle(c,r.gold,60,'#ffdd82','#f8ad2536');circle(c,r.blue,44,'#8edfff','#328df955')}
     if(s.wave){
       const d=s.wave.dir,t=datan2(d.y,d.x),p=pt(a,t,a.r*(s.wave.t/2-1));
       line(c,pt(p,t+PI/2,a.r),pt(p,t-PI/2,a.r),'#95e9ffb0',12)
     }
     for(const q of s.cols){
       circle(c,q,q.alive?29:58,q.alive?'#c6a77a':'#78e0f1','#283242bd');
       const [x,y]=W2S(q.x,q.y);const h=q.alive?53:10;
       c.fillStyle='#514d58';c.fillRect(x-12,y-h,24,h);c.fillStyle='#b5a384';c.fillRect(x-15,y-h-4,30,6)
     }
   },
   draw(c,g,b,s){
     const r=s.ram,q=s.wave?.places[g.player.id];
     if(s.eddy)label(c,s.eddy,'水涡','#ade5ff',-18);
     if(q)label(c,q,'避浪','#e9ffff',-29);
     if(r){label(c,r.gold,r.release?'让':g.heroic&&r.tank?(r.tank===g.player?'你接':r.tank.name+'接'):'挡','#ffdd82',4);label(c,r.blue,'放','#acf1ff',4)}
   }
 })
})();
