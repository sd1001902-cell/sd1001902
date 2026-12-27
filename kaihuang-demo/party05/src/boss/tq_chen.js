// 祝的躯体各自生灭，三种咒的时钟归战斗所有。同源、承咒和沉祝沉没沿用天倾墟。
(()=>{
 const {alive,angle,pt,walk,hit,circle,label,line}=tqPlanKit;
 const id='tq_chen',order=['tq_chao','tq_xing',id];
 for(const m of order)MOB[m].m7=MOB[m].m7.filter(a=>a.k==='council');
 const oldPick=pickAlly;
 pickAlly=function(g,u,k){
   const target=oldPick(g,u,k),s=g.bp;
   if(s?.id!==id||!target||u===g.player||!['pl_light','p_mend'].includes(k)||!s.red?.ids.has(target.id))return target;
   if(s.red.late.has(u.id))return target;
   return g.party.filter(p=>alive(p)&&dist(u,p)<=HEAL_RANGE&&!s.red.ids.has(p.id))
     .sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax)[0]||null
 };
 const donor=(s,m)=>s.all.find(u=>u.mob===m&&alive(u))||s.all.find(alive);
 function shock(g,b,list,n){
   for(const p of list)if(p===g.player)khReviewFault(g,id);
   if(list.length>=3)khAftershock(g,b,n,.45)
 }
 function cast(g,b,s,k){
   const q=donor(s,k);if(!q)return;
   if(k==='tq_chao'){
     bpRound(g);
     s.back={t:5,from:q,r:g.heroic?300:260,x:q.x,y:q.y};
   }else if(k==='tq_xing'){
     const late=new Set(),ids=new Set();
     for(const u of g.party)if(u!==g.player&&alive(u)&&roleOf(u)==='heal'&&g.rnd()<raidCrewRate(g,u,'me'))late.add(u.id);
     const pool=g.party.filter(alive);
     for(let i=0;i<(g.heroic?4:3)&&pool.length;i++)ids.add(pool.splice(Math.floor(g.rnd()*pool.length),1)[0].id);
     s.red={t:7,from:q,ids,late}
   }else{
     s.deep={t:8,from:q,miss:[],mark:new Map(g.party.filter(alive).map(u=>[u.id,{x:u.x,y:u.y,t:0}]))}
   }
 }
 khPlan(id,{
   name:'三水承咒',notes:['两坦分开拉祝，回流先离坛','染血改群疗，别点名加血','先打要的水色，沉水时走两步'],
   fault:['没顶或回流入坛','沉水每次移动四十码，回流前先去外圈留影'],title:'三水环',hardTip:'后两个祝八秒内一起放倒',
   init(g,b,s){
     if(!g.m7)m7Init(g);
     Object.assign(s,{all:m7Council(g,b),lost:new Set(),clocks:{tq_chao:7,tq_chen:10,tq_xing:14},
       gap:0,immune:0,hard:false})
   },
   reset(g,b,s,won){
     if(won&&s.all.every(u=>!alive(u)))s.hard=g.t-(s.second??g.t)<=8
   },
   target(g,b,s,u,tg){
     if(isTank(g,u))return null;
     const choice=bpChoice(g);
     if(!s.strategy&&choice&&s.all.includes(choice)&&alive(choice))return choice;
     const seq=s.strategy?[s.strategy,...order]:order;
     for(const k of seq){const v=s.all.find(p=>p.mob===k&&alive(p));if(v)return v}
     return null
   },
   task(g,b,s,u){return s.back||s.deep||s.red},
   damage(g,b,s,src,tg,n){
     if(tg.team!==0)return n;
     if(s.immune>0)return 0;
     return s.lost.has(id)?n*.9:n
   },
   hit(g,b,s,src,tg,n){
     if(s.lost.has('tq_xing')&&src?.team===0&&tg.team===1&&n>0&&src.hp<src.hpMax)healU(g,src,src,n*.04,true,false,true)
   },
   heal(g,b,s,src,tg,n,o){
     if(!s.red?.ids.has(tg?.id)||!src||o.periodic||o.legend||!['p_mend','pl_light'].includes(o.effect))return n;
     const v=n*(o.raw?1:src.pow)*.5;
     dealDmg(g,donor(s,'tq_xing')||b,tg,v,{raw:1,khN:'染血'});
     if(src===g.player)khReviewFault(g,id);return 0
   },
   speed(g,b,s,u){return u.team===0&&s.lost.has('tq_chao')?1.15:1},
   haste(g,b,s,u){return s.lost.has('tq_chao')?1.08:1},
   tick(g,b,s,dt){
     for(const u of s.all)if(!alive(u)&&!s.lost.has(u.mob)){
       s.lost.add(u.mob);s.tint=u.mob;
       if(s.lost.size===2)s.second=g.t
     }
     s.gap-=dt;s.immune-=dt;
     for(const k of Object.keys(s.clocks)){
       if((s.clocks[k]-=dt)<=0&&s.gap<=0){
         s.gap=4;s.clocks[k]=k===id?26:24;cast(g,b,s,k)
       }
     }
     const w=s.back,r=s.red,d=s.deep;
     if(w){
       w.t-=dt;
       if(w.t<=3&&!w.shadows)w.shadows=g.party.filter(alive).map(u=>({u,x:u.x,y:u.y}));
       if(w.t<=0){
         const q=donor(s,'tq_chao'),miss=[];
         for(const p of w.shadows){
           const u=p.u;if(!alive(u))continue;
           u.x=u.px=p.x;u.y=u.py=p.y;u.dash=u.kb=null;
           if(q&&dist(q,p)<w.r){hit(g,q,u,.35,'回流',1);miss.push(u)}
         }
         if(s.landPlan?.sky&&miss.length<2)s.dryUntil=g.t+18;
         shock(g,q||b,miss,'回流没顶');s.immune=.3;s.back=null
       }
     }
     if(r&&(r.t-=dt)<=0){
       for(const n of r.ids){const u=g.byId[n];if(alive(u))healU(g,u,u,u.hpMax*.15,true,false,true)}
       s.red=null
     }
     if(d){
       d.t-=dt;
       for(const u of g.party)if(alive(u)){
         const q=d.mark.get(u.id);if(!q)continue;
         if(dist(u,q)>=40){q.x=u.x;q.y=u.y;q.t=0;q.depth=0}
         if(u.stun>0)continue;
         if((q.t+=dt)>=2.5){
           q.depth=(q.depth||0)+1;
           hit(g,donor(s,id)||b,u,.35*(g.heroic?q.depth:1),'沉水',2);
           if(g.heroic&&q.depth===3)khAftershock(g,b,'沉水没顶',.45,3,[40,.67,.9]);
           if(!d.miss.includes(u)){d.miss.push(u);if(u===g.player)khReviewFault(g,id)}
           q.t=0
         }
       }
       if(d.t<=0){shock(g,donor(s,id)||b,d.miss,'沉水没顶');s.deep=null}
     }
   },
   duty(g,b,s,u){
     const w=s.back,q=s.deep?.mark.get(u.id);
     if(w&&!w.shadows){
       const from=donor(s,'tq_chao')||w;
       if(dist(u,from)>w.r+16)return 2;
       const a=angle(from,b.arena)+(u.id%5-2)*.28;
       return walk(g,u,pt(from,a,w.r+33),5)
     }
     if(q&&q.t<=.1)q.go=null;
     if(q&&q.t>1.2){
       q.go??=pt(q,angle(b.arena,u)+(dist(u,b.arena)>b.arena.r-90?PI:PI/2),66);
       return walk(g,u,q.go,6)
     }
     return 0
   },
   ground(c,g,b,s){
     const colors={tq_chen:'#63d98a',tq_xing:'#ec555b',tq_chao:'#5aa2ff'};      // 跟衣服对上：沉祝绿，腥祝红，潮祝蓝
     if(s.tint)circle(c,b.arena,b.arena.r,null,colors[s.tint]+'15');
     for(const q of s.all)if(alive(q))circle(c,q,49,colors[q.mob],colors[q.mob]+'38',3);
     if(s.back){
       const w=s.back;circle(c,donor(s,'tq_chao')||w,w.r,'#ff9875','#992c261a');
       for(const p of w.shadows||[])circle(c,p,21,'#94ddff','#4e94e970')
     }
     const q=s.deep?.mark.get(g.player.id);
     if(q)circle(c,q,40,'#7fe6a0','#3fbf6a3d')
   },
   draw(c,g,b,s){
     const mine=s.back?.shadows?.find(p=>p.u===g.player);
     if(mine)line(c,mine,mine.u,'#acf3ff');
     if(s.red)for(const n of s.red.ids){const u=g.byId[n];if(alive(u))label(c,u,'染血','#ff877e',-44)}
     if(s.deep?.mark.get(g.player.id)?.t>1.2)label(c,g.player,'移开','#c9ffd8',-58)
   }
 })
})();
