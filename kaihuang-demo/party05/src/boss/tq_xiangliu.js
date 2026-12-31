// 相柳。九个槽位共享旧的头部实体和仇恨，仅断颈、养头选择和齐啸由新方案结算。
(()=>{
 const {alive,near,walk,hit,stun,circle,label,line}=tqPlanKit;
 const id='tq_xiangliu',head=MOB[id].m7.find(a=>a.k==='heads');
 MOB[id].m7=[];
 // 每个新招只在本场头一次出现时说一句。
 const tip=(g,s,k,t)=>{const m=s.told??={};if(!m[k]){m[k]=1;khCall(g,'bpTip',t)}};
 // 蛇头一死，挂在它身上的持续伤害顺着断颈流回本体，不然靠毒和咒打伤害的人每砍一个头就白挂一轮。
 function flow(b,dots){
   for(const q of dots||[]){
     const old=hasBuff(b,q.id,q.by);
     if(!old)b.buffs.push({...q});
     else if(old.t<q.t)old.t=q.t
   }
 }
 function grow(g,b,s,i){
   const slots=b.m7h.slots;
   if(i<0||slots[i].id||s.necks.some(n=>n.i===i)||s.heads.length>=6)return;
   const h=m7Head(g,b,i);
   // 断颈按本体生命比例结算。提高蛇头耐久，避免只延长最后四分之一血量的站桩时间。
   h.hp=h.hpMax=Math.round(h.hpMax*(g.heroic?1.15:1.02));
   h.bite=(s.serial++%2===1);
   if(h.bite){h.def={...h.def,n:'噬咬首',noauto:1};h.name='噬咬首';h.biteIn=4}
   else {h.def={...h.def,n:'吐毒首',noauto:1};h.name='吐毒首';h.spitIn=1.6+i*.16}
   s.heads.push(h);
   if(s.heads.length===6&&s.six===null)s.six=g.t
 }
 function spare(g,b,s){
   const a=b.m7h.slots.map((v,i)=>i).filter(i=>!b.m7h.slots[i].id&&!s.necks.some(q=>q.i===i));
   if(!a.length)return -1;
   return a[Math.floor(g.rnd()*a.length)]
 }
 function style(g,b,s){
   const target=bpChoice(g);
   if(s.necks.some(q=>alive(g.player)&&dist(g.player,q)<q.r))s.sealedUntil=g.t+4;
   if(s.sealedUntil>g.t)return 0;
   if(s.strategy==='farm'||s.strategy==='seal')return s.strategy==='farm'?5:0;
   // 齐啸前本来就要先杀领唱，点着它不算想养头。
   if(target?.sumBy===b.id&&target!==s.song?.lead)return 5;
   if(target===b)return 0;
   return 4
 }
 khPlan(id,{
   name:'养头封颈',title:'九首颈环',
   notes:['副坦挡咬首，踩毒血封颈','看金色领唱，齐啸前抬血','先杀金头，养到五头再封或直接踩颈'],
   fault:['领唱未断','金色蛇头先杀，踩颈能阻止再生'],hardTip:'养到六个头，十秒内全部斩光',
   init(g,b,s){
     Object.assign(s,{hard:false,serial:0,spits:[],poison:{},heads:[],necks:[],cd:6,grow:40,six:null});
     b.m7h={a:head,slots:Array.from({length:9},(_,i)=>{
       const t=i*TAU/9+.17;
       return {x:b.x+dcos(t)*head.ring,y:b.y+dsin(t)*head.ring*.9,id:0,burnt:0}
     })};
     for(const i of [0,3,6])grow(g,b,s,i)
   },
   task(g,b,s,u){return s.spits.find(q=>dist(q,u)<q.r+9)||s.necks.find(q=>q.by===u.id)||s.song||s.guard},
   tick(g,b,s,dt){
     // 一个头都没有时只能打本体，这时选中它不算「不养了」。
     if(!s.heads.length&&g.bp.focus===b.id&&s.choice!==b.id)s.since=g.t;
     for(const h of s.heads.slice()){
       if(alive(h))h.bpDots=h.buffs.filter(q=>q.dps>0&&OWN_BUFF[q.id]).map(q=>({...q}));
       if(!alive(h)){
         const slot=b.m7h.slots[h.m7slot];slot.id=0;
         s.heads.splice(s.heads.indexOf(h),1);
         if(h.reset||h.m7dd)continue;
         h.m7dd=1;flow(b,h.bpDots);tip(g,s,'neck','断颈 · 你踩满一秒半就封住，四个头以上队友才来封');
         s.necks.push({i:h.m7slot,x:slot.x,y:slot.y,t:10,r:50,p:0,acc:0,by:0});
         // 头养得越多，每砍一个越伤本体，齐啸也越疼：想快就多养，想稳就早封。
         if(b.hp>b.hpMax*.25)b.hp=Math.max(Math.ceil(b.hpMax*.25),b.hp-Math.round(b.hpMax*(.014+.002*(s.heads.length+1))));
         if(s.six!==null&&!s.heads.length&&g.t-s.six<=10){
           stun(b,12,1.3);s.hard=true;s.six=null
         }
       }else if(!h.bite&&(h.spitIn-=dt)<=0){
         h.spitIn+=5;
         const p=bpLeader(g),far=m7Far(g,h,{});
         const u=alive(p)&&dist(h,p)>145&&h===s.heads.find(q=>!q.bite)?p:far;
         if(u){s.spits.push({x:u.x,y:u.y,r:66,t:2,h});h.target=u.id}
       }else if(h.bite&&(h.biteIn-=dt)<=0){
         h.biteIn+=4;
         // 副坦贴住噬咬首即可替近战挡咬，避免重叠站位时按队员顺序误咬后排。
         const guard=g.heroic&&near(h,g.tanks.filter(v=>alive(v)&&dist(h,v)<=48));
         const u=guard||near(h,g.party.filter(alive));
         if(u){
           h.target=u.id;
           const k=isTank(g,u)?.12:g.heroic?.295:.35;
           hit(g,b,u,k,'蛇噬')
         }
       }
     }
     // 英雄毒涎落地有短暂残留。首击仍可治疗，连续留在同一滩毒里才会叠层。
     for(const q of s.spits.slice())if((q.t-=dt)<=0){
       q.dose=(q.dose||0)+1;
       if(g.heroic&&q.dose<3)q.t=1.5;
       else s.spits.splice(s.spits.indexOf(q),1);
       for(const u of g.party)if(alive(u)&&dist(q,u)<=q.r){
         const old=s.poison[u.id],n=g.heroic&&old?.until>g.t?Math.min(3,old.n+1):1;
         s.poison[u.id]={until:g.t+18,n};
         // 同一毒滩从落地到消退都没离开才触发末跳；短暂误踩仍可救。
         const seen=(q.touched||={});
         seen[u.id]=(seen[u.id]||0)+1;
         const full=seen[u.id]===3;
         hit(g,b,u,full?1.06:.26*n,full?'毒涎侵心':'毒涎');if(u===g.player)khReviewFault(g,id);
         if(n>=3&&old?.n<3)khAftershock(g,b,'蛇毒入血',.45,3,[24,.7,1.06])
       }
     }
     if(s.six!==null&&g.t-s.six>10)s.six=null;
     const off=g.tanks.find(u=>alive(u)&&u.id!==b.target);
     s.guard=off&&near(off,s.heads.filter(u=>u.bite));
     const want=style(g,b,s),seal=s.heads.length>=want;
     // 队友什么时候肯去封，照真人的选择来。改了主意就说一声，断颈在场时才说。
     if(s.necks.length&&s.mood!==want){
       if(want===5&&g.t>(s.moodAt||0)){s.moodAt=g.t+20;khCall(g,'bpTip','队友跟着养头 · 五个头才封，你踩一次断颈就一起封')}
       else if(s.mood===5&&!want)khCall(g,'bpTip','不养了 · 队友一起封断颈',1);
       s.mood=want
     }
     for(const q of s.necks.slice()){
       const by=g.byId[q.by];
       if(!seal)q.by=0;
       else if(!alive(by)){
         const candidates=g.party.filter(u=>alive(u)&&u!==g.player&&u.id!==b.target&&!s.necks.some(v=>v.by===u.id));
         const cost=u=>dist(u,q)+(roleOf(u)==='heal'?300:isTank(g,u)?-75:0);
         q.by=candidates.sort((a,b)=>cost(a)-cost(b))[0]?.id||0
       }
       const on=g.party.filter(u=>alive(u)&&dist(u,q)<=q.r);
       if(on.length){
         q.p+=dt*(on.some(u=>isTank(g,u))?1.5:1);
         if((q.acc+=dt)>=.5){q.acc-=.5;for(const u of on)hit(g,b,u,isTank(g,u)?.02:.04,'断颈毒血')}
       }else q.p=0;
       if(q.p>=1.5||(q.t-=dt)<=0){
         s.necks.splice(s.necks.indexOf(q),1);
         if(q.p<1.5){grow(g,b,s,q.i);grow(g,b,s,spare(g,b,s))}
       }
     }
     if((s.grow-=dt)<=0){s.grow+=40;grow(g,b,s,spare(g,b,s))}
     if((s.cd-=dt)<=0){
       bpRound(g);s.cd+=23;
       // 没有头就没人领唱，齐啸前补到三个。
       while(s.heads.length<3){const i=spare(g,b,s);if(i<0)break;grow(g,b,s,i)}
       tip(g,s,'song','齐啸 · 八秒内斩掉金色领唱头');
       s.song={lead:s.heads[Math.floor(g.rnd()*s.heads.length)],t:8}
     }
     if(s.song&&(s.song.t-=dt)<=0){
       const full=alive(s.song.lead),k=(.18+.12*s.heads.length)*(full?1:.5);
       if(full)khReviewFault(g,id);
       if(s.landPlan?.sky){
         if(!full)s.silenced=g.t+14;
         else if(s.heads.length>=5)khAftershock(g,b,'领唱未断',.57,3)
       }
       for(const u of g.party)hit(g,b,u,k,'九首齐啸');s.song=null
     }
   },
   duty(g,b,s,u){
     const spit=s.spits.find(q=>dist(u,q)<q.r+9);
     if(spit){
       // 躲开重叠的毒圈，避免在两圈相交处来回跑。
       const a=tqPlanKit.angle(spit,u);
       let best,score=Infinity;
       for(let i=0;i<12;i++){
         const p=tqPlanKit.pt(spit,a+i*TAU/12,93);
         p.r=u.r;clampB(g,p);
         const cost=dist(p,u)+s.spits.reduce((v,q)=>v+Math.max(0,q.r+18-dist(p,q))*8,0);
         if(cost<score){score=cost;best=p}
         if(i===0&&cost===dist(p,u))break
       }
       return walk(g,u,best,7)
     }
     const q=s.necks.find(q=>q.by===u.id);if(q)return walk(g,u,q,19);
     if(u===g.tanks.find(v=>alive(v)&&v.id!==b.target)&&s.guard)return walk(g,u,s.guard,28);
     return 0
   },
   target(g,b,s,u,tg){
     if(isTank(g,u)||roleOf(u)==='heal')return null;
     // 领唱的前四秒留给真人先断，队友四秒后再补。
     const lead=s.song?.lead;
     if(alive(lead)&&(u===g.player||s.song.t<=4))return lead;
     // 四分之一血以下砍头不再伤到本体，全队转火本体。
     if(b.hp<=b.hpMax*.25)return b;
     const focus=bpChoice(g);
     if(focus===b||s.heads.includes(focus))return focus;
     return near(u,s.heads.filter(h=>alive(h)&&h!==lead))||b
   },
   ground(c,g,b,s,t){
     for(const v of b.m7h?.slots||[])circle(c,v,34,'#5d9381','#214b4944',1);
     for(const q of s.spits){
       circle(c,q,q.r,'#acfb68','#5792236a');circle(c,q,q.r*(1-q.t/2),'#ecff98');
       if(q.dose)circle(c,q,q.r,'#adff77','#577f35a8')
     }
     for(const h of s.heads){
       const lead=h===s.song?.lead;
       circle(c,h,lead?45+5*dsin(t*6):28,lead?'#ffdb58':h.bite?'#ff996a':'#79e5b1',lead?'#eab84144':null,lead?4:2)
     }
     for(const q of s.necks){circle(c,q,q.r,'#a6fb7a','#759c3a65');circle(c,q,q.r*(1-q.p/1.5),'#efffb2')}
   },
   draw(c,g,b,s){
     // 半空中的毒涎和咬首的牙留在上层。
     for(const q of s.spits)if(!q.dose&&alive(q.h)){
       const f=q.t/2;
       circle(c,{x:q.x+(q.h.x-q.x)*f,y:q.y+(q.h.y-q.y)*f-140*f*(1-f)},10,'#d3ffd1','#77c738')
     }
     for(const h of s.heads){
       if(h===s.song?.lead)label(c,h,'领唱 '+Math.ceil(s.song.t),'#ffe37b',-47);
       else if(h.bite)for(const d of [-1,1])line(c,{x:h.x+d*21,y:h.y+18},{x:h.x+d*13,y:h.y+36},'#ffeed4',3)
     }
     for(const q of s.necks)label(c,q,Math.ceil(q.t),'#daff95',4)
   }
 })
})();
