// 鲲鹏从不脱离可选目标。冰心、四块冰和边线全部在同一个场地坐标系。
(()=>{
 const {alive,near,pt,angle,walk,hit,circle,line,label,sector}=tqPlanKit;
 const id='tq_kunpeng',inner=130;
 MOB[id].m7=[];
 MOB[id].abil=MOB[id].abil.filter(a=>a.k!=='cast');
 // 每个新招只在本场头一次出现时说一句。
 const tip=(g,s,k,t)=>{const m=s.told??={};if(!m[k]){m[k]=1;khCall(g,'bpTip',t)}};
 const wing=(a,u)=>u.x>=a.x?1:-1;
 const on=(q,u)=>m7InSec(q,u.x,u.y,0);
 const board=(g,b,s)=>s.ice.filter(q=>!g.m7.sea.some(v=>v.i===q.i));
 function pick(g,b,s){
   let best,value=-1;
   for(const q of board(g,b,s)){
     let n=0;
     for(const u of g.party)if(alive(u)&&on(q,u))n+=u===g.player||u===g.tank?3:1;
     if(n>value){value=n;best=q}
   }
   return best
 }
 function edge(a,q,u){
   const d=dist(a,u);
   if(d<inner||on(q,u))return false;
   const gap=Math.abs(angDiff(q.a,angle(a,u)))-q.half;
   return gap<PI/2&&d*dsin(gap)<=90&&d*dcos(gap)>=inner-1
 }
 // 离首领两三百码、走过去不穿海、也不在它嘴前的点。原地就合适便不动。
 function perch(g,b,u){
   const a=b.arena,front=q=>Math.abs(angDiff(b.face,angle(b,q)))<1.05;
   const d=dist(u,b);if(d>200&&d<330&&!front(u))return {x:u.x,y:u.y};
   let best={x:u.x,y:u.y},cost=Infinity;
   for(let i=0;i<20;i++){
     const q=pt(b,i*PI/10+u.id%5*.06,275),v=dist(u,q);
     if(v>=cost||dist(a,q)>a.r-u.r-6||front(q))continue;
     if([.2,.4,.6,.8,1].some(k=>m7InSea(g.m7,u.x+(q.x-u.x)*k,u.y+(q.y-u.y)*k,u.r+4)))continue;
     cost=v;best=q
   }
   return best
 }
 // 只把连续犯错的伤害记在本人身上。28 秒没失误即化冰，乘浪可立即清除。
 function frost(g,b,s,u,k,name,stun=0,fall=false){
   const x=s.frost[u.id],n=g.t<x?.until?Math.min(x.n+1,3):1;
   s.frost[u.id]={n,until:g.t+28};
   // 普通无霜痕的首次坠海按 75% 血结算，抵消额外机制加成，保留狂暴和角色减伤。
   if(fall&&!g.heroic&&n===1)k/=Math.max(1,b.khRaidTune?.[2]||1);
   hit(g,b,u,k*(1+.85*(n-1)),name,stun);
   if(u===g.player)khReviewFault(g,id)
 }
 function surge(g,b,s,n,name){
   if(!n)return;
   // 算有冰霜的不同队员。同一个人连续中招不会被算成三个人。
   const frozen=g.party.filter(u=>alive(u)&&s.frost[u.id]?.until>g.t);
   if(n>=3||frozen.length>=3)khAftershock(g,b,name,.96)
 }
 function splash(g,b,s,d){
   const a=b.arena,q=d.q,p=g.player;
   b.m7k=0;s.dive=null;s.beach={t:15,q};s.leaps++;
   let n=0;
   for(const u of g.party)if(alive(u)){
     if(on(q,u)){
       n++;frost(g,b,s,u,.75,'裂冰坠海',2,true);
       if(alive(u))s.drift[u.id]={q,next:3.6,t:0,hits:0}
     }
     else if(dist(a,u)<inner){
       const end=pt(a,angle(a,u),inner+58);
       hit(g,b,u,.30,'冰心震荡');u.x=end.x;u.y=end.y;clampB(g,u)
     }else if(edge(a,q,u)){s.ride[u.id]=g.t+10;delete s.frost[u.id]}
   }
   if(s.ride[p.id]===g.t+10&&alive(p))s.waves++;else s.hard=false;
   surge(g,b,s,n,'坠海巨浪');
   const sea=g.m7.sea;
   if(sea.length>=2)sea.shift();
   sea.push(q);s.foam={q,t:.63};
   b.act='raise';b.actT=0
 }
 function thread(g,b,s){
   const a=b.arena,p=g.player;
   const pool=g.party.filter(u=>u!==p&&alive(u)),pairs=[];
   const draw=()=>pool.splice(Math.floor(g.rnd()*pool.length),1)[0];
   if(alive(p))pool.push(p);
   const gold=g.rnd()<.5;
   for(let i=0;i<(g.heroic?3:2)&&pool.length>=2;i++){
     const u=i===0&&alive(p)?pool.pop():draw(),same=i%2?!gold:gold;
     // 优先让连线需要换边；可选目标不足时仍能连线。
     const options=pool.filter(v=>(wing(a,u)===wing(a,v))!==same);
     const v=options.length?pool.splice(pool.indexOf(options[Math.floor(g.rnd()*options.length)]),1)[0]:draw();
     const side=wing(a,v);pairs.push({u,v,same,left:same?side:-side,right:side})
   }
   s.chain={pairs,t:6.5};
   tip(g,s,'chain','连线 · 金线站同一边翅膀，青线分两边');
 }
 function wings(g,b,s,dt){
   const a=b.arena,fast=g.heroic&&b.hp<=b.hpMax*.25;
   b.x=a.x;b.y=a.y;
   s.shakeCd-=dt;s.linkCd-=dt;
   if(s.linkCd<=0&&!s.shake){bpRound(g);s.linkCd+=20;thread(g,b,s)}
   const w=s.chain;
   if(w&&(w.t-=dt)<=0){
     let n=0;
     for(const q of w.pairs)if(alive(q.u)&&alive(q.v)&&(wing(a,q.u)===wing(a,q.v))!==q.same){
       for(const u of [q.u,q.v]){frost(g,b,s,u,.6,'断羽',1.5);n++}
     }
     if(s.landPlan?.sky)s.threaded=n===0&&w.pairs.some(p=>alive(p.u)&&alive(p.v));
     surge(g,b,s,n,'断羽余震');
     s.chain=null;
     if(fast)s.shakeCd=2
   }
   if(!s.chain&&!s.shake&&s.shakeCd<=0){
     tip(g,s,'shake','抖翅 · 离开发红的那边翅膀');
     s.shakeCd=26;s.shake={t:3,k:g.rnd()<.5?-1:1}
   }
   if(s.shake&&(s.shake.t-=dt)<=0){
     let n=0;
     for(const u of g.party)if(alive(u)&&wing(a,u)===s.shake.k){
       u.x=a.x-s.shake.k*Math.max(45,Math.abs(u.x-a.x));clampB(g,u);n++;
       frost(g,b,s,u,.45,'抖翅')
     }
     surge(g,b,s,n,'抖翅余震');
     s.shake=null
   }
 }
 // 两层画面共用：裂冰两侧能乘浪的点，落水后上岸的点。
 const surf=(g,a,q)=>[-1,1].map(k=>pt(a,q.a+k*(q.half+.21),215)).filter(p=>!m7InSea(g.m7,p.x,p.y,12));
 const shore=(g,a,s,u)=>{
   const p=m7SeaOut(s.drift[u.id].q,u,85);
   return m7InSea(g.m7,p.x,p.y,18)?pt(a,angle(a,u),45):p
 };
 khPlan(id,{
   name:'乘浪比翼',title:'北冥回响',hardTip:'每次坠海都亲自乘浪，至少三次',
   notes:['把影子引到外冰，裂冰锁定再让开','抬坠海和断线的人，抖翅换边','裂冰外贴边乘浪，金线同翼，青线分翼'],
   fault:['掉进裂冰或断羽','坠海后离开碎冰，乘浪清霜，金同翼青分翼'],
   init(g,b,s){
     if(!g.m7)m7Init(g);
     Object.assign(s,{cd:10,leaps:0,waves:0,ride:{},frost:{},drift:{},linkCd:5,shakeCd:16});
     const a=b.arena;
     s.ice=Array.from({length:4},(_,i)=>({i,a:i*PI/2,half:PI/4,cx:a.x,cy:a.y,r:a.r,r0:inner,s:b.id}));
     delete g.m7.kunSteps;delete g.m7.kunEcho
   },
   reset(g,b,s,won){
     b.m7k=0;g.m7.sea.length=0;
     s.hard=s.hard&&s.leaps>=3&&s.waves===s.leaps&&alive(g.player);
     if(won&&s.hard)g.m7.kunEcho=1
   },
   damage(g,b,s,src,tg,n){return tg===b&&s.ride[src?.id]>g.t?n*1.25:n},
   task(g,b,s,u){return s.drift[u.id]||s.shake||s.chain||s.dive?.locked&&s.dive||s.dive?.q},
   tick(g,b,s,dt){
     const a=b.arena;
     if(!s.flying&&b.hp<=b.hpMax*.5&&!s.dive){
       s.flying=true;s.beach=null;s.foam=null;s.drift={};b.m7k=0;g.m7.sea.length=0
     }
     if(s.flying){wings(g,b,s,dt);return}
     // m7Moves 只负责把脚点推回岸线。跌进海里的人仍须挪出碎冰，晕完后有 1.6 秒上岸。
     for(const u of g.party){
       const v=s.drift[u.id];if(!v)continue;
       if(!alive(u)||!g.m7.sea.includes(v.q)||!m7InSec(v.q,u.x,u.y,58)){
         delete s.drift[u.id];continue
       }
       if((v.t+=dt)>=v.next){
         v.next+=1;
         hit(g,b,u,Math.min(.52,.17+.09*v.hits++),'碎冰溺水')
       }
     }
     if(s.foam&&(s.foam.t-=dt)<=0)s.foam=null;
     const h=s.beach;
     if(h){
       Object.assign(b,pt(a,h.q.a,inner-28));
       if((h.t-=dt)<=0){
         if(!g.heroic||s.leaps<2)g.m7.sea.length=0;
         s.beach=null
       }
     }
     if((s.cd-=dt)<=0){
       bpRound(g);s.cd+=24;b.m7k=.5;b.swing=null;
       tip(g,s,'dive','坠海 · 站在裂冰外沿能乘浪，别站上去');
       s.dive={t:5,next:0,q:pick(g,b,s),dir:angle(a,b)}
     }
     const d=s.dive;if(!d)return;
     d.t-=dt;
     if(!d.locked&&(d.next-=dt)<=0){
       d.next+=.5;d.q=pick(g,b,s);
       if(d.t<=3.001)d.locked=true
     }
     if(d.t<=3.001){
       d.locked=true;
       // 两块海若在正对方向，未裂的另一区与落点无公共边，提前冻回最早一块。
       if(g.m7.sea.length===2&&Math.abs(g.m7.sea[0].i-g.m7.sea[1].i)===2)g.m7.sea.shift()
     }
     d.dir+=clamp(angDiff(d.dir,d.q.a),-dt*7,dt*7);
     Object.assign(b,pt(a,d.dir,inner-24));
     if(d.t<=0)splash(g,b,s,d)
   },
   duty(g,b,s,u){
     const a=b.arena,d=s.dive,w=s.chain;
     if(s.drift[u.id])return walk(g,u,a,48);
     if(d){
       if(!d.locked){
         if(u===g.tank||u===g.player)return walk(g,u,pt(a,d.q.a,183),24);
         return 0
       }
       if(edge(a,d.q,u))return 2;
       const opts=[];
       for(const sign of [-1,1])for(const radius of [154,224,310]){
         const q=pt(a,d.q.a+sign*(PI/4+52/radius),radius);
         if(!m7InSea(g.m7,q.x,q.y,u.r+2))opts.push(q)
       }
       const q=near(u,opts);if(q&&dist(u,q)<d.t*u.spd+64)return walk(g,u,q,12);
       if(on(d.q,u))return walk(g,u,a,85);
       return 0
     }
     // 首领搁浅时海面挡在它前面。照平常的站位走，会顶着岸边走不过去，十五秒读不出一条。
     // 远程上岸后各挑一个走得到的点，站住打到它下水。
     if(s.beach&&!CLS[u.cls].auto?.melee&&!isTank(g,u))return walk(g,u,(s.beach.spots??={})[u.id]??=perch(g,b,u),14);
     if(s.shake&&wing(a,u)===s.shake.k)return walk(g,u,{x:a.x-s.shake.k*66,y:u.y},24);
     const pair=w?.pairs.find(q=>q.u===u||q.v===u);
     if(pair){
       const side=pair.u===u?pair.left:pair.right;
       if(side!==wing(a,u))return walk(g,u,{x:a.x+side*68,y:a.y+clamp(u.y-a.y,-195,195)},15);
       // 已经站对边就停在这儿打到连线结算。放回平常站位又会走到另一边，来回跑，读条全断。
       if(w.t<1.2||dist(u,b)-b.r<(CLS[u.cls].auto?.melee?u.r+MELEE_R:CLS[u.cls].rng)-10)return dutyStand(g,u)
     }
     return 0
   },
   ground(c,g,b,s){
     const a=b.arena,d=s.dive;
     if(!s.flying){
       for(const q of board(g,b,s)){
         const hot=d?.q===q&&d.locked;
         sector(c,a,q.a,q.half,a.r,hot?'#ef604645':'#87ddec19',hot?'#ff9276':'#b1edf970',inner)
       }
       circle(c,a,inner,'#b1eff977');
       if(d){
         const q=d.q;
         const [x,y]=W2S(b.x,b.y);c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z*KY);c.rotate(d.dir);
         c.beginPath();c.ellipse(49,0,127,54,0,0,TAU);c.moveTo(-65,0);c.lineTo(-132,60);c.lineTo(-111,0);c.lineTo(-132,-60);c.closePath();
         c.fillStyle='#07163283';c.fill();c.restore();
         if(d.locked){
           for(const p of surf(g,a,q))circle(c,p,32,'#7afad2','#61d8d744');
           for(let i=-2;i<=2;i++){
             let p=pt(a,q.a+.2*i,inner);
             for(let j=1;j<=5;j++){
               const z=pt(a,q.a+.2*i+.06*(j%2),inner+(a.r-inner)*j/5);line(c,p,z,'#e4ffffca',3);p=z
             }
           }
         }
       }
       if(s.foam)sector(c,a,s.foam.q.a,PI/4,inner+(a.r-inner)*(1-s.foam.t/.63),'#cbffff70','#d6ffff',inner)
     }else{
       for(const k of [-1,1]){
         const danger=s.shake?.k===k,an=k<0?PI:0;
         sector(c,a,an,PI/2,a.r,danger?'#fc642b44':'#90b7df18',danger?'#ff9364':'#e8ecfc87');
         for(let i=-5;i<=5;i++){
           const p=pt(a,an+i*.23,a.r*(1-.006*i*i));
           line(c,pt(a,an+i*.23,91),p,'#c7e0ff48',8);
           line(c,p,pt(p,an+PI-.54,48),'#cad9ee59',5)
         }
       }
       for(const q of s.chain?.pairs||[])if(alive(q.u)&&alive(q.v))for(const p of [q.u,q.v])circle(c,p,25,q.same?'#ffcf4b':'#53fff3')
     }
     for(const u of g.party)if(alive(u)&&s.drift[u.id]){
       circle(c,u,29,'#a2e8ff','#65d2ef4c',2);
       if(u===g.player)circle(c,shore(g,a,s,u),18,'#80ffc9','#53eebe4d',3)
     }
   },
   draw(c,g,b,s,t){
     c.save();const a=b.arena,d=s.dive,p=g.player;
     // 倒数写在要去的落点上。裂冰那头常在血条后面，写了也看不见。
     if(!s.flying&&d?.locked)for(const q of surf(g,a,d.q))label(c,q,'乘浪 '+Math.ceil(d.t),'#aaffdd',4);
     if(s.flying){
       if(s.shake)label(c,pt(a,s.shake.k<0?PI:0,a.r*.56),'抖翅 '+Math.ceil(s.shake.t),'#ffcf84');
       for(const q of s.chain?.pairs||[]){
         if(!alive(q.u)||!alive(q.v))continue;
         const col=q.same?'#ffcf4b':'#53fff3';
         c.setLineDash(q.same?[]:[10,5]);line(c,q.u,q.v,col,3);c.setLineDash([]);
         if(q.u===p||q.v===p)label(c,p,(q.same?'同翼 ':'分翼 ')+Math.ceil(s.chain.t),col,-58)
       }
     }
     const v=alive(p)&&s.drift[p.id];
     if(v){
       const bearing=angle(p,shore(g,a,s,p)),tip=pt(p,bearing,62+5*dsin(t*7));
       line(c,pt(p,bearing,23),tip,'#98ffd4',4);
       for(const sign of [-1,1])line(c,tip,pt(tip,bearing+PI+sign*.58,18),'#98ffd4',4);
       label(c,p,v.hits?'离开碎冰':('离开碎冰 '+Math.ceil(v.next-v.t)+'秒'),'#defbff',-58)
     }
     const f=s.frost[p.id];
     // 头顶最多两行：上面一行留给自己身上的状态，下面一行是要做的动作。
     const ride=s.ride[p.id]-g.t;
     if(ride>0)label(c,p,'乘浪 '+Math.ceil(ride),'#79ffe1',-73);
     else if(!v&&f?.until>g.t)label(c,p,'霜痕 '+f.n+'层 · '+Math.ceil(f.until-g.t)+'秒','#b5eeff',-73);
     c.restore()
   }
 })
})();
