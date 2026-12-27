// 单挑的命中仅看收招那一拍的脚点。现有铁甲、弩车和亲卫沿用原战斗单位。
(()=>{
 const {alive,pt,angle,walk,hit,stun,circle,line,label,sector,sound}=tqPlanKit;
 const id='tq_ge',armor=MOB[id].m7.find(a=>a.k==='armor');
 MOB[id].m7=[{...armor,cd:0}];
 function open(g,b,s){
   const u=bpLeader(g);if(!u)return;
   bpRound(g);
   const a=b.arena,c=pt(a,angle(a,u),Math.min(a.r-190,dist(a,u)));
   const d=g.m7.duel={...c,r:170,s:b.id,id:u.id,t:13.7,dur:13.7,dk0:b.dmgK,a:{win:1.1}};
   Object.assign(d,{n:0,ok:0,elapsed:0,next:.35});s.duel=d;
   const t=angle(c,a);
   const v=pt(c,t,88);b.x=b.px=v.x;b.y=b.py=v.y;
   const p=pt(c,t+PI,32);u.x=u.px=p.x;u.y=u.py=p.y;u.dash=null;
   b.bc={id:'tqDuel',t:0,dur:13.5,n:'斩将',hard:1};b.swing=null;
   const off=g.tanks.find(q=>q!==u&&alive(q))||g.tank;
   for(const k of [-1,1]){
     const z=pt(c,t+k*.93,220);
     const guard=mkMob(g,'tq_qinwei',b.lv,z.x,z.y,{sumBy:b.id,pack:b.pack,hpK:4,dmgK:b.pow/lvK(b.lv)*(roleOf(u)==='heal'?.8:1)});
     clampB(g,guard);engage(g,guard,off||u)
   }
 }
 function begin(g,b,s,d,u){
   // 顺序不固定，背不下来；同一招最多连两次。
   let type=Math.floor(g.rnd()*3);
   const [x,y]=s.last;
   if(x===type&&y===type)type=(type+1+Math.floor(g.rnd()*2))%3;
   s.last=[y,type];
   d.n++;d.next+=2.2;
   const t=g.heroic?(s.rounds>=3?.8:.9):1.1;
   d.strike={type,t,a:angle(b,u),x:b.x,y:b.y};
   b.face=d.strike.a;b.act=type===0?'cleave':type===1?'charge':'raise';b.actT=0;
   sound(g,['swing','clang','bow'][type])
 }
 function finish(g,b,s,d,u,m,ok){
   s.moves++;d.strike=null;
   // 刚追到身前，紧接一刀横扫要退开一百码，多给半秒看招。
   if(m.type===2)d.next=Math.max(d.next,d.elapsed+.5);
   if(!ok){
     hit(g,b,u,[.30,.35,.25][m.type]*(isTank(g,u)?.5:1),['横扫','直刺','追箭'][m.type]);
     bpFail(g,u);return
   }
   d.ok++;
   if(isTank(g,u)){u.shield=(u.shield||0)+u.hpMax*.2;u.shieldT=Math.max(8,u.shieldT||0)}
   else if(roleOf(u)==='heal'){for(const v of g.party)if(alive(v))healU(g,u,v,v.hpMax*.1,true,false,true)}
   else b.hp=Math.max(1,b.hp-Math.round(.008*b.hpMax))
 }
 khPlan(id,{
   name:'退闪追',deadly:1,title:'断戟旗',hardTip:'至少单挑三轮，招招都拆对',
   notes:['横扫退，直刺侧闪，后撤追','单挑者仍能加血，留意亲卫','看刀、枪、后仰，结束后装弩'],
   fault:['单挑拆招失败','横刀退出半圆，枪尖侧闪，后仰贴近'],
   init(g,b,s){
     if(!g.m7)m7Init(g);Object.assign(s,{cd:16,moves:0,armor:0,last:[-1,-1]})},
   reset(g,b,s){s.hard=s.hard&&s.moves>=15;g.m7.duel=null},
   damage(g,b,s,src,tg,n){return s.duel&&tg===b&&src?.id!==s.duel.id?n*.5:n},
   task(g,b,s,u){return s.duel?.strike||s.duel||b.m7arm},
   tick(g,b,s,dt){
     if(s.armor>0&&(s.armor-=dt)<=0)m7Fire(g,b,armor);
     // 普通队伍若在第三轮之前就打进斩杀期，留足两轮间的恢复时间，提前开第三轮。
     if(!g.heroic&&s.rounds===2&&!s.duel&&s.cd<=18&&b.hp<=b.hpMax*.25)s.cd=0;
     if((s.cd-=dt)<=0&&!s.duel){s.cd+=38;open(g,b,s)}
     const d=s.duel;if(!d)return;
     let u=g.byId[d.id];if(!alive(u)){
       u=bpLeader(g);s.hard=false;if(!u)return;
       d.id=u.id;g.m7.duel=d
     }
     d.elapsed+=dt;
     if(d.elapsed>=12&&d.n>=5&&!d.strike||d.elapsed>=13.5){
       g.m7.duel=s.duel=null;b.bc=null;s.armor=4;
       if(d.ok>=4)stun(b,d.ok===5?8:4,d.ok===5?1.30:1);
       else b.dmgK*=1.1;
       // 五招只拆对两招以下，全团替你挨一下。
       // 英雄五招错两招就算失手。
       if(d.ok<=(g.heroic?3:2)&&!bpStrike(g,'斩将失手'))for(const v of g.party)hit(g,b,v,.25,'斩将失手');
       return
     }
     if(!d.strike&&d.n<5&&d.elapsed>=d.next)begin(g,b,s,d,u);
     const m=d.strike;if(!m)return;
     if(m.chase){
       if(dist(b,u)<=90)return finish(g,b,s,d,u,m,true);
       if((m.chase-=dt)<=0)finish(g,b,s,d,u,m,false);return
     }
     if((m.t-=dt)>0)return;
     if(m.type===2){
       const q=pt(b,angle(b,d),200),p=pt(d,angle(d,q),Math.min(d.r-b.r,dist(q,d)));
       b.x=p.x;b.y=p.y;m.chase=1.6;return
     }
     const x=u.x-m.x,y=u.y-m.y,c=dcos(m.a),v=dsin(m.a),ahead=x*c+y*v;
     const bad=m.type===0?ahead>0&&dist(m,u)<=150:ahead>=0&&ahead<340&&Math.abs(x*v-y*c)<30+u.r;
     finish(g,b,s,d,u,m,!bad)
   },
   duty(g,b,s,u){
     const d=s.duel;if(!d||d.id!==u.id)return 0;
     const m=d.strike;
     if(!m)return 0;
     if(u!==g.player){
       if(m.fail===undefined)m.fail=g.rnd()<1.5*raidCrewRate(g,u,'me');
       if(m.fail)return 2
     }
     if(m.type===2)return m.chase?walk(g,u,b,70):2;
     if(!m.type){
       const goal=pt(d,angle(b,d),d.r-u.r-4);
       return walk(g,u,goal,5)
     }
     // 起步时选定一侧就不再改，免得在枪尖前左右来回抖。
     if(!m.side){const l=pt(u,m.a+PI/2,103),r=pt(u,m.a-PI/2,103);m.side=dist(l,d)<dist(r,d)?l:r}
     return walk(g,u,m.side,5)
   },
   ground(c,g,b,s){
     const d=s.duel;if(!d)return;
     const [x,y]=W2S(d.x,d.y),r=d.r*VIEW.z;
     c.beginPath();c.rect(0,0,LW,LH);c.ellipse(x,y,r,r*KY,0,0,TAU);
     c.fillStyle='#07071656';c.fill('evenodd');circle(c,d,d.r,'#f4be63');
     const m=d.strike;if(!m)return;
     if(!m.type)sector(c,m,m.a,PI/2,150,'#e5463652','#ff9378');
     if(m.type===1){const q=pt(m,m.a,340);m7Band(c,m.x,m.y,q.x,q.y,60);c.fillStyle='#e44f4259';c.fill();c.strokeStyle='#ffc3aa';c.stroke()}
     if(m.type===2)circle(c,b,90,'#78e7ae','#47d69630')
   },
   draw(c,g,b,s){
     const d=s.duel,m=d?.strike;if(!m)return;
     const a=m.a+(m.type===0?PI/2:m.type===1?0:PI*.8);
     const p=pt(b,a,85);line(c,b,p,'#382429',10);line(c,b,p,'#ffe9b0',5);
     if(m.type!==2)line(c,pt(p,a+.6,25),p,'#f9ba58',5);
     const [x,y]=W2S((g.byId[d.id]||b).x,(g.byId[d.id]||b).y);
     txt(c,['退','闪','追'][m.type],x,y-104*VIEW.z,'700 24px '+FONT,'#ffe59d','center',4)
   }
 })
})();
