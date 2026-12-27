// 三砧与熔核用炎吐原有扇形 m7Burns 核对；同一次喷火可以同时烧核、加热砧台。
(()=>{
 const {alive,angle,pt,walk,near,hit,circle,line,label}=tqPlanKit;
 const id='tq_zhurong',art=MOB[id].m7;
 MOB[id].m7=[];
 function use(g,b,s,u,q){
   if(q.i===0){
     b.hp=Math.max(1,b.hp-Math.round(b.hpMax*.015));b.vulnT=10;b.vulnK=1.15;
     if(b.bc?.n==='焚天'){b.bc=null;b.act='stag';b.actT=0}
   }else if(q.i===1){
     if(s.landPlan?.sky)s.shieldUntil=g.t+17;
     for(const v of g.party)if(alive(v)){
       v.shield=Math.max(v.shield||0,v.hpMax*.15);v.shieldT=Math.max(v.shieldT||0,10)
     }
   }else{
     for(const v of g.party)v.m7kin=null;
     g.m7.cores.shift()
   }
   q.ready=0;q.held=0;q.by=null;
   hit(g,b,u,.12,'烫手');s.sparks={x:q.x,y:q.y,t:.7};s.used++
 }
 function active(q){return q.cd<=0&&q.ready<=0}
 // 真人站到哪座砧台旁，就算选了哪座。两口火隔六秒，火又会扫过砧台，离开后八秒内都算数，踩一下就能退开。
 function chosen(g,b,s){return s.pick&&s.pick.until>g.t&&alive(g.player)?s.pick.q:null}
 function onFire(g,b,s,flame){
   const both=g.m7.cores.some(p=>m7Burns(flame,p));
   for(const q of s.forges)if(active(q)&&m7Burns(flame,q)){
     s.sparks={x:q.x,y:q.y,t:.55};
     // 只算真人选的砧台，或者真人自己当主坦把火引过去。
     if(both&&alive(g.player)&&(g.player.id===b.target||chosen(g,b,s)===q)){s.dual++;s.hard=s.dual>=5}
     if(++q.hot===2){q.hot=0;q.ready=12;q.cd=30;q.held=0;q.by=null}
   }
 }
 const tint=q=>q.ready>0?'#ffe177':q.cd>0?'#838ea0':q.hot?'#ff9a46':'#ffcf97';
 khPlan(id,{
   name:'借火铸兵',notes:['引炎吐烧核，兼顾砧台','焚心抬到八成，鼎能灭火','站砧台选兵器，亮起后踩半秒'],
   fault:['熔核爆炸','将熔核置于炎吐扇面，站亮砧取武器'],title:'赤帝火鞍',hardTip:'站砧台旁，一口火烧核又锻兵五次',
   init(g,b,s){
     if(!g.m7)m7Init(g);
     Object.assign(s,{cd:4,core:10,fire:15,used:0,dual:0,hard:false});
     s.forges=['矛','盾','鼎'].map((name,i)=>({...pt(b.arena,i*TAU/3-PI/2,b.arena.r*.70),i,name,s:b.id,r:35,hot:0,cd:0,ready:0}))
   },
   task(g,b,s,u){
     return s.forges.find(q=>q.by===u)||s.next||g.m7.cores[0]
   },
   tick(g,b,s,dt){
     // 真人当主坦时要拖着首领转向，常在够不着的地方轮到打断。焚天改由队友断，自己够得着仍可以断。
     const I=g.intr;
     if(I&&!I.done&&I.eid===b.id&&I.who==='player'&&g.player.id===b.target)I.who='bots';
     if(s.sparks)s.sparks.t-=dt;
     if(alive(g.player)){const q=s.forges.find(q=>active(q)&&dist(q,g.player)<110);if(q)s.pick={q,until:g.t+8}}
     if((s.core-=dt)<=0){
       if(s.landPlan?.sky){s.quenched=0;s.coreLeak=false}
       s.core+=26;bpRound(g);
       const a=art.find(a=>a.k==='pyre');
       const q=near(g.player,s.forges.filter(active))||s.forges[0];
       for(let i=0;i<a.cnt;i++){
         // 第二颗落在你那座砧台的正对面，夹在另两座中间，一口火顾不到两头，得选先烧哪边。
         const far=i===1,f=far?null:s.forges[(q.i+(i?1+Math.floor(g.rnd()*2):0))%3];
         const an=far?angle(b.arena,q)+PI+(g.rnd()-.5)*.4:angle(b.arena,f),d=i===0?.49:.43+g.rnd()*.18;
         g.m7.cores.push({...pt(b.arena,an,b.arena.r*d),s:b.id,t:a.t,dur:a.t,r:a.r,a,forge:f})
       }
       ev(g,{k:'m7pyre',u:b.id,n:a.cnt,t:a.t})
     }
     if((s.fire-=dt)<=0){s.fire+=26;m7Fire(g,b,art.find(a=>a.k==='kindle'))}
     if((s.cd-=dt)<=0&&!b.bc&&!(b.stun>0)){
       if(m7Fire(g,b,art.find(a=>a.k==='breath'))){
         s.cd+=6;s.bias=null;s.next={flame:g.m7.breath[g.m7.breath.length-1]}
       }
     }
     const flame=s.next?.flame;
     if(flame&&flame.t<=dt+1e-6){onFire(g,b,s,flame);s.next=null}
     for(const q of s.forges){
       q.cd-=dt;if(q.ready<=0)continue;
       q.ready-=dt;
       const p=g.player,eligible=alive(p)&&dist(q,p)<=48;
       if(q.ready<=8&&!alive(q.by))q.by=near(q,g.party.filter(v=>alive(v)&&v!==p&&v.id!==b.target));
       const u=eligible?p:q.by;
       if(alive(u)&&dist(u,q)<=48){
         if(q.holder!==u){q.held=0;q.holder=u}
         if((q.held+=dt)>=.5)use(g,b,s,u,q)
       }else q.held=0;
       if(q.ready<=0)q.by=null
     }
   },
   duty(g,b,s,u){
     const item=s.forges.find(q=>q.ready>0&&(q.by===u||u===g.player&&dist(q,u)<100));
     if(item)return walk(g,u,item,26);
     if(!isTank(g,u)||u.id!==b.target)return 0;
     // 火口一锁方向，主坦就从侧边跨出去。站在原地会吃满一整口，治疗腾不出手救焚心。
     const f=s.next?.flame;
     if(f&&f.t>0){
       const d=Math.max(70,dist(f,u)),off=angDiff(f.a,angle(f,u)),out=f.half+(u.r+16)/d;
       if(d<f.r+u.r&&Math.abs(off)<out){
         const to=near(u,g.m7.cores.filter(q=>!m7Burns(f,q)));
         f.side??=(to?angDiff(f.a,angle(f,to)):off)<0?-1:1;
         return walk(g,u,pt(f,f.a+f.side*(out+.06),d),6)
       }
     }
     const pick=g.player!==u&&chosen(g,b,s),forge=pick&&active(pick)?pick:null;
     const cores=g.m7.cores.filter(q=>!g.m7.breath.some(f=>m7Burns(f,q)));
     const core=cores.find(q=>q.forge===forge)||near(b,cores);
     const dest=core||forge||near(b,s.forges.filter(active));if(!dest)return 0;
     const an=angle(b,dest),d=dist(b,dest);
     if(s.bias==null&&s.cd<2)s.bias=u!==g.player&&khCrewMastery(g,u)<6&&g.rnd()<raidCrewRate(g,u,'me')?.35:0;
     const offset=s.bias||0;
     return walk(g,u,pt(b,an+offset,clamp(d-130,85,215)),10)
   },
   ground(c,g,b,s){
     // 选中的砧台外面多一圈，告诉真人主坦会把火引到这儿。
     const pick=chosen(g,b,s);if(pick&&active(pick))circle(c,pick,60,'#fff0b0',null,2);
     for(const q of s.forges){
       const col=tint(q);
       circle(c,q,46,col,q.ready>0?'#ff9c2466':'#2c2223cc',3);
       const [x,y]=W2S(q.x,q.y);c.fillStyle=col;
       c.fillRect(x-16,y-10,32,5);c.fillRect(x-8,y-6,16,11);c.fillRect(x-14,y+4,28,4)
     }
     const p=s.sparks;if(p&&p.t>0)for(let i=0;i<13;i++)line(c,pt(p,i*2.4,25),pt(p,i*2.4,42+55*(.7-p.t)),'#ffcc65',2)
   },
   draw(c,g,b,s){
     for(const q of s.forges)label(c,q,q.ready>0?q.name+' '+Math.ceil(q.ready):q.cd>0?Math.ceil(q.cd):q.name+' '+q.hot+'/2',tint(q),-17)
   }
 })
})();
