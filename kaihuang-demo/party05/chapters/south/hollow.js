// 荒原内层共用南境角色。水上航行只移动画面里的乘客，保存的位置始终在最近的码头。
const Hollow=(()=>{
 const points=()=>DT.maps.hollow.points;
 // 可去可不去，7 级开放。以前下过井的角色不受等级限制。
 const unlocked=ch=>ch.lv>=7||ch.southV1?.hollow?.seen===1;
 const rim=()=>MeteorSurface.rim();
 const winch={x:1088,y:418};
 const near=(d,point,r=27)=>dDist(d.p,point)<=r&&DT.clear(d.zone,d.p,point);
 const safe=d=>!d.loadingHollow&&!d.voyage&&d.nativeGame?.player.alive&&!d.fight.info().battle&&!d.fight.info().dead;
 const bubble=(d,body)=>{d.bubble={body,until:d.t+4.5};d.fresh=0};
 // 先加载地图，资源失败仍站在井边。再次校验当前角色、所在区域、距离和战斗状态。
 async function arrive(d,ready){
   if(!safe(d))return false;
   const g=d.nativeGame,valid=()=>d.nativeGame===g&&g.pine===d&&(d.headless||G===g&&CH===d.ch);
   d.stop();d.fight.cancel?.();
   if(!d.headless&&!HollowLand.image().naturalWidth){
     const op=ChapterArt.begin('正在沿井壁下行…');
     d.loadingHollow=true;
     let ok=false;
     try{
       const img=HollowLand.image();
       ok=await Promise.race([op.cancelled,new Promise(resolve=>{
         const done=()=>resolve(!!img.naturalWidth);
         if(img.naturalWidth)return done();
         img.addEventListener('load',done,{once:true});
         const timer=setTimeout(done,12000);
         op.pending.add(()=>{clearTimeout(timer);img.removeEventListener('load',done)})
       })])
     }catch{}finally{op.close();d.loadingHollow=false}
     if(!valid())return false;
     if(!ok){d.wellWait=d.t+20;d.toast('井下行程已取消，稍后可重试');return false}
   }
   if(!valid()||!safe(d))return false;
   if(!d.headless&&!saveGame()){d.toast('无法保存当前位置，稍后重试');return false}
   return ready()
 }
 function resume(ch,back){
   if(!unlocked(ch))return South.enter('waste',rim());
   const d=G.pine;
   return arrive(d,()=>Capital.active()&&CH===ch&&South.enter('hollow',back))
 }
 function entry(d,list){
   if(!unlocked(d.ch)||!safe(d)||!near(d,rim(),27))return;
   list.push({id:'descend',label:'沿井壁下去',act:()=>descend(d)})
 }
 // carry：跟着任务走的，换图后接着去下一处。
 function descend(d,carry){
   return arrive(d,()=>{
     if(d.zone!=='waste'||!unlocked(d.ch)||!near(d,rim()))return false;
     d.change('hollow','well');if(carry)d.quest.go();return true
   })
 }
 function ascend(d,carry){
   if(d.zone!=='hollow'||!safe(d)||!near(d,points().well,34))return false;
   if(!d.headless&&!saveGame()){d.toast('无法保存进度，请稍后再试');return false}
   d.stop();d.change('waste',rim());if(carry)d.quest.go();return true
 }
 // 井下倒了，在离得最近的一处地标起来，不落在怪身边。
 function shelter(d){
   const g=d.nativeGame,foes=g.units.filter(u=>u.team===1&&u.alive).map(u=>u.pineActor);
   const at=Object.values(points()).filter(a=>foes.every(f=>dDist(a,f)>45)).sort((a,b)=>dDist(a,d.p)-dDist(b,d.p))[0]||points().well;
   g.camp=[at.x*d.K,at.y*d.KY-70]
 }
 /* 井下自己的两件小事。做完当场结算，不用回地面交，也不影响据点任务。 */
 const GOALS=[
   {id:'fishLamp',title:'放回银鱼小船',x:12,gold:42,proof:h=>h.basket&&h.boat&&h.gift},
   {id:'starShell',title:'拓下龟背星图',x:14,gold:50,proof:h=>h.hunts===3&&h.mirror&&h.boss&&h.chart}
 ];
 const paid=(d,q)=>d.state.hollow[q.id]===1||(d.state.story.steps?.[q.id]||0)>=1;
 // 从角色已完成的实物推导下一站，提前解谜或先击败守兽都不用重做。
 function errand(d,q){
   const h=d.state.hollow;
   const go=(at,desc,action='')=>({id:q.id,title:q.title,zone:'hollow',at,desc,action});
   const foe=(id,desc)=>go(d.fight.riverTarget(id),desc);
   if(q.id==='fishLamp'){
     if(!h.basket)return go('port','在千灯埠升起灯篮，找缺尾银鱼','basket');
     if(!h.boat)return go('bay',d.rope===2?'银鱼已经合拢，在缺尾湾放船':'到缺尾湾收绳，让鱼尾与倒影合拢',d.rope===2?'launch':'rope');
     if(!h.arrived&&near(d,points().bay,34))return go('port','乘灯船回千灯埠，或沿岸步行','sail');
     return go('port','回千灯埠，接过孩子的银鱼灯','gift')
   }
   if(!(h.hunts&1))return foe('hollow_fox','倒骨林西侧 · 逼退拾光玄狐');
   if(!(h.hunts&2))return foe('hollow_shell','绕到镜盐滩东岸 · 打断珠蟞的盐霜');
   if(!h.mirror)return go('salt','把两处星光映进盐镜','mirror');
   if(!h.boss)return foe('hollow_guard','星下庭 · 避开翻江，打断逆流星涌');
   return go('court','在星下庭拓下龟背的七颗星','chart')
 }
 function quest(d,base){
   const h=d.state.hollow;
   let pick='',follow=null,prior='';
   const open=()=>GOALS.filter(q=>!paid(d,q));
   const active=()=>open().find(q=>q.id===pick)||open()[0];
   // 据点任务要在井下做时，任务栏、箭头和带路都归它。两件小事从任务页点名才去。
   const main=()=>base.below(),aside=()=>d.aside&&open().some(q=>q.id===pick);
   // 井下只记井下的事。点哪一行就去做哪一件，都做完了就带路回井口。
   function info(){
     const q=active();
     if(d.voyage)return {zone:'hollow',title:'灯船 · '+points()[d.voyage.end].n,hint:'沿星河航行，可直接靠岸'};
     if(main()&&!aside())return base.info();
     return q?errand(d,q):{id:'well',zone:'hollow',title:'回荒原',desc:'沿井梯上去',at:'well'}
   }
   function lines(walking){
     const q=active(),t=info();
     if(d.voyage)return [{txt:t.title,id:'head',head:1}];
     if(main())return base.lines(walking);
     return [{txt:(d.trip?'赶路 · ':'')+'倒悬星河',id:'head',head:1},...(q?[{txt:q.title,id:q.id,on:true},{txt:t.desc,id:q.id,dim:1}]:[{txt:'沿井梯回荒原',id:'well'}])]
   }
   function go(id){
     const small=GOALS.some(q=>q.id===id);
     if(small)pick=id;
     if(main()&&!small)return base.go(id);
     d.aside=small;
     const t=info();if(t.at&&d.walk('hollow',t.at)&&d.trip&&small)d.trip.goal={id};
     return true
   }
   function settle(){
     for(const q of GOALS)if(!paid(d,q)&&q.proof(h)){
       h[q.id]=1;
       base.award({xp:d.ch.lv>=LV_CAP?0:Math.round(mobXp(7,7)*q.x),gold:q.gold,source:'倒悬星河'});
       d.toast('完成「'+q.title+'」');d.save()
     }
   }
   function enter(){
     d.rope=0;d.hollowEcho=0;d.aside=false;
     follow=null;base.enter();
     if(!h.seen){h.seen=1;if(!main())bubble(d,'那颗星碎了……是一只从井口放下来的木桶！')}
   }
   function tick(dt){
     base.tick(dt);
     if(!d.fight.info().battle)settle();
     for(const [k,a] of Object.entries(points())){
       if(!near(d,a,32))continue;
       if(prior!==k){
         prior=k;
         if(k!=='well')d.toast(a.n);
         if(k==='port'&&h.boat&&!h.arrived){
           h.arrived=1;bubble(d,h.basket?'孩子把篮子提了上去，篮底映出一尾完整的银鱼。':'小船回来了。去看看守灯人的灯篮。');d.save()
         }
       }
       break
     }
     if(dDist(d.p,points().bay)>54)d.rope=0;
     // 同伴踩着玩家走过的脚点，在窄桥和拐角不抄近路。
     if(!follow||dDist(follow,d.p)>125)follow={x:d.p.x,y:d.p.y,trail:[],face:d.p.face};
     const end=follow.trail.at(-1)||follow;
     if(dDist(end,d.p)>4)follow.trail.push({x:d.p.x,y:d.p.y});
     follow.moving=false;
     if(follow.trail.length>4){
       const goal=follow.trail[0],gap=dDist(follow,goal),k=Math.min(1,dt*95/Math.max(.01,gap));
       const dx=(goal.x-follow.x)*k,dy=(goal.y-follow.y)*k;
       const next=DT.move('hollow',follow,dx,dy);
       follow.moving=dDist(follow,next)>.01;
       if(Math.abs(dx)>.1)follow.face=Math.sign(dx);
       Object.assign(follow,next);
       if(k===1||!follow.moving)follow.trail.shift()
     }
   }
   // 任务里打倒的也算进井下见闻，两件小事接得上。
   function kill(a){
     if(!a.job)return;
     const bit={hollow_fox:1,hollow_shell:2}[a.mob];
     if(bit)h.hunts=(h.hunts|0)|bit;else if(a.mob==='hollow_guard')h.boss=1;
     base.kill(a)
   }
   return {...base,enter,tick,info,lines,go,active,
     goals:()=>GOALS.map(q=>({id:q.id,title:q.title,done:paid(d,q),desc:paid(d,q)?'已完成':errand(d,q).desc})),
     actions:()=>[],tap:()=>false,kill,revived(){if(main())base.revived()},holding:()=>main()&&base.holding(),packs:()=>[],refuge:()=>false,sites:()=>[],
     residents:()=>[],residentsAt:()=>[],animals:()=>[],draw:c=>HollowScene.details(c,d,follow)}
 }
 function bind(d){
   if(d.zone!=='hollow'){
     if(d.above){Object.assign(d,d.above);delete d.above}
     return
   }
   const h=d.state.hollow;
   if(!h||typeof h!=='object'||Array.isArray(h))d.state.hollow={};
   for(const k of ['mirror','bridge','basket','boat','boss','seen','arrived','gift','chart','fishLamp','starShell'])if(d.state.hollow[k]!==1)delete d.state.hollow[k];
   if(!Number.isInteger(d.state.hollow.hunts)||d.state.hollow.hunts<0||d.state.hollow.hunts>3)delete d.state.hollow.hunts;
   DT.hollowBridge(d.state.hollow.bridge===1);
   if(!d.above){
     const {quest,friends,events}=d;
     d.above={quest,friends,events}
   }
   d.friends=d.events=null;
   d.quest=quest(d,d.above.quest)
 }
 // 两座码头以岸上安全点衔接，甲板沿水槽运行，不把水面变成可走地形。
 const course=[[423,412],[533,456],[641,457],[729,488],[769,569],[870,626],[1001,742]];
 function boatAt(t){
   const f=Math.min(1,Math.max(0,t))*(course.length-1),k=Math.min(course.length-2,Math.floor(f));
   const [x,y]=course[k],[u,v]=course[k+1];
   return {x:x+(u-x)*(f-k),y:y+(v-y)*(f-k)}
 }
 function land(d){
   if(!d.voyage)return;
   const end=d.voyage.end;
   d.voyage=null;
   const g=d.nativeGame,u=g.player,pt=points()[end];
   u.x=u.px=pt.x*d.K;u.y=u.py=pt.y*d.KY;u.mx=u.my=0;
   u.moving=false;g.input.mx=g.input.my=0;g.input.press.length=0;g.input.target=null;
   PineField.sync(g);d.stop();d.quest.tick(0);d.save();d.fresh=0;d.toast('灯船靠岸 · '+pt.n);
   if(!d.headless)d.ui.tracker()
 }
 function sailTick(d,dt){
   const v=d.voyage,g=d.nativeGame,u=g.player;
   d.t+=dt;d.state.seconds+=dt;v.age+=dt;
   const t=v.age/8;
   if(t>=1)return land(d);
   const q=boatAt(v.end==='port'?1-t:t);
   v.x=q.x;v.y=q.y;
   const safePoint=points()[t<.5?v.start:v.end];
   d.p.x=safePoint.x;d.p.y=safePoint.y;
   u.px=u.x;u.py=u.y;u.x=q.x*d.K;u.y=(q.y-8)*d.KY;
   u.face=v.end==='port'?Math.PI:0;u.moving=false
 }
 function embark(d,start){
   const end=start==='port'?'bay':'port';
   d.stop();d.fight.cancel();d.voyage={start,end,age:0};
   sailTick(d,0);d.save();if(!d.headless)d.ui.tracker()
 }
 function actions(d){
   if(d.voyage)return [{id:'land',label:'直接靠岸',act:()=>land(d)}];
   if(!safe(d))return [];
   const h=d.state.hollow,p=points(),list=[];
   function add(id,label,run){
     list.push({id,label,act:()=>{
       if(d.zone!=='hollow'||!safe(d)||!actions(d).some(a=>a.id===id))return;
       d.stop();d.fight.cancel();run();d.fresh=0
     }})
   }
   const mark=(key,body)=>{h[key]=1;bubble(d,body);d.save()};
   // 主线在井下时，大按键先给主线：开打、上去。赶路和全自动时，路过的小事不弹键。
   const hit=d.quest.strike?.(),main=d.quest.below?.(),home=main&&d.quest.target().kind==='ascend';
   if(hit)return [hit];
   if(main&&(d.trip||d.nativeGame.auto))return [];
   if(near(d,p.well,34)&&(!main||home||d.t-d.since>6)){
     add('ascend',main?'沿井梯上去':'沿井梯返回荒原',()=>ascend(d));
     if(!main)add('echo','轻碰石碗',()=>{d.hollowEcho=d.t+3;bubble(d,'一长一短。石碗边的灯獭也举起了灯。')})
   }
   if(near(d,p.bones,35)||near(d,winch,30)){
     if(!h.bridge)add('bridge','放平骨桥',()=>{
       DT.hollowBridge(true);mark('bridge','绞盘带动巨骨落下。过桥就能走到河对岸。')
     })
   }
   if(near(d,p.salt,36)){
     if(!h.mirror)add('mirror','转动盐镜',()=>mark('mirror','镜中那双眼睛，在北边星下庭睁开了。'));
     else add('reflection','循光望去',()=>bubble(d,h.boss?'水面安静了，鱼群穿过星光。':'沿光带往南，那是缺尾湾的系船石。'))
   }
   if(near(d,p.court,40)&&h.hunts===3&&h.boss&&h.mirror&&!h.chart)add('chart','拓下七星',()=>mark('chart','龟甲七星映在纸上，正好和北河的水系相合。'));
   if(near(d,p.court,40))add('shadow','踏入星光',()=>{d.starLight=d.t+6;bubble(d,'倒影里，两条河都流回了村子。')});
   const port=near(d,p.port,32);
   const bay=near(d,p.bay,34);
   if(port){
     if(!h.basket)add('basket','升起灯篮',()=>mark('basket',h.boat?'孩子提起灯篮，里面躺着一尾银鱼。':'守灯人说，孩子给缺尾湾最小的船留了位置。'));
     else if(h.boat&&!h.gift)add('gift','接过银鱼灯',()=>mark('gift','孩子把银鱼灯递给你。小船回来了，他笑了。'));
     else add('watch','和守灯人说话',()=>bubble(d,h.boat?'小船终于回来了。上面的沙地，也有两条船了吧？':'找一找缺尾湾的旧缆绳，让银鱼和尾巴相遇。'))
   }
   if(bay&&!h.boat){
     if(d.rope===2)add('launch','放船',()=>{mark('boat','银鱼合拢了。小船载着一盏灯驶向千灯埠。');d.launchAt=d.t});
     else add('rope',d.rope?'再收半绳':'收紧缆绳',()=>{
       d.rope=(d.rope||0)+1;bubble(d,d.rope===2?'银鱼在水里合拢了。可以放船了。':'船头移近了，鱼尾还差半个身位。')
     });
     if(d.rope)add('slack','松绳',()=>{d.rope--;bubble(d,'船头往回退了一点。')})
   }
   if(h.boat&&(bay||port))add('sail',port?'乘船去缺尾湾':'乘船去千灯埠',()=>embark(d,port?'port':'bay'));
   const wanted=d.quest.info().action;
   if(wanted)list.sort((a,b)=>Number(b.id===wanted)-Number(a.id===wanted));
   return list
 }
 function tap(d,x,y){
   const p={x,y};
   if(d.zone==='waste'&&unlocked(d.ch)&&dDist(p,rim())<16){
     d.walk('waste',rim());return true
   }
   if(d.zone!=='hollow')return false;
   if(dDist(p,{x:385,y:319})<24||dDist(p,{x:428,y:301})<20){
     d.walk('hollow','port');return true
   }
   for(const a of [...Object.values(points()),winch]){
     if(dDist(a,p)<18){d.walk('hollow',a);return true}
   }
   return false
 }
 return {unlocked,rim,winch,entry,descend,ascend,shelter,bind,resume,actions,boatAt,sailTick,tap}
})();
