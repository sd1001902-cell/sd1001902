// 水下遭遇。普通鱼群走野外 AI；首领由玩家点「挑战」开始，技能、抗性、打断、掉落走游戏本体。
const QTide=(()=>{
 const defs={
 // room, level, name, sprite, size, hp, radius, physical hit
 rescue:[0,11,'赤鱬','chiru',1.34,3500,16,80],
 wreck:[1,13,'凿舱何罗鱼','heluo',1.65,6700,23,88],
 pearl:[2,15,'珠蟞鱼','zhubie',1.53,7350,19,65],
 bell:[3,17,'守钟人','lingyu',1.66,8250,22,86],
 escort:[4,18,'伏泉鳞兽','ranyi',1.8,8600,25,85],
 eel:[5,19,'守闸鳗 · 缠灯','xuanshe',2.45,17700,34,82],
 anchor:[2,16,'断桅客','heluo',2.1,12200,30,90]
 };
 for(const [key,[,,n,art,size,hp,r,dmg]] of Object.entries(defs))
   MOB['ql_'+key]={n,art:['dy',art,size],hp,r,dmg,iv:2.4,spd:112,aggro:1,elite:+(key==='anchor'||key==='eel'),ranged:410};
 MOB.ql_nibbler={n:'吞灯鱼',art:['dy','heluo_s',1.05],hp:760,r:11,dmg:0,iv:2,spd:51,aggro:1,prio:4};
 MOB.ql_arm={n:'锚腕',art:['dy','heluo_s',1.4],hp:1480,r:15,dmg:0,iv:2,spd:0,aggro:1,prio:3};
 const hint={rescue:'避开赤鱬的突进',wreck:'游进青圈推开泄水窗',pearl:'打断吐珠，或引向门锁',bell:'钟影能挡住声浪',escort:'顺流推浮标，截住追兵',eel:'水草低伏，躲进背流区',anchor:'击破锚腕，躲在断腕后'};
 const of=g=>g?.ql?.sub?g.ql.tide:null;
 const active=g=>of(g)?.key||null;
 const target=(g,key)=>{const s=of(g);return s?.key===key&&s.e.alive?s.e:null};
 const point=(s,x,y)=>QDeep.point(s.i,x,y);
 const pi=Math.PI;
 function spawn(g){
   if(!g.ql.sub)return;
   g.ql.tide=null;
   // Small detached packs live in the wings, away from the main route.
   const fauna=[['chiru','luoyu'],['heluo','chiru'],['lingyu','zhubie'],['yu','geyu'],['ranyi','lingyu']];
   fauna.forEach((pair,i)=>pair.forEach((mob,j)=>{
     const p=QDeep.point(i,(j?1:-1)*480,(j?1:-1)*(i%2?-1:1)*320);
     if(dist(p,QDeep.point(i))<385)return;
     const lv=10+2*i,pack=g.spawns.length+1001;
     const si=g.spawns.push({mob,lv,pack,id:'sub',x:p.x,y:p.y})-1;
     const e=mkMob(g,mob,lv,p.x,p.y,{spawnI:si,pack,dmgK:FIELD_DMG});
     e.aggro=62;
   }));
 }
 // job 是据点任务里的那一项，写了等级、血量和出手倍数就按它来，不写就是平时那只。
 function start(g,key,job){
   if(!g?.ql?.sub||!g.player.alive||!Object.hasOwn(defs,key))return null;
   if(of(g))return target(g,key);
   const [i,base]=defs[key],lv=job?.lv||base,soft=job?.pow||1,p=g.player,o=QDeep.point(i);
   if(QDeep.at(p.x,p.y)!==i||dist(o,p)>615){toast('游至目标附近再迎战');return null}
   QL.cancel();
   const home=key==='pearl'?QDeep.point(i,-80,98):QDeep.point(i,key==='eel'?36:120,key==='eel'?-58:0);
   const e=mkMob(g,'ql_'+key,lv,home.x,home.y,{dmgK:FIELD_DMG*soft,hpK:job?.hp||1});
   const s=g.ql.tide={key,e,o,i,soft,next:g.t+.8,cast:null,round:0,phase:1,arms:[],fish:[],pulse:[],marks:[],progress:0,notice:'',until:0};
   e.qt='main';e.face=Math.atan2(p.y-e.y,p.x-e.x);e.autoT=1.3;
   if(key==='eel'||key==='bell'){
     s.marks=[point(s,-212,60),point(s,205,60),point(s,-30,114)];
     if(key==='eel')s.lock=point(s,-218,-58);
   }
   if(key==='pearl')s.lock=point(s,263,-126);
   if(key==='wreck'||key==='escort')s.lever=point(s,-128,122);
   if(key==='anchor'){
     for(const sign of [-1,1]){
       const pt=point(s,sign*200,sign*145);
       const arm=mkMob(g,'ql_arm',lv,pt.x,pt.y,{sumBy:e.id});
       arm.qt='arm';arm.face=Math.atan2(e.y-arm.y,e.x-arm.x);
       s.arms.push(arm);
     }
   }
   // Respawn on the safe approach of this room.
   const gate=point(s,-172,0);g.ql.safe=gate;g.camp=[gate.x,gate.y-70];
   engage(g,e,p);p.target=p.pick=g.input.target=e.id;g.calm=0;
   return e
 }
 function dismiss(u){
   if(u?.alive){u.alive=u.combat=false;u.hp=0;u.bc=null;u.deadT=5.1;u.buffs.length=0;u.act='die';u.actT=1.5}
 }
 function stop(g){
   const s=of(g);if(!s)return;
   for(const u of [s.e,...s.fish,...s.arms])dismiss(u);
   g.zones=g.zones.filter(z=>z.s!==s.e.id);
   g.proj=g.proj.filter(p=>p.s!==s.e.id&&p.tid!==s.e.id);
   g.ql.tide=null;
 }
 function say(s,g,msg,time=1.6){s.notice=msg;s.until=g.t+time}
 function ripple(s,g,p,color){s.pulse.push({x:p.x,y:p.y,t:g.t,color})}
 function hit(g,s,u,ratio,label){
   if(u.alive&&s.e.alive)dealDmg(g,s.e,u,ratio*s.soft*u.hpMax,{raw:1,av:1,khN:label});
 }
 function vulnerable(g,s,amt,msg){
   const e=s.e;if(!e.alive)return;
   e.stun=Math.max(e.stun,1.6);e.act='stag';e.actT=0;
   dealDmg(g,g.player,e,e.hpMax*amt,{raw:1,nocrit:1,khEcho:1});
   ripple(s,g,e,'#ffda76');say(s,g,msg);feed(msg,'#ffdc96')
 }
 function unlock(g,s,manual){
   if(s.open)return;
   s.open=true;
   ripple(s,g,s.lock,'#ffe395');
   vulnerable(g,s,s.key==='pearl'?.3:.18,s.key==='pearl'?'珠穿锈锁，铺门已开':manual?'闸轮松开，缠灯失衡':'闸链崩断，缠灯失衡')
 }
 function fish(g,s){
   const m=s.marks.find(a=>!a.dim);
   if(!m||s.marks.filter(a=>!a.dim).length===1||s.fish.some(u=>u.alive))return;
   const x=m.x<s.o.x?228:-228,pt=point(s,x,-130);
   const u=mkMob(g,'ql_nibbler',s.e.lv,pt.x,pt.y,{sumBy:s.e.id});
   u.qt='fish';u.lamp=m;u.ttl=g.t+9;s.fish.push(u);engage(g,u,g.player);g.addsT=g.t;
   say(s,g,'吞灯鱼出现，转火护灯',2);
 }
 function aim(e,c,p){c.a=e.face=Math.atan2(p.y-e.y,p.x-e.x)}
 function cast(g,s,type,n,dur,intr=0,line=0){
   const e=s.e,p=g.player;
   const c=s.cast=e.bc={id:'cast',n,t:0,dur,intr,type,w:line,len:610};
   aim(e,c,p);e.act='cast';e.actT=0;
   if(intr)setIntrDuty(g,e);else c.hard=1;
   if(line) c.lockAt=dur-1.05;
   ev(g,{k:'mcast',id:'cast',n,intr,u:e.id});s.round++;
 }
 function schedule(g,s){
   const n=s.round;
   switch(s.key){
     case'rescue':cast(g,s,'dash','穿芦突进',2.15,0,75);break;
     case'wreck':cast(g,s,'hull','卷舱',2.45,1,105);break;
     case'pearl':cast(g,s,'pearl','吐珠',2.2,1,77);break;
     case'bell':
       if(n&&n%2===1)fish(g,s);
       cast(g,s,'bell','回音震荡',2.6,+!!n);break;
     case'escort':cast(g,s,'jet','地泉迸发',2.25);break;
     case'anchor':cast(g,s,'ink','泼墨浊潮',2.5,0,145);break;
     case'eel':
       if(s.phase===1){cast(g,s,'wave','推潮',2.3);break}
       if(s.phase===2){fish(g,s);cast(g,s,'wash','噬灯潮',3.8);break}
       cast(g,s,'charge',s.open?'怒潮':'撞闸',2.3,0,95);break;
   }
   if(s.cast.type==='jet')s.cast.pt=QDeep.point(s.i,g.player.x-s.o.x,g.player.y-s.o.y)
 }
 function safeZones(s){
   if(s.key==='anchor')return s.arms.filter(a=>!a.alive);
   return s.marks.filter(m=>!m.dim)
 }
 function protectedAt(s,p){return safeZones(s).some(m=>dist(m,p)<79)}
 function clearCast(g,s){
   if(!s.cast)return;
   const z=s.cast.zone;if(z){const i=g.zones.indexOf(z);if(i>=0)g.zones.splice(i,1)}
   s.cast=s.e.bc=null;
 }
 function nudge(u,dx,dy){const p=QDeep.move(u.x,u.y,dx,dy);u.x=p.x;u.y=p.y}
 function resolve(g,s,c){
   const e=s.e,locked=s.lock&&c.zone&&inZone(c.zone,s.lock.x,s.lock.y,9);
   clearCast(g,s);
   if(c.w){
     const line=c.zone;if(!line)return;
     const aimed=locked&&!s.open;
     for(const u of g.party)if(u.alive&&inZone(line,u.x,u.y,0)&&!(c.type==='ink'&&protectedAt(s,u))){
       hit(g,s,u,c.type==='charge'?.16:c.type==='ink'?.14:c.type==='pearl'?.13:s.used?.04:.095,c.n)
     }
     if(aimed&&(c.type!=='pearl'||!inZone(line,g.player.x,g.player.y,0)||dist(e,g.player)>dist(e,s.lock)))unlock(g,s,false);
     if(c.type==='hull'&&!s.used){
       s.leaks=(s.leaks||0)+1;
       if(s.leaks===2)say(s,g,'船板破开，转到外舱接着打')
     }
     if(c.type==='dash'||c.type==='charge'){
       e.qtRush={x:e.x,y:e.y,a:c.a,d:aimed?dist(e,s.lock):Math.min(245,dist(e,g.player)+36),t:0};
     }
     s.shot={x:e.x,y:e.y,a:c.a,t:g.t,d:aimed?dist(e,s.lock):line.len,type:c.type};
   }else if(c.type==='jet'){
     for(const u of g.party)if(dist(u,c.pt)<96)hit(g,s,u,s.used?.05:.13,c.n);
     ripple(s,g,c.pt,'#9cf2ff');
     if(!s.used&&!s.summoned){s.summoned=1;const pt=point(s,-183,-78),u=mkMob(g,'heluo_s',s.e.lv,pt.x,pt.y,{sumBy:e.id,hpK:.55,dmgK:.55});s.fish.push(u);engage(g,u,g.player)}
   }else{
     for(const u of g.party)if(u.alive){
       if(protectedAt(s,u)){healU(g,null,u,u.hpMax*.08,true);ripple(s,g,u,'#82ffe0')}
       else{
         if(c.type!=='wave'||s.waves)hit(g,s,u,c.type==='bell'?.15:.105,c.n);
         nudge(u,-61,8);
       }
     }
     s.waves=(s.waves||0)+1;ripple(s,g,e,'#ffce93')
   }
   s.next=g.t+(s.key==='eel'?2.8:2.55)
 }
 function steering(g,s,c){
   // Publish a short avoidance shape to the engine when aim actually locks.
   // Collision/damage stays here so interrupted casts and cover are respected.
   if(c.w&&!c.zone){
     if(c.t<c.lockAt){aim(s.e,c,g.player);return}
     c.zone=addZone(g,{kind:'line',x:s.e.x,y:s.e.y,w:c.w,len:c.len,a:c.a,t:c.dur-c.t+.25,dmg:0,s:s.e.id,n:c.n});
   }
 }
 function idle(g,e){
   const s=of(g);if(!s||!e.qt)return false;
   e.mx=e.my=0;
   if(e.qt==='arm')return true;
   if(e.qt==='fish'){
     const m=e.lamp;
     if(e.stun>0||hasBuff(e,'root'))return true;
     if(dist(e,m)<24||g.t>=e.ttl){
       if(s.marks.filter(t=>!t.dim).length>1){m.dim=true;ripple(s,g,m,'#ff8d6d');say(s,g,'一盏灯熄灭，换个背流区')}
       dismiss(e)
     }else{moveTo(e,m.x,m.y,10);e.face=Math.atan2(m.y-e.y,m.x-e.x)}
     return true
   }
   if(e.qtRush){
     const a=e.qtRush;a.t+=TICK;const f=Math.sin(Math.min(a.t/.64,1)*pi)*a.d;
     const q=QDeep.move(a.x,a.y,Math.cos(a.a)*f,Math.sin(a.a)*f);e.x=q.x;e.y=q.y;
     if(a.t>=.64){e.x=a.x;e.y=a.y;e.qtRush=null}
     return true
   }
   if(e.bc||s.cast||e.stun>0)return true;
   const t=pickTarget(g,e)||g.player;
   if(t.alive){
     e.target=t.id;e.face=Math.atan2(t.y-e.y,t.x-e.x);e.autoT-=TICK;
     if(e.autoT<=0){
       e.autoT=e.def.iv;e.act='shoot';e.actT=0;
       addProj(g,e,t,'ice',520,{dmg:e.def.dmg*e.pow,phys:1})
     }
   }
   return true
 }
 function tick(g){
   const s=of(g);if(!s)return;
   const p=g.player,e=s.e;
   if(!p.alive){stop(g);return}
   if(!e.alive)return;
   if(dist(p,s.o)>670||QDeep.at(p.x,p.y)!==s.i){stop(g);toast('已离开交战区，可返回重试');return}
   while(s.pulse.length&&g.t-s.pulse[0].t>1)s.pulse.shift();
   const hp=e.hp/e.hpMax;
   if(s.key==='eel'){
     const ph=hp>.70?1:hp>.35?2:3;
     if(ph>s.phase){
       s.phase=ph;s.round=0;clearCast(g,s);s.next=g.t+.18;
       if(ph===3){for(const u of s.fish)dismiss(u);say(s,g,'引它撞链，或游进金圈扳闸')}
     }
   }
   if(s.key==='anchor'){
     for(const u of s.arms)if(!u.alive&&!u.paid){
       u.paid=true;vulnerable(g,s,.15,'锚腕断裂，可借它避墨')
     }
   }
   if(s.lever&&!s.used){
     s.progress=dist(p,s.lever)<56?s.progress+TICK:0;
     if(s.progress>=.65){
       s.used=true;ripple(s,g,s.lever,'#a7ffeb');
       vulnerable(g,s,.3,s.key==='wreck'?'泄水窗开启，腕足松脱':'浮标回位，追兵被拦住')
     }
   }
   if(s.phase===3&&!s.open){
     s.progress=dist(p,s.lock)<59?s.progress+TICK:0;
     if(s.progress>=1.1)unlock(g,s,true)
   }
   if(!e.alive)return;
   if(s.cast){
     if(e.bc!==s.cast){clearCast(g,s);s.next=g.t+3.05;say(s,g,'打断成功，趁机追击');return}
     const c=s.cast;c.t+=TICK;steering(g,s,c);
     if(c.t>=c.dur)resolve(g,s,c)
   }else if(g.t>=s.next&&!e.qtRush&&e.stun<=0)schedule(g,s)
 }
 function events(g){
   const s=of(g);
   if(s&&!s.e.alive&&g.player.alive){
     stop(g);
     QDive.won(s.key);QPosts.slain(s.key)
   }
 }
 // Dangers are drawn on the ground; the frame-top hint never covers the character.
 const aqua='#85ffe9',gold='#ffd476',red='#ff8268';
 function ring(c,p,r,color,k=1){
   const [x,y]=W2S(p.x,p.y),z=VIEW.z*r;
   c.save();c.globalAlpha*=k;c.beginPath();c.ellipse(x,y,z,z*KY,0,0,pi*2);
   c.fillStyle=color+'26';c.fill();c.lineWidth=1.65;c.strokeStyle=color;c.stroke();c.restore()
 }
 function label(c,p,n,col,dy=15){const [x,y]=W2S(p.x,p.y);txt(c,n,x,y+dy,'600 12px '+FONT,col,'center',3)}
 function beacon(c,p,col,t){
   const [x,cy]=W2S(p.x,p.y),y=cy-16+Math.sin(t*2.5)*2.5;
   c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z);
   const a=c.createRadialGradient(0,0,0,0,0,27);
   a.addColorStop(0,col+'c0');a.addColorStop(1,col+'00');
   c.fillStyle=a;c.fillRect(-27,-27,54,54);
   c.beginPath();c.ellipse(0,0,8,10,0,0,2*pi);c.fillStyle='#b74a22';c.fill();
   c.beginPath();c.ellipse(0,0,5,9,0,0,2*pi);c.fillStyle=col;c.fill();
   c.fillStyle='#6b4330';c.fillRect(-7,-11,14,3);c.fillRect(-7,8,14,3);c.fillRect(-1,11,2,7);c.restore()
 }
 function line(c,a,b,col,w=2,dots=[]){
   c.save();c.beginPath();c.moveTo(...W2S(a.x,a.y));c.lineTo(...W2S(b.x,b.y));
   c.lineWidth=w;c.strokeStyle=col;c.setLineDash(dots);c.stroke();c.restore()
 }
 function ray(pt,a,d){return{x:pt.x+Math.cos(a)*d,y:pt.y+Math.sin(a)*d}}
 function floor(c,g){
   const s=of(g);if(!s)return;
   const e=s.e,w=s.cast,t=g.t,p=g.player;
   c.save();c.lineCap='round';c.lineJoin='round';
   if(s.marks.length&&s.phase!==3)for(const m of s.marks){
     if(m.dim){ring(c,m,34,'#799397');continue}
     ring(c,m,79,aqua,dist(m,p)<79?1:.67);ring(c,m,64+5*Math.sin(t*3),aqua,.5);
     beacon(c,m,s.key==='bell'?aqua:gold,t);
     if(w&&dist(p,m)>52)label(c,m,s.key==='bell'?'钟影':'缓流',aqua,22)
   }
   for(const u of s.fish)if(u.alive&&u.lamp)line(c,u,u.lamp,red,1.7,[4,6]);
   for(const u of s.arms){
     if(u.alive){line(c,e,u,'#031f2acc',8);line(c,e,u,'#b4ead7',3,[3,8]);ring(c,u,34,gold)}
     else{ring(c,u,79,aqua);label(c,u,'断腕掩体',aqua)}
   }
   const lock=s.lock&&!s.open&&(s.phase===3||s.key==='pearl'),lever=s.lever&&!s.used;
   if(lock||lever){
     const q=lock?s.lock:s.lever,col=lock?gold:aqua;
     if(lock&&s.key==='eel'){
       line(c,e,q,'#061c2dcc',8);
       line(c,e,q,gold,4,[7,5])
     }
     ring(c,q,lever?56:s.key==='pearl'?32:59,col);
     ring(c,q,19+4*Math.cos(t*4),col,.86);
     const [x,y]=W2S(q.x,q.y);c.fillStyle=col;
     c.save();c.translate(x,y);c.rotate(pi/4);c.fillRect(-5,-5,10,10);c.restore();
     label(c,q,lever?(s.key==='wreck'?'泄水窗':'浮标'):s.key==='pearl'?'锈锁':'扳闸',col,23);
     if(s.progress>0){
       c.fillStyle='#052126';c.fillRect(x-23,y-16,46,6);c.fillStyle=col;c.fillRect(x-22,y-15,44*clamp(s.progress/(lock?1.1:.65),0,1),4)
     }
   }
   if(w){
     const k=w.t/w.dur;
     if(w.w){
       if(!w.zone){
         const to=ray(e,w.a,w.len);
         line(c,e,to,'#fff2ac',2,[9,5]);
         for(const dir of [-1,1]){
           const from=ray(e,w.a+dir*pi/2,w.w*.5);
           line(c,from,ray(from,w.a,w.len),'#ff9774cc',1.2,[5,6])
         }
       }else line(c,e,ray(e,w.a,w.len),red,2,[7,6]);
     }else if(w.type==='jet'){
       ring(c,w.pt,96,red);ring(c,w.pt,k*96,red);label(c,w.pt,'泉涌',red,8)
     }else{
       for(let i=0;i<3;i++){
         const x=e.x+335-((k*610+184*i)%570);
         line(c,{x,y:e.y-390},{x,y:e.y+390},'#e3c5a163',2);
       }
       ring(c,e,18+110*k,red,.8)
     }
   }
   if(s.shot&&t-s.shot.t<.46){
     const v=s.shot,k=(t-v.t)/.46;
     const tip=ray(v,v.a,k*v.d),[x,y]=W2S(tip.x,tip.y);
     c.save();c.globalAlpha*=1-k*.62;
     line(c,ray(v,v.a,Math.max(0,k-.22)*v.d),tip,v.type==='ink'?'#071125':'#85eaea',8);
     c.fillStyle=v.type==='ink'?'#1d0c31':'#fcffc9';c.beginPath();c.arc(x,y,8,0,2*pi);c.fill();c.restore()
   }
   for(const q of s.pulse)ring(c,q,21+115*(t-q.t),q.color,Math.max(0,1-t+q.t));
   c.restore()
 }
 function show(c,g){
   const s=of(g);if(!s)return;
   const e=s.e,w=s.cast,locked=w?.zone;
   let task=hint[s.key];
   if(s.key==='eel')task=['','躲进青圈，避开推潮','截住吞灯鱼，躲进青圈','引鳗撞链，或在金圈停留'][s.phase];
   if(s.open||s.used)task='抓紧追击';
   if(s.key==='anchor'&&s.arms.every(a=>!a.alive))task='移到断腕后避开墨流';
   const target=g.byId[g.player.target]||e;
   if(!g.auto&&CLS[g.player.cls].auto?.melee&&dist(g.player,target)>target.r+g.player.r+30&&!w&&!s.used)
     task='用摇杆游近敌人，或切全自动';
   if(g.t<s.until)task=s.notice;
   if(locked)task=(w.type==='ink'?'躲到断腕后':'方向已锁，向侧面游开');
   if(w?.type==='jet')task='游出泉眼红圈';
   const col=locked||w?.type==='jet'?red:w?.intr?gold:aqua;
   const phase=s.key==='eel'?['','推潮','噬灯','断链'][s.phase]+'  ·  ':'';
   const msg=phase+task;
   const y=LH<370?47:53;
   c.save();c.font='600 12px '+FONT;const width=c.measureText(msg).width+26;
   rr(c,(LW-width)/2,y,width,23,7);c.fillStyle='#051923e0';c.fill();
   if(w){c.fillStyle=col;c.fillRect((LW-width)/2+6,y+20,(width-12)*(1-w.t/w.dur),1.7)}
   txt(c,msg,LW/2,y+15,'600 12px '+FONT,col,'center');c.restore()
 }
 return {spawn,start,target,stop,active,tick,idle,events,floor,show}
})();
