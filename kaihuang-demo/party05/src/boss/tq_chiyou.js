// 指南车只跟一个牵引者。阵地上的兵器、车停留时间和受雾判定都使用地面坐标。
(()=>{
 const {alive,near,angle,pt,walk,hit,line,label,circle}=tqPlanKit;
 const id='tq_chiyou',names={spear:'矛',axe:'斧',yue:'钺',hook:'戈'};
 MOB[id].m7=[];
 function weapon(g,b,s){
   const q=s.posture,t=g.byId[b.target];
   if(!q||!alive(t)||b.bc||b.stun>0)return;
   const k=(1+.15*s.taken.size)*b.pow*m7K(b),a=angle(b,t);
   if(q.id==='spear'||q.id==='axe'){
     // 近身刺击和劈斧沿用普攻扇形，避免再放跨场的长条。
     const axe=q.id==='axe';b.face=a;
     addZone(g,{kind:'cone',x:b.x,y:b.y,r:axe?178:306,a,half:axe?.93:.38,
       t:axe?1.1:1.2,dmg:(axe?1600:1750)*k,s:b.id,n:names[q.id],phys:1});
   }else if(q.id==='hook'){
     const p=m7Far(g,b,{});
     if(p){p.x=p.px=b.x+50;p.y=p.py=b.y;clampB(g,p);hit(g,b,p,.25*(1+.15*s.taken.size),'勾戈')}
   }else{
     const p=g.party.filter(p=>alive(p)&&!isTank(g,p)&&dist(p,b)<520).sort((u,v)=>u.hp/u.hpMax-v.hp/v.hpMax)[0];
     if(p)hit(g,b,p,.55*(1+.15*s.taken.size),'钺')
   }
   s.strike={spear:3.2,axe:4.1,yue:6,hook:7}[q.id];
 }
 function advance(s){
   const i=s.posts.indexOf(s.posture),next=s.posts.slice(i+1).concat(s.posts.slice(0,i+1)).find(q=>!s.taken.has(q.id));
   s.posture=next;s.change=s.taken.size?12:16;s.strike=next?.id==='hook'?7:3
 }
 function take(g,b,s,f,q){
   s.taken.add(q.id);
   if(s.taken.has('spear')&&s.taken.size<=3)khCall(g,'chiSpear','矛 · 全团增伤 '+2*s.taken.size+'%');
   f.n++;
   // 称号只认真人自己牵着车拔的，队友拔走一件就不算。
   if(f.by===g.player)s.mine++;
   s.hard=s.mine===s.posts.length;
   if(s.posture===q)advance(s);
   s.change=Math.min(s.change,12);
   f.stop=null;f.want=null;f.held=0;
 }
 function drive(g,b,s,f,dt){
   const p=g.player,d=dist(f,p);
   if(f.by===p){
     // 和亮圈同一个范围：出了圈三秒，车就交给队友。
     f.away=d>140?f.away+dt:0;
     if(f.away>=3||!alive(p))f.by=null
   }else{
     f.back=alive(p)&&d<85?f.back+dt:0;
     if(f.back>=1){f.by=p;f.want=null;f.back=f.away=0}
   }
   if(!alive(f.by)){
     f.by=g.party.filter(u=>u!==p&&alive(u)).sort((a,b)=>khCrewMastery(g,b)-khCrewMastery(g,a))[0];
     f.away=f.back=0;f.want=null
   }
   const u=f.by;if(!u)return;
   const available=s.posts.filter(q=>!s.taken.has(q.id));
   if(!f.want)f.want=(u===p&&available.find(q=>q.id===s.strategy))||near(f,available);
   const close=near(f,available);
   const stopped=close&&dist(f,close)<80&&dist(u,close)<118;
   if(stopped){
     if(f.stop!==close){f.stop=close;f.held=0;if(!f.castUsed)f.instant=u.id}
     f.held+=dt;
     if(f.held>=4)take(g,b,s,f,close)
   }else{
     f.stop=null;f.held=0;f.instant=0;
     // 牵车的人站进哪件兵器的圈，车就直接开到那件兵器跟前。只跟人的话会停在他身后七十码，够不着兵器。
     const spot=near(u,available),here=spot&&dist(u,spot)<95?spot:u;
     const step=Math.min((g.heroic?65:75)*dt,Math.max(0,dist(here,f)-70));
     const a=angle(f,here);f.x+=step*dcos(a);f.y+=step*dsin(a)
   }
   if(f.instant===u.id&&u.cast){u.cast.t=u.cast.dur;f.instant=0;f.castUsed=true}
   if((f.pulse-=dt)<=0){
     f.pulse+=1;let lost=0;
     for(const v of g.party)if(alive(v)&&dist(v,f)>140){
       hit(g,b,v,.10,'迷雾');lost++;if(v===p){f.out=(f.out||0)+1;khReviewFault(g,id)}
     }
     // 普通沿用原判定。英雄追车多留一秒，四人掉队或玩家累计六秒在雾中才记一次。
     if(!f.punished&&(g.heroic?lost>=4&&f.t<11||f.out>=6:lost>=3&&f.t<12)){
       f.punished=true;if(!bpStrike(g,'雾中掉队'))khAftershock(g,b,'雾中掉队',.68)
     }
   }
   if((f.t-=dt)<=0){
     s.fog=null;
     if(f.left&&!f.n&&!f.punished)bpStrike(g,'一件兵器没夺到')
   }
 }
 khPlan(id,{
   name:'牵车夺兵',deadly:1,title:'指南车',hardTip:'亲自牵车，拔完全部兵器',
   notes:['把蚩尤拉回亮圈，跟着车转','注意低血钺击，留技能接落雾','车跟你走，在兵器前停四秒'],
   fault:['雾中掉队','离车不要超过一百四十码，到兵器旁停稳'],
   init(g,b,s){
     const base=g.rnd()*TAU,ids=g.heroic?Object.keys(names):['spear','axe','yue'];
     // 兵器摆位与起手姿态独立抽取，避免每次起雾固定撞上同一件兵器。
     for(let i=ids.length-1;i>0;i--){const j=Math.floor(g.rnd()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
     Object.assign(s,{hard:false,mine:0,cd:16,taken:new Set(),posts:ids.map((k,i)=>({...pt(b.arena,base+i*TAU/ids.length,.72*b.arena.r),id:k}))});
     s.posture=s.posts[Math.floor(g.rnd()*s.posts.length)];advance(s)
   },
   damage(g,b,s,src,tg,n){
     if(tg.team===0)return s.taken.has('axe')?n*.94:n;
     if(tg===b&&src?.team===0){
       // 先夺矛有起手收益，后续夺兵叠满；不让第一轮就锁死全场最优解。
       const spear=s.taken.has('spear')?1+.02*Math.min(3,s.taken.size):1;
       return n*spear*(s.taken.has('yue')&&b.hp<b.hpMax*.30?1.12:1)
     }
     return n
   },
   speed(g,b,s,u){return u.team===0&&s.taken.has('hook')?1.1:1},
   task(g,b,s,u){return s.fog?.want||s.fog||s.cart},
   tick(g,b,s,dt){
     if((s.change-=dt)<=0)advance(s);
     if((s.strike-=dt)<=0)weapon(g,b,s);
     // 普通队伍若在第三轮之前就打进斩杀期，留足两轮间的恢复时间，提前开第三轮。
     if(!g.heroic&&s.rounds===2&&!s.fog&&s.cd<=16&&b.hp<=b.hpMax*.25)s.cd=0;
     // 英雄战先亮出车位，给远离车位的成员赶回来的时间。正式落雾后仍要跟紧。
     if(g.heroic&&s.landPlan&&s.cd<=4.5&&!s.cart){
       const a=b.arena,q=near(b,s.posts.filter(v=>!s.taken.has(v.id)))||near(b,s.posts);
       s.cart=pt(a,angle(a,q),a.r*.25);khCall(g,'cart','将起雾 · 向车位靠拢')
     }
     if((s.cd-=dt)<=0){
       bpRound(g);s.cd+=g.heroic?40:36;
       const a=b.arena,q=near(b,s.posts.filter(q=>!s.taken.has(q.id)))||near(b,s.posts);
       const start=s.cart||pt(a,angle(a,q),a.r*.25);s.cart=null;
       s.fog={...start,by:bpLeader(g),t:18,n:0,left:s.posts.length-s.taken.size,pulse:1,away:0,back:0,held:0}
     }
     if(s.fog)drive(g,b,s,s.fog,dt)
   },
   duty(g,b,s,u){
     const f=s.fog;if(!f)return s.cart?walk(g,u,s.cart,75):0;
     if(f.by===u&&f.want){
       if(dist(u,f)>175)return walk(g,u,f,92);
       if(dist(u,f)>120)return 2;
       return walk(g,u,pt(f.want,angle(f,f.want),27),12)
     }
     const tank=u.id===b.target;
     if(dist(u,f)<95&&!tank&&dist(u,b)<=b.r+95)return 0;
     // 坦克先把首领带回亮圈，再从侧面接住正面招，队伍留在另一侧。
     const side=angle(b.arena,f)+PI/2;
     const goal=tank?(dist(b,f)>135?pt(f,angle(b,f),35):pt(f,side,105)):pt(f,side+PI+dsin(u.id*2.4)*.96,52);
     return walk(g,u,goal,24)
   },
   ground(c,g,b,s){
     const f=s.fog;
     if(s.cart)circle(c,s.cart,140,'#ffe4a3','#ffd46417');
     if(f){
       // 雾只压暗地面。人和蚩尤画在雾上面，圈外也看得见谁掉队、它朝哪边。
       const [x,y]=W2S(f.x,f.y),r=140*VIEW.z;
       c.beginPath();c.rect(0,0,LW,LH);c.ellipse(x,y,r,r*KY,0,0,TAU);c.fillStyle='#050616bf';c.fill('evenodd');
       circle(c,f,140,'#ffe4a3','#ffd46417');
     }
     for(const q of s.posts)if(!s.taken.has(q.id)){
       circle(c,q,80,'#eabd777a','#fcdf8333');line(c,q,{x:q.x,y:q.y-31},'#eab35b',4)
     }
     if(f){
       const [x,y]=W2S(f.x,f.y);
       c.fillStyle='#41261c';c.fillRect(x-13,y-9,26,17);c.fillStyle='#efbb6a';c.fillRect(x-11,y-7,22,6);
       for(const k of [-1,1]){c.beginPath();c.arc(x+9*k,y+8,5,0,TAU);c.fillStyle='#724627';c.fill();c.strokeStyle='#f1c58d';c.stroke()}
     }
   },
   draw(c,g,b,s){
     const f=s.fog;
     if(s.cart)label(c,s.cart,'车位 '+Math.ceil(s.cd),'#ffe9a0',-21);
     if(f?.by)line(c,f,f.by,'#f6e5ae',2);
     for(const q of s.posts)if(!s.taken.has(q.id))label(c,q,names[q.id],s.posture===q?'#ff846d':'#ffeac3',-25);
     if(f?.stop)label(c,f,'拔'+names[f.stop.id]+' '+Math.ceil(4-f.held),'#ffe9a0',-21)
   }
 })
})();
