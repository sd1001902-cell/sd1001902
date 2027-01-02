/* 兵主蚩尤。四件兵器插在场边，夺一件就被他追着砍，坦克绕到他背后一声喝断，趁他转身从背后捅碎。
   一轮分四段：亮兵器 lit → 被追 run → 喝断 turn（背后露出捅刺区）→ 捅碎，破防八秒。拿的人倒下，兵器掉在原地 drop，就近的人接着拿。
   四件全碎，铁额跟着碎，全队放开打。打到半血他把四件重新铸回来，起大雾，往后每件都要冲出光圈去摸。全部判定用地面坐标，画面不参与。 */
(()=>{
 const {alive,near,angle,pt,walk,stun,line,label,circle,sector,sound}=tqPlanKit;
 const id='tq_chiyou',names={spear:'矛',axe:'斧',yue:'钺',hook:'戈'};
 MOB[id].m7=[];
 // 两个数的是 [普通, 英雄]，只放宽限时和捅刺窗口。走法、分工、喝断的规矩两种难度同一套，玩家和队友也同一套。
 const K={
   first:12,rest:18,retry:10,limit:[16,12],open:[1.8,1.12],gap:2,late:10,calm:3.6,last:2.6,
   ring:58,hold:.6,turn:.3,zone:116,half:1.08,chop:.65,leap:.55,mark:88,light:150,guard:[.38,.46,.55,.65]
 };
 const hard=(g,k)=>K[k][g.heroic?1:0];
 // 这里写的就是最终掉的血。首领的机制倍率先除掉，狂暴照乘。
 const hurt=(g,b,u,k,n)=>{if(alive(u)&&g.state==='play')raidHit(g,b,u,k*m7K(b)/(b.khRaidTune?.[2]||1),n)};
 const off=(a,b)=>Math.abs(angDiff(a,b));
 // 场地是一整间八角屋，比 arena.r 大得多，离墙多远按屋子量。
 const room=(g,p,m)=>inBox(fightBox(g),p.x,p.y,m);
 const armor=s=>s.bare?0:K.guard[Math.min(3,s.taken.size)];
 const say=(g,u,mine,text,status)=>khCall(g,'chiyou',u===g.player?mine:text,status);

 /* ---------- 他手里的招：每件兵器一招，捅碎就没有了 ---------- */
 function weapon(g,b,s){
   const q=s.posture,t=g.byId[b.target];
   if(!q||!alive(t)||b.bc||b.stun>0)return;
   const k=(1+.12*s.taken.size)*b.pow*m7K(b),a=angle(b,t);
   if(q.id==='spear'||q.id==='axe'){
     const axe=q.id==='axe';b.face=a;
     addZone(g,{kind:'cone',x:b.x,y:b.y,r:axe?178:306,a,half:axe?.93:.38,
       t:axe?1.1:1.2,dmg:(axe?1600:1750)*k,s:b.id,n:names[q.id],phys:1});
   }else if(q.id==='hook'){
     const p=m7Far(g,b,{});
     if(p){p.x=p.px=b.x+50;p.y=p.py=b.y;clampB(g,p);tqPlanKit.hit(g,b,p,.25*(1+.12*s.taken.size),'勾戈')}
   }else{
     const p=g.party.filter(p=>alive(p)&&!isTank(g,p)&&dist(p,b)<520).sort((u,v)=>u.hp/u.hpMax-v.hp/v.hpMax)[0];
     if(p)tqPlanKit.hit(g,b,p,.3*(1+.12*s.taken.size),'钺')
   }
   s.strike={spear:3.2,axe:4.1,yue:6,hook:7}[q.id]
 }
 function advance(s){
   const i=s.posts.indexOf(s.posture),next=s.posts.slice(i+1).concat(s.posts.slice(0,i+1)).find(q=>!s.taken.has(q.id));
   s.posture=next;s.change=12;s.strike=next?.id==='hook'?6:3
 }

 /* ---------- 分工 ---------- */
 const tanks=g=>g.tanks.filter(alive);
 // 谁去夺：玩家和队友轮流。玩家是坦克就一直交给队友，他负责喝断。
 function bearer(g,s,spot,skip){
   const p=g.player;
   if(!skip&&!isTank(g,p)&&alive(p)&&s.turns%2===1)return p;
   const pool=g.party.filter(u=>u!==p&&u!==skip&&alive(u)&&!isTank(g,u));
   const dps=pool.filter(u=>roleOf(u)==='dps');
   return near(spot,dps.filter(u=>u.hp>u.hpMax*.6).length?dps.filter(u=>u.hp>u.hpMax*.6):dps.length?dps:pool)||(!isTank(g,p)&&alive(p)?p:null)
 }
 // 替挡的人。坦克还在时只派一个，专挡最险的一下；坦克都倒了就派三个轮流上。
 function guards(g,q){
   const n=tanks(g).length?1:3;
   return g.party.filter(u=>u!==g.player&&u!==q.by&&alive(u)&&!isTank(g,u)&&roleOf(u)==='dps')
     .sort((u,v)=>(CLS[v.cls].auto?.melee?1:0)-(CLS[u.cls].auto?.melee?1:0)||v.hp/v.hpMax-u.hp/u.hpMax).slice(0,n).map(u=>u.id)
 }
 // 该谁喝断：玩家是坦克就是他，不然挑已经绕到背后的那个坦克。
 function caller(g,b,q){
   const p=g.player,list=tanks(g);
   if(list.includes(p))return p;
   const back=angle(q.by,b);
   return list.sort((u,v)=>off(angle(b,u),back)-off(angle(b,v),back))[0]
 }

 // 把嘲讽还给坦克，谁当坦克都一样。平常八秒一次，一轮里来不及喊第二声。
 const refund=(v,t=0)=>{const sk=TANK_TAUNT[v.cls];if(sk)v.cds[sk]=Math.min(v.cds[sk]||0,t)};

 /* ---------- 一轮 ---------- */
 function light(g,b,s){
   bpRound(g);s.turns++;
   const left=s.posts.filter(q=>!s.taken.has(q.id)),away=left.filter(q=>dist(q,b)>200),pool=away.length?away:left;
   const post=pool[Math.floor(g.rnd()*pool.length)],fog=!!s.cart;
   const q=s.fog=s.q={id:post.id,spot:post,stage:'lit',t:0,hold:0,by:null,fog,pulse:1,chops:0,blocks:0,wins:0,guards:[]};
   q.by=bearer(g,s,post);
   if(!q.by){s.fog=s.q=s.cart=null;s.cd=5;return}
   q.first=q.by.id;
   if(fog)b.act='raise',b.actT=0;
   say(g,q.by,(fog?'大雾！照箭头去夺':'你去夺')+names[q.id]+'，站一下就拿',fog?'大雾！留在光里，'+q.by.name+'去夺'+names[q.id]:q.by.name+'去夺'+names[q.id]);
   sound(g,'warn')
 }
 function take(g,b,s,q,u){
   q.by=u;q.stage='run';q.ran=0;q.cd=0;q.chopCd=.9;q.leapCd=1.5;q.leap=null;q.calm=K.calm+g.rnd()*1.1;q.blockCd=0;q.ready=0;q.h=null;
   q.left=q.left===undefined?hard(g,'limit'):Math.min(hard(g,'limit'),q.left+4);
   q.guards=guards(g,q);
   b.swing=null;b.face=angle(b,u);b.act='raise';b.actT=0;
   b.bc={id:'chiRage',n:'夺我兵器',t:0,dur:.8,hard:1};q.still=.8;
   rmBuff(b,'taunt');
   for(const v of tanks(g))refund(v);
   const p=g.player;
   khCall(g,'chiyou',u===p?'快跑！等坦克把他喝住':isTank(g,p)&&alive(p)?'绕到他背后，亮了就嘲讽':u.name+'被追，挡在前面能拖住他');
   sound(g,'roar')
 }
 const calm=(g,b)=>{
   const t=alive(g.tank)?g.tank:tanks(g)[0];
   rmBuff(b,'taunt');
   if(b.bc?.id?.startsWith('chi'))b.bc=null;
   if(t){t2taunt(g,t,b,3);b.target=t.id}
 };
 function finish(g,b,s,q,ok){
   s.log.push({n:s.turns,id:q.id,me:q.by===g.player||q.first===g.player.id,who:q.by?.id,ok,fog:q.fog,turns:q.wins,chops:q.chops,blocks:q.blocks,sec:+q.t.toFixed(1),ran:+(q.ran||0).toFixed(1),at:q.at||[]});
   s.fog=s.q=s.cart=null;s.tauntCue=undefined;
   // 没捅出去的那件很快再亮，输在做错上，不输在干等上。
   s.cd=ok?K.rest+8:K.retry;
   calm(g,b)
 }
 function fail(g,b,s,q){
   finish(g,b,s,q,false);
   s.fx={k:'fail',t:g.t,x:b.x,y:b.y};
   // 一轮最多记一次，没去夺已经记过的不再加。
   if(!q.struck)bpStrike(g,names[q.id]+'没捅出去')
 }
 function stab(g,b,s,q,u){
   finish(g,b,s,q,true);
   s.taken.add(q.id);s.open=8;
   if(u===g.player||q.call===g.player.id)s.mine++;
   if(s.posture?.id===q.id||!s.posture)advance(s);
   b.guardK=0;stun(b,8,1.15,8);
   u.dash={tid:b.id,t:0};
   s.fx={k:'break',t:g.t,x:b.x,y:b.y,a:angle(b,u)};
   // 拿兵器的人一路放不了读条，这一下补给他。
   dealDmg(g,u,b,Math.round(b.hpMax*.008),{raw:1,nocrit:1,khExtra:1,khWeapon:1,khN:'捅穿'});
   const last=s.bare=s.taken.size===s.posts.length;
   // 手里没兵器了，拳头抡得更快。
   if(last)b.atkK=1.3;
   khCall(g,'chiyou',names[q.id]+'碎了！'+(last?'铁额全碎，放开打':'破防八秒，开爆发'),1);
   sound(g,'smash')
 }
 // 喝断：他一转身，捅刺区就露在背后。
 function turn(g,b,s,q,t){
   q.wins++;q.call=t.id;q.shout=q.chop=q.leap=null;q.ready=0;q.cue=false;
   if(s.tauntCue)s.tauntCue=0;   // 已经喝住，嘲讽键的灯灭掉
   q.turn={t:0,dur:K.turn+hard(g,'open'),from:b.face,to:angle(b,t),by:t.id};
   b.swing=null;b.act='stag';b.actT=0;
   b.bc={id:'chiTurn',n:'被喝住',t:0,dur:q.turn.dur,hard:1};
   ev(g,{k:'taunt3',u:t.id});
   say(g,q.by,'他转身了，冲上去捅！',t===g.player?'喝住了，等队友捅':q.by.name+'去捅他背后');
   sound(g,'taunt')
 }
 function drop(g,b,s,q){
   const p={x:q.by.x,y:q.by.y,r:12};clampB(g,p);
   q.stage='drop';q.spot=p;q.hold=0;q.shout=q.turn=q.chop=q.leap=null;q.t0=q.t;
   s.tauntCue=undefined;calm(g,b);
   const dead=q.by;q.by=near(p,g.party.filter(u=>u!==dead&&alive(u)&&!isTank(g,u)));
   if(!q.by)return fail(g,b,s,q);
   say(g,q.by,names[q.id]+'掉了，快去接着拿',names[q.id]+'掉了，'+q.by.name+'去捡',-1)
 }
 // 走到兵器旁站一下就拿。点了名的人和玩家都能拿，坦克不拿。
 function reach(g,b,s,q,dt){
   const p=g.player,on=u=>alive(u)&&!isTank(g,u)&&dist(u,q.spot)<=K.ring,u=on(q.by)?q.by:on(p)?p:null;
   q.hold=u?q.hold+dt:0;
   if(u&&q.hold>=K.hold)return take(g,b,s,q,u);
   const wait=q.t-(q.t0||0);
   if(q.by===p&&wait>K.late-4&&!q.warn&&dist(p,q.spot)>K.ring){q.warn=1;say(g,p,'快去夺'+names[q.id]+'，再不去算失误','',-1)}
   if(alive(q.by)&&wait<K.late&&!(q.by!==p&&wait>5&&dist(q.by,q.spot)>K.ring*2&&!(q.swap>q.t)))return;
   // 人倒了、走丢了、半天没动身：换一个队友去。
   const old=q.by,next=bearer(g,s,q.spot,old||p);
   if(!next||next===old)return wait>25?fail(g,b,s,q):undefined;
   q.by=next;q.t0=q.t;q.swap=q.t+5;
   say(g,next,'你去夺'+names[q.id],next.name+'替你去夺'+names[q.id],old===p?-1:undefined);
   // 点到玩家却没去：队友照样替他做完，但算一次失误。倒下的人不算。
   if(old===p&&alive(p)&&!q.struck){q.struck=1;bpStrike(g,'没人去夺'+names[q.id])}
 }
 function chase(g,b,s,q,dt){
   const u=q.by,p=g.player,T=q.turn;
   if(!alive(u))return drop(g,b,s,q);
   q.ran+=dt;
   // 坦克按下的嘲讽先记下来，再把他的眼睛拧回拿兵器的人身上。
   const tb=hasBuff(b,'taunt'),who=!T&&tb&&tb.by!==u.id&&g.byId[tb.by],gap=dist(b,u),back=angle(u,b),by=caller(g,b,q);
   const pressed=who&&isTank(g,who)&&alive(who)&&who,posed=v=>off(angle(b,v),back)<.85&&dist(v,b)<250,close=gap<285;
   // 什么时候喝得住：刚红眼的几秒谁喊都没用，之后拿兵器的人在近处就行。快到点了不管远近都让喊。
   const open=q.cd<=0&&(close&&q.ran>=q.calm||q.left<K.last),ready=by&&posed(by)&&open;q.cue=ready&&!T;
   if(T){
     // 倒数照走，头顶写几秒就是几秒。英雄够喊两回，普通够三回。
     T.t+=dt;q.left-=dt;b.face=T.from+angDiff(T.from,T.to)*Math.min(1,T.t/K.turn);
     addBuff(b,'taunt',.5,{by:T.by});b.target=T.by;b.autoT=Math.max(b.autoT,.6);
     T.gap??=Math.round(gap);
     if(T.t>=K.turn*.8&&gap<=K.zone&&off(angle(b,u),T.to+PI)<=K.half){(q.at??=[]).push([T.gap,+T.t.toFixed(2)]);return stab(g,b,s,q,u)}
     if(T.t<T.dur)return;
     (q.at??=[]).push([T.gap,0]);
     // 没赶上。他回过头接着追。
     q.turn=null;b.bc=null;q.cd=K.gap;q.chopCd=.7;
     for(const v of tanks(g))refund(v,K.gap);
     if(q.left>1)say(g,u,'没赶上，再溜一圈','没捅中，再来一次',-1)
   }
   addBuff(b,'taunt',.5,{by:u.id});b.target=u.id;b.autoT=Math.max(b.autoT,.6);b.swing=null;
   q.left-=dt;q.cd-=dt;q.chopCd-=dt;q.leapCd-=dt;q.blockCd-=dt;
   s.tauntCue=by===p?(ready?1:0):undefined;   // 玩家当坦克时，嘲讽键跟着亮
   if(pressed){
     if(posed(pressed)&&open)return turn(g,b,s,q,pressed);
     // 喊早了不算数，嘲讽半秒后还给他。
     refund(pressed,.5);
     if(pressed===p)khCall(g,'chiyou',!posed(p)?'先绕到他背后再嘲讽':!close?'等队友靠近再嘲讽':'他正红眼，等一下再喝',-1)
   }
   if(q.chop){
     if((q.chop.t-=dt)>0)return;
     const a=q.chop.a;q.chop=null;b.bc=null;q.chopCd=1.9;
     for(const v of g.party)if(alive(v)&&dist(v,b)<=b.r+88&&off(angle(b,v),a)<.8){
       if(v===u)q.chops++;hurt(g,b,v,isTank(g,v)?.25:K.chop,'怒劈');
       if(v===p){khReviewFault(g,id);if(alive(v))khCall(g,'chiyou','挨了一刀，别停下来',-1)}
     }
     return
   }
   // 跃斩：盯住脚下那一点跳过来。一直在跑就砍不到，停下来等的人会挨。
   if(q.leap){
     const v=q.leap;v.t-=dt;
     if(v.t<=.22){const k=Math.min(1,dt/Math.max(dt,v.t+dt));b.x+=(v.x-b.x)*k;b.y+=(v.y-b.y)*k;clampB(g,b)}
     if(v.t>0)return;
     q.leap=null;b.bc=null;q.chopCd=Math.max(q.chopCd,.8);s.fx={k:'land',t:g.t,x:b.x,y:b.y};sound(g,'smash');
     for(const w of g.party)if(alive(w)&&dist(w,v)<=K.mark+w.r*.5){
       if(w===u)q.chops++;hurt(g,b,w,isTank(g,w)?.25:K.leap,'跃斩');
       if(w===p){khReviewFault(g,id);if(alive(w))khCall(g,'chiyou','别站着等，他会跳过来',-1)}
     }
     return
   }
   // 站住喘气的时间自己数，不靠他的读条，读条被别的东西打断也不会卡住。
   if(q.still>0){if((q.still-=dt)>0)return;if(b.bc?.id?.startsWith('chi'))b.bc=null}
   if(b.bc&&q.left>0)return;
   // 有人站到他前面：停下来先砍挡路的。挡满三次，他踉跄转身，没有坦克也能捅。
   if(q.blockCd<=0)for(const v of g.party){
     if(v===u||!alive(v)||v!==p&&!q.guards.includes(v.id)||dist(v,b)>b.r+v.r+34||off(angle(b,v),angle(b,u))>.75||dist(v,b)>gap+8)continue;
     q.blocks++;q.blockCd=tanks(g).length?3.2:1.7;q.chopCd=Math.max(q.chopCd,1.5);
     b.act='cleave';b.actT=0;b.bc={id:'chiBlock',n:'被挡住',t:0,dur:1.3,hard:1};q.still=1.3;
     hurt(g,b,v,isTank(g,v)?.2:.36,'挡刀');
     if(q.blocks>=3){q.blocks=0;turn(g,b,s,q,{id:v.id,x:2*b.x-u.x,y:2*b.y-u.y});return}
     if(v===p)khCall(g,'chiyou','挡住了，再挡 '+(3-q.blocks)+' 次他就踉跄',1);
     return
   }
   if(q.chopCd<=0&&gap<=b.r+u.r+24){
     b.act='cleave';b.actT=0;b.face=angle(b,u);
     q.chop={t:.5,a:b.face};b.bc={id:'chiChop',n:'怒劈',t:0,dur:.6,hard:1};sound(g,'swing');return
   }
   if(q.leapCd<=0&&!q.shout&&gap>105&&gap<340&&q.left>1.5){
     q.leapCd=4.6;q.leap={x:u.x,y:u.y,t:.8,dur:.8};b.face=angle(b,u);b.act='charge';b.actT=0;
     b.bc={id:'chiLeap',n:'跃斩',t:0,dur:.9,hard:1};sound(g,'rush');return
   }
   if(q.shout&&g.t-q.shout.at>2.2)q.shout=null;
   if(q.left<=0&&!q.shout)fail(g,b,s,q)
 }
 // 雾里每秒掉血。拿兵器的人本来就要冲出去，掉得轻一点。
 function mist(g,b,s,q,dt){
   if(!q.fog||(q.pulse-=dt)>0)return;
   q.pulse+=1;
   for(const v of g.party)if(alive(v)&&dist(v,s.car)>K.light+v.r)hurt(g,b,v,v===q.by?.05:isTank(g,v)?.035:.1,'迷雾')
 }
 // 半血：碎掉的兵器全铸回来，从此大雾不散场，每件都要去雾里摸。
 function forge(g,b,s){
   s.forged=true;s.bare=false;b.atkK=1;s.taken.clear();advance(s);
   s.cart=s.car;s.cd=5;s.fx={k:'forge',t:g.t,at:s.posts};
   b.act='raise';b.actT=0;
   khCall(g,'cart','他重铸四件兵器，快进光圈');sound(g,'roar')
 }

 /* ---------- 电脑队友 ---------- */
 // 溜他：和他隔开一百六十码上下，离墙远一点，别来回掉头。
 function kite(g,b,s,q,u){
   if(q.turn)return walk(g,u,pt(b,q.turn.to+PI,b.r+u.r+12),6);
   const d=dist(u,b),want=q.ran>5?150:170,next=pt(b,angle(b,u),Math.min(55,d*.4));
   dutyHold(u);u.ai.goal=null;
   if(d>want+34&&dist(next,u)>want&&!q.chop&&!q.leap&&q.leapCd>.3){u.mx=u.my=0;return dutyStand(g,u)}
   let best=null,bv=-1e9;
   for(let i=0;i<16;i++){
     const h=i*TAU/16,p=pt(u,h,70),n=dist(p,next);
     if(!room(g,p,u.r+12))continue;
     const v=-Math.abs(n-want)*(n<want?2.3:.9)-(room(g,pt(u,h,170),u.r)?0:60)+(q.h===null?0:16*dcos(h-q.h))-(q.leap?3*Math.max(0,K.mark+40-dist(p,q.leap)):0);
     if(v>bv){bv=v;best=h}
   }
   if(best===null)return walk(g,u,s.car,10);
   q.h=best;u.mx=dcos(best);u.my=dsin(best);return 1
 }
 // 喝断：站稳了先喊一秒，给拿兵器的人掉头的时间，再按下自己的嘲讽。谁按都走 chase 里同一段判定。
 function shout(g,b,q,u){
   const v=q.shout;
   if(!v||v.by!==u.id){
     q.ready=q.cue?q.ready+TICK:0;
     if(q.ready>=.12+.5*(1-khPartyFamiliarity(g,u)/KH_MASTERY_CAP))q.shout={by:u.id,t:1,dur:1,at:g.t};
     return
   }
   if((v.t-=TICK)>0||!q.cue)return;
   const old=u.target;u.target=b.id;
   if(castSk(g,u,TANK_TAUNT[u.cls])==='ok')q.shout=null;
   u.target=old
 }
 // 坦克绕到他背后。身子挡在中间时沿着他转过去。
 function flank(g,b,q,u){
   if(q.turn)return q.turn.by===u.id?2:0;
   if(caller(g,b,q)===u)shout(g,b,q,u);
   const list=tanks(g).filter(v=>v!==g.player),want=angle(q.by,b)+(list.length>1&&list[1]===u?.45:0),now=angle(b,u),d=angDiff(now,want),r=b.r+u.r+26;
   if(Math.abs(d)>.7&&dist(u,b)<r+70)return walk(g,u,pt(b,now+Math.sign(d)*.7,r+14),6);
   return walk(g,u,pt(b,want,r),9)
 }
 // 光圈里的站位：坦克在一侧，其余人站另一侧。
 function seat(g,b,s,u){
   const c=s.car,side=angle(b.arena,s.q?.spot||b)+PI/2;
   if(u.id===b.target&&isTank(g,u))return walk(g,u,dist(b,c)>70?pt(c,angle(b,c),45):pt(c,side,88),16);
   if(dist(u,c)<K.light-34&&dist(u,b)>b.r+u.r)return 0;
   return walk(g,u,pt(c,side+PI+dsin(u.id*2.4)*1.1,92),14)
 }
 function duty(g,b,s,u){
   const q=s.q;
   if(!q){
     if(s.cart)return seat(g,b,s,u);
     // 追杀常把他带到墙边。空档里主坦把他领回场中，下一件兵器离谁都不远。
     if(isTank(g,u)&&u.id===b.target&&dist(b,s.car)>190&&!(b.stun>0)&&!s.landPlan?.sky?.job&&!s.landPlan?.heavy)return walk(g,u,pt(s.car,angle(b,s.car),70),16);
     return 0
   }
   if(q.stage!=='run')return u===q.by?walk(g,u,q.spot,q.stage==='lit'?16:10):q.fog?seat(g,b,s,u):0;
   if(u===q.by)return kite(g,b,s,q,u);
   // 他跳过来、抡下来都是砸一片，旁人也得让开。
   if(q.leap&&dist(u,q.leap)<K.mark+u.r+6)return walk(g,u,pt(q.leap,dist(u,q.leap)>4?angle(q.leap,u):angle(b,q.leap)+PI/2,K.mark+u.r+22),6);
   if(q.chop&&!q.guards.includes(u.id)&&dist(u,b)<b.r+100&&off(angle(b,u),q.chop.a)<.95)return walk(g,u,pt(b,q.chop.a+(angDiff(q.chop.a,angle(b,u))>=0?1.25:-1.25),Math.max(b.r+u.r+8,dist(u,b))),6);
   if(isTank(g,u))return flank(g,b,q,u);
   if(q.guards.includes(u.id)&&!q.turn){
     const a=angle(b,q.by),risk=!tanks(g).length||dist(b,q.by)<122&&!q.shout||q.by.hp<q.by.hpMax*.35;
     if(q.blockCd<=.4&&risk)return walk(g,u,pt(b,a,b.r+u.r+18),8);
     if(!q.fog){
       const now=angle(b,u),sd=angDiff(a,now)>=0?1:-1;
       return walk(g,u,pt(b,a+sd*1.15,b.r+u.r+22),14)
     }
   }
   return q.fog?seat(g,b,s,u):0
 }

 khPlan(id,{
   name:'夺兵捅背',deadly:1,cap:[3,2],pct:[.6,.68],title:'指南车',hardTip:'亲手捅碎三件，全场零失手',
   notes:['绕到他背后喝断，让他转过身','盯住被追的人，挨刀马上抬','夺下兵器溜住他，转身就捅背'],
   fault:['兵器没捅出去','溜在他前面一百多码，坦克一喝断就掉头捅背后'],
   init(g,b,s){
     const base=g.rnd()*TAU,ids=Object.keys(names);
     for(let i=ids.length-1;i>0;i--){const j=Math.floor(g.rnd()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
     Object.assign(s,{mine:0,turns:0,cd:K.first,open:0,taken:new Set(),log:[],q:null,fog:null,cart:null,bare:false,forged:false,
       car:{x:b.arena.x,y:b.arena.y},posts:ids.map((k,i)=>({...pt(b.arena,base+i*TAU/ids.length,.74*b.arena.r),id:k}))});
     s.posture=s.posts[3];advance(s);
     b.khArmor='铜头铁额';b.guardK=armor(s)
   },
   reset(g,b,s){
     s.hard=s.hard&&s.mine>=3;
     if(s.q)rmBuff(b,'taunt');
     if(b.bc?.id?.startsWith('chi'))b.bc=null;
     b.guardK=0;b.atkK=1;delete b.khArmor
   },
   speed(g,b,s,u){
     const q=s.q;if(q?.stage!=='run')return 1;
     // 他越追越急，到最后也只比拿兵器的人慢一点点。
     if(u===b)return 1.1+.16*clamp(1-q.left/hard(g,'limit'),0,1);
     if(u===q.by)return q.turn?1.15:.86;
     return 1
   },
   task(g,b,s,u){const q=s.q;return q?q.turn&&u===q.by?q.turn:q:s.cart},
   tick(g,b,s,dt){
     const a=s.landPlan,d=g.khDuty,sky=a?.sky,q=s.q;
     if(s.open>0)s.open-=dt;
     b.guardK=s.open>0?0:armor(s);
     // 夺兵和破防时别的招都让开，同一刻只叫人做一件事。
     if(a&&(q||s.open>0||s.cart)){
       a.swing=Math.max(a.swing,g.t+2.5);a.rest=Math.max(a.rest,g.t+1.5);
       if(a.loose&&q)a.loose.next=Math.max(a.loose.next,g.t+1)
     }
     if(d&&(q||s.cart||s.cd<3))d.nextBolt=Math.max(d.nextBolt||0,g.t+4);
     if(q){
       q.t+=dt;
       if(q.stage==='run')chase(g,b,s,q,dt);else reach(g,b,s,q,dt);
       if(s.q===q&&g.state==='play')mist(g,b,s,q,dt);
       return
     }
     if(s.open>0){s.cd-=dt;return}
     if(!s.bare&&!sky?.job){
       if((s.change-=dt)<=0)advance(s);
       if((s.strike-=dt)<=0&&s.cd>1.5)weapon(g,b,s)
     }
     // 双坦交接和重击没走完，不亮兵器。
     if(sky?.job||a?.heavy||d?.wave)s.cd=Math.max(s.cd,s.cart?.6:4.2);
     if(!s.forged&&b.hp<=b.hpMax*.5&&!sky?.job)forge(g,b,s);
     if(s.bare)return;
     // 起雾前先亮出车位，给人赶回来的时间。
     if(s.forged&&!s.cart&&s.cd<=4){s.cart=s.car;khCall(g,'cart','要起雾了，都进光圈')}
     if((s.cd-=dt)<=0)light(g,b,s)
   },
   duty,
   guide(g,b,s){
     const q=s.q,p=g.player;
     if(!q)return s.cart?[[[s.car],'光','#ffe4a3']]:[];
     if(q.stage!=='run'){
       if(q.by===p)return q.fog&&q.t<7&&dist(p,s.car)<K.light+60?[]:[[[q.spot],'夺','#ffe08a']];
     }else if(q.by===p)return [[[b],'尤','#ff846d']];
     else if(isTank(g,p))return [[[pt(b,angle(q.by,b),110)],'喝','#ffd766']];
     return q.fog&&dist(p,s.car)>K.light?[[[s.car],'光','#ffe4a3']]:[]
   },

   /* ---------- 画面 ---------- */
   ground(c,g,b,s,t){
     const q=s.q,p=g.player,lit=q&&q.stage!=='run'?q:null;
     if(s.cart&&!q)circle(c,s.car,K.light,'#ffe4a3','#ffd46422',3);
     if(q?.fog){
       // 雾只压暗地面。人和蚩尤画在雾上面，看得见谁在哪、他朝哪边。
       const [x,y]=W2S(s.car.x,s.car.y),r=K.light*VIEW.z;
       c.beginPath();c.rect(0,0,LW,LH);c.ellipse(x,y,r,r*KY,0,0,TAU,true);
       if(q.by&&dist(q.by,s.car)>K.light+96){const [u,v]=W2S(q.by.x,q.by.y),k=92*VIEW.z;c.moveTo(u+k,v);c.ellipse(u,v,k,k*KY,0,0,TAU,true)}
       c.fillStyle='#050616c9';c.fill();
       circle(c,s.car,K.light,'#ffe4a3','#ffd46414',2.5)
     }
     for(const v of s.posts)if(!s.taken.has(v.id)){
       const now=lit?.spot===v,gone=q?.id===v.id&&!now;
       if(gone||q?.fog&&!(now&&dist(p,v)<150))continue;
       if(now)beacon(c,v,t,q.hold/K.hold,q.by===p);
       arm(c,v,v.id,now?1:.72,now)
     }
     if(lit?.stage==='drop'){beacon(c,q.spot,t,q.hold/K.hold,q.by===p);arm(c,q.spot,q.id,1,true)}
     if(s.cart||q?.fog)cart(c,g,s,q,t);
     if(q?.stage==='run')hunted(c,g,b,s,q,t)
   },
   draw(c,g,b,s,t){
     const q=s.q,p=g.player;
     if(s.fx&&g.t-s.fx.t<1)shards(c,s.fx,g.t-s.fx.t);
     if(!q)return s.cart?label(c,s.car,'进光圈 '+Math.max(0,s.cd).toFixed(0),'#ffe9a0',-44):undefined;
     if(q.stage!=='run'){
       const mine=q.by===p;
       if(!q.fog||dist(p,q.spot)<150)
         label(c,q.spot,mine?'来夺'+names[q.id]:(q.by?.name||'队友')+' · 夺'+names[q.id],mine?'#fff0a8':'#e8d6a8',-104*VIEW.z);
       return
     }
     const u=q.by,T=q.turn;
     held(c,u,q.id,t);
     const [x,y]=W2S(u.x,u.y);
     if(!T)txt(c,Math.max(0,q.left).toFixed(q.left<5?1:0),x,y+30*VIEW.z+8,'700 '+(u===p?17:13)+'px '+FONT,q.left<4?'#ff7a5c':'#ffe7a6','center',3.5);
     if(u===p&&!T&&dist(u,b)>285)label(c,u,'离他近一点','#9fe6ff',46);
     const v=q.shout&&g.byId[q.shout.by];
     if(v)label(c,v,'喝断 '+Math.max(0,q.shout.t).toFixed(1),'#ffe27a',-84*VIEW.z);
     const top=Math.max(136,W2S(b.x,b.y)[1]-(b.r*2+96)*VIEW.z),bx=W2S(b.x,b.y)[0];
     txt(c,T?'背后空了 '+Math.max(0,T.dur-T.t).toFixed(1):b.bc?.id==='chiBlock'?'被挡住':'追 '+(u===p?'你':u.name),bx,top,'700 14px '+FONT,T?'#9dffc2':'#ff8f78','center',3.5);
     if(T){
       // 他块头大，背后朝上时地上的扇面会被身子盖住，上层再描一圈边，加一根指过去的箭头。
       const z=pt(b,T.to+PI,b.r+62);
       c.setLineDash([9,5]);sector(c,b,T.to+PI,K.half,K.zone,null,'#eafff0',b.r+4);c.setLineDash([]);
       if(u===p&&dist(u,z)>34){
         const a=angle(u,z),e=pt(u,a,Math.min(dist(u,z)-14,74)),[X,Y]=W2S(e.x,e.y),w=Math.atan2(dsin(a)*KY,dcos(a));
         line(c,pt(u,a,24),e,'#12301fcc',9);line(c,pt(u,a,24),e,'#9dffc2',5);
         c.save();c.translate(X,Y);c.rotate(w);c.beginPath();c.moveTo(15,0);c.lineTo(-3,-10);c.lineTo(-3,10);c.closePath();c.fillStyle='#9dffc2';c.fill();c.lineWidth=2;c.strokeStyle='#12301f';c.stroke();c.restore()
       }
       label(c,z,u===p?'捅！':'背后',u===p?'#f4fff2':'#c9ffdc',4)
     }
   }
 });

 /* ---------- 画法。全是几笔，不存大图 ---------- */
 // 插在地上的兵器。
 function arm(c,p,k,al,lit){
   const [x,y]=W2S(p.x,p.y);c.save();c.globalAlpha*=al;c.translate(x,y);c.scale(VIEW.z,VIEW.z);
   c.fillStyle='#1a120c99';c.beginPath();c.ellipse(0,0,17,7,0,0,TAU);c.fill();
   c.rotate(.13);blade(c,k,lit);c.restore()
 }
 function blade(c,k,lit){
   c.lineCap='round';c.lineJoin='round';
   const stroke=(w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke()};
   c.beginPath();c.moveTo(0,2);c.lineTo(0,-82);stroke(7,'#20130c');stroke(4,'#8a5a32');
   const metal=lit?'#ffe9a6':'#c9b892',edge=lit?'#fffdf0':'#eee3c8';
   c.beginPath();
   if(k==='spear'){c.moveTo(0,-118);c.lineTo(9,-92);c.lineTo(0,-78);c.lineTo(-9,-92)}
   else if(k==='axe'){c.moveTo(-3,-84);c.quadraticCurveTo(16,-92,26,-104);c.quadraticCurveTo(38,-78,24,-54);c.quadraticCurveTo(14,-64,-3,-66)}
   else if(k==='yue'){c.moveTo(-4,-88);c.quadraticCurveTo(-22,-92,-31,-106);c.quadraticCurveTo(-40,-76,-29,-50);c.quadraticCurveTo(-18,-62,-4,-62);c.lineTo(4,-62);c.lineTo(10,-75);c.lineTo(4,-88)}
   else{c.moveTo(-4,-90);c.lineTo(38,-84);c.lineTo(-2,-76);c.lineTo(-3,-58);c.lineTo(-11,-60);c.lineTo(-10,-90)}
   c.closePath();c.fillStyle=metal;c.fill();stroke(2.4,'#20130c');
   c.beginPath();
   if(k==='spear'){c.moveTo(0,-113);c.lineTo(0,-84)}else if(k==='axe'){c.moveTo(27,-98);c.quadraticCurveTo(34,-78,24,-60)}
   else if(k==='yue'){c.moveTo(-31,-99);c.quadraticCurveTo(-37,-76,-29,-57)}else{c.moveTo(2,-85);c.lineTo(31,-84)}
   stroke(1.8,edge);
   c.beginPath();c.moveTo(0,-76);c.lineTo(8,-62);c.lineTo(3,-60);c.lineTo(5,-48);c.lineTo(-3,-62);c.closePath();c.fillStyle='#c8322a';c.fill()
 }
 // 亮起的兵器：一道光柱加一圈脚点，站够了圈就满。
 function beacon(c,p,t,k,mine){
   const [x,y]=W2S(p.x,p.y),z=VIEW.z,r=K.ring*z,col=mine?'#ffe27a':'#e9c184';
   c.fillStyle=mine?'#ffe27a38':'#ffe27a20';
   for(const [w,h] of [[30,90],[22,170],[12,250]])c.fillRect(x-w*z,y-h*z,w*2*z,h*z);
   circle(c,p,K.ring+(mine?4+4*dsin(t*6):0),col,mine?'#ffd24a3d':'#ffd24a1f',mine?3.5:2);
   if(k>0){c.beginPath();c.ellipse(x,y,r*.8,r*.8*KY,0,-PI/2,-PI/2+TAU*Math.min(1,k));c.strokeStyle='#fff6cf';c.lineWidth=6;c.stroke()}
 }
 function cart(c,g,s,q,t){
   const [x,y]=W2S(s.car.x,s.car.y),z=VIEW.z;
   if(q&&q.stage!=='run'){
     // 箭头只指方向，不说多远。
     const a=angle(s.car,q.spot),col=q.by===g.player?'#ffe27a':'#d8b676';
     c.save();c.translate(x,y);c.scale(z,z*KY);c.rotate(a);
     const go=8*dsin(t*5);
     c.beginPath();c.moveTo(52,-13);c.lineTo(112+go,-13);c.lineTo(112+go,-34);c.lineTo(168+go,0);c.lineTo(112+go,34);c.lineTo(112+go,13);c.lineTo(52,13);c.closePath();
     c.fillStyle=col;c.fill();c.lineWidth=4;c.strokeStyle='#2a1a0c';c.stroke();c.restore()
   }
   c.fillStyle='#41261c';c.fillRect(x-17*z,y-12*z,34*z,22*z);c.fillStyle='#efbb6a';c.fillRect(x-14*z,y-9*z,28*z,8*z);
   for(const k of [-1,1]){c.beginPath();c.arc(x+12*k*z,y+11*z,7*z,0,TAU);c.fillStyle='#724627';c.fill();c.lineWidth=1.6;c.strokeStyle='#f1c58d';c.stroke()}
   const a=q?angle(s.car,q.spot):-PI/2;
   c.beginPath();c.moveTo(x,y-12*z);c.lineTo(x,y-34*z);c.moveTo(x,y-28*z);c.lineTo(x+dcos(a)*17*z,y-28*z+dsin(a)*8*z);c.lineWidth=4;c.strokeStyle='#f6d38e';c.stroke();
   c.beginPath();c.arc(x,y-38*z,5.5*z,0,TAU);c.fillStyle='#f6d38e';c.fill()
 }
 // 追杀的地面：红圈是他够得着的地方，金色扇面是他一转身就露出来的背后。
 function hunted(c,g,b,s,q,t){
   const u=q.by,p=g.player,T=q.turn;
   if(T){
     const k=1-T.t/T.dur,on=dist(b,u)<=K.zone+30&&off(angle(b,u),T.to+PI)<=K.half;
     sector(c,b,T.to+PI,K.half,K.zone,on?'#a8ffc8b8':'#4cf09a6b','#f1fff5',b.r+4);
     sector(c,b,T.to+PI,K.half,b.r+4+(K.zone-b.r-4)*Math.max(0,k),'#eafff03d',null,b.r+4);
     return
   }
   const reach=b.r+u.r+24;
   if(q.leap){
     const k=clamp(1-q.leap.t/q.leap.dur,0,1);
     circle(c,q.leap,K.mark,'#ffb19c','#ff3b2a4d',3);circle(c,q.leap,K.mark*k,null,'#ff3b2a66');
     line(c,b,q.leap,'#ff6a52',4)
   }else if(q.chop)sector(c,b,q.chop.a,.8,b.r+88,'#ff3b2a7a','#ffb19c');
   else circle(c,b,reach,'#ff6a52','#ff3b2a1c',2.5);
   c.setLineDash([7,7]);line(c,b,u,'#ff6a52aa',2);c.setLineDash([]);
   if(u.alive)bpFootRing(c,u,15,q.left<4?'#ff6a52':'#ffe27a',4,clamp(q.left/hard(g,'limit'),.02,1));
   const v=q.shout&&g.byId[q.shout.by];
   if(v){
     const z=angle(v,b),k=1-Math.max(0,q.shout.t)/q.shout.dur;
     sector(c,b,z,K.half,K.zone,'#ffd94a30','#ffe27a',b.r+4);
     bpFootRing(c,v,16,'#1a120ccc',8);bpFootRing(c,v,16,'#ffe27a',5,Math.max(.03,k))
   }else if(caller(g,b,q)===p){
     const z=angle(u,b),ok=s.tauntCue;
     sector(c,b,z,.85,200,ok?'#ffe27a66':'#ffe27a24',ok?'#fff3b8':'#d9b45a',b.r+10);
     label(c,pt(b,z,132),ok?'现在嘲讽！':'站到这儿',ok?'#fff6cf':'#f0d28a',4)
   }
 }
 // 扛在肩上的那件兵器，一眼认出谁在拿。
 function held(c,u,k,t){
   const [x,y]=W2S(u.x,u.y);
   c.save();c.translate(x,y-34*VIEW.z);c.scale(.82*VIEW.z,.82*VIEW.z);c.rotate(-.55+.06*dsin(t*9));c.translate(0,34);blade(c,k,true);c.restore()
 }
 function shards(c,f,t){
   const [x,y]=W2S(f.x,f.y),z=VIEW.z;c.save();c.globalAlpha=Math.max(0,1-t);
   if(f.k==='forge')for(const v of f.at||[]){const [X,Y]=W2S(v.x,v.y);c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y-260*z);c.strokeStyle='#ffb45e';c.lineWidth=(1-t)*22*z;c.stroke()}
   else if(f.k==='break')for(let i=0;i<12;i++){
     const a=i*.53+.3,r=(30+170*t)*(.6+.4*((i*7%5)/4))*z,X=x+dcos(a)*r,Y=y-44*z+dsin(a)*r*.62+90*t*t*z;
     c.beginPath();c.moveTo(X,Y-7*z);c.lineTo(X+6*z,Y+2*z);c.lineTo(X-4*z,Y+6*z);c.closePath();c.fillStyle=i%3?'#ffe3a0':'#d8583c';c.fill()
   }else{const w=f.k==='land'?130:420;c.beginPath();c.ellipse(x,y,(60+w*t)*z,(60+w*t)*z*KY,0,0,TAU);c.strokeStyle='#ff6a52';c.lineWidth=7;c.stroke()}
   c.restore()
 }
})();
