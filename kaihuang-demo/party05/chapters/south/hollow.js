// 荒原内层共用南境角色。水上航行只移动画面里的乘客，保存的位置始终在最近的码头。
const Hollow=(()=>{
 const points=()=>DT.maps.hollow.points;
 const unlocked=s=>Number.isInteger(s?.story?.i)&&s.story.i>=12&&s.story.i<=21;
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
     if(!ok){d.toast('井下行程已取消，稍后可重试');return false}
   }
   if(!valid()||!safe(d))return false;
   if(!d.headless&&!saveGame()){d.toast('无法保存当前位置，稍后重试');return false}
   return ready()
 }
 function resume(ch,back){
   if(!unlocked(ch.southV1))return South.enter('waste',rim());
   const d=G.pine;
   return arrive(d,()=>Capital.active()&&CH===ch&&South.enter('hollow',back))
 }
 function entry(d,list){
   if(!unlocked(d.state)||!safe(d)||!near(d,rim(),27))return;
   list.push({id:'descend',label:'沿井壁下去',act:()=>{
     if(!safe(d)||d.zone!=='waste'||!near(d,rim()))return;
     d.dialog('井下的灯火','一长一短。井下有桨声，有灯，还有另一片星空。',[
       ['沿井壁下去',()=>arrive(d,()=>{
         if(d.zone!=='waste'||!unlocked(d.state)||!near(d,rim()))return false;
         d.change('hollow','well');return true
       })]
     ])
   }})
 }
 function partner(d){
   const f=d.story.companion();
   d.dialog(f?.name||'同伴',d.state.hollow.boat?'小船回到了埠头。再上去看看，沙地上会有几条船影？':'沿岸两边都有路。想回荒原，就找井口落下的两束光。')
 }
 // 从角色已完成的实物推导下一站，提前解谜或先击败守兽都不用重做。
 function proof(d,id){
   const h=d.state.hollow;
   if(!h)return false;
   if(id==='fishLamp')return !!(h.basket&&h.boat&&h.gift);
   if(id==='starShell')return !!(h.hunts===3&&h.mirror&&h.boss&&h.chart);
   return false
 }
 function errand(d,q){
   const h=d.state.hollow;
   const go=(at,desc,action='')=>({...q,zone:'hollow',at,desc,action,label:''});
   const foe=(id,desc)=>go(d.fight.riverTarget(id),desc);
   if(q.done||proof(d,q.id))return go('well',q.done?q.desc:'沿井梯返回，交给井边的井婆','ascend');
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
 function rows(d){
   const h=d.state.hollow,returning=d.state.story.i>=20;
   return [
     ['well','照井台 · 井口','循着两束光，沿绳梯返回枯河床。'],
     ['bones','倒骨林 · 骨桥',h.bridge?'绞盘锁住了，骨桥两端已经连通。':'沿西岸石阶找绞盘，东端也能把桥放平。',h.bridge],
     ['port','千灯埠 · 屋后的灯',h.basket?'篮底一尾银鱼。孩子正等缺尾湾的小船。':'沿崖壁走到埠头，摇起船工的灯篮。',h.basket],
     ['bay','缺尾湾 · 小船',h.boat?'船能往返两岸，回到地表还能看见它的影子。':'在东南泊位收缆，让银鱼和水里的尾巴对齐。',h.boat],
     ['salt','镜盐滩 · 水中眼',h.mirror?'光带穿过了星下庭的缺口。':'转过一片盐镜，看清水底的倒影。',h.mirror],
     ['court',h.mirror?'星下庭 · 负星龟':'星下庭 · 河的倒影',h.boss?'星光静了下来，水中能看见两叶小舟。':h.mirror?'沿北岸石道找守兽，走外圈可以绕开。':returning?'河又开始流动了，看看星光中的两座村庄。':'从北侧看悬星下的河道。',h.boss]
   ].map(([k,title,desc,done])=>({id:'river-'+k,type:'secret',zone:'hollow',title,desc,at:k,done:!!done}))
 }
 function story(d,base){
   const h=d.state.hollow;
   const contracts=()=>base.riverRows().map(q=>errand(d,q));
   const activeId=()=>d.state.story.track;
   let track='',follow=null,prior='';
   function select(id){
     if(id==='main'){track='river-well';return true}
     if(rows(d).some(q=>q.id===id)){track=id;return true}
     if(contracts().some(q=>q.id===id&&!q.done)&&base.track(id)){track='';return true}
     return false
   }
   function info(){
     const active=track?rows(d).find(a=>a.id===track):contracts().find(a=>a.id===activeId());
     if(d.voyage)return {zone:'hollow',title:'灯船 · '+points()[d.voyage.end].n,desc:'沿星河航行，可直接靠岸。'};
     if(active&&!active.done)return active;
     const {x,y}=d.p,bridge=h.bridge&&x>510&&x<1026&&y>=350&&y<606;
     const area=bridge?'骨桥':Object.values(points()).sort((a,b)=>dDist(d.p,a)-dDist(d.p,b))[0].n;
     return {zone:'hollow',id:'river-well',title:'倒悬星河 · '+area,desc:'自由探索，点此寻路回井口',at:'well'}
   }
   function enter(){
     d.rope=0;d.hollowEcho=0;
     follow=null;
     if(!h.seen){h.seen=1;bubble(d,'那颗星碎了……是一只从井口放下来的木桶！')}
   }
   function tick(dt){
     if(track&&rows(d).some(q=>q.id===track&&q.done))track='';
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
   return {...base,enter,tick,info,log:()=>contracts().concat(rows(d)),track:select,
     event:()=>{},holding:()=>false,residents:()=>[],animals:()=>[],hunting:()=>null,rumors:()=>[],propTarget:()=>null,
     draw:c=>HollowScene.details(c,d,follow)}
 }
 function bind(d){
   if(d.zone!=='hollow'){
     if(d.above){Object.assign(d,d.above);delete d.above}
     return
   }
   const h=d.state.hollow;
   if(!h||typeof h!=='object'||Array.isArray(h))d.state.hollow={};
   for(const k of ['mirror','bridge','basket','boat','boss','seen','arrived','gift','chart'])if(d.state.hollow[k]!==1)delete d.state.hollow[k];
   if(!Number.isInteger(d.state.hollow.hunts)||d.state.hollow.hunts<0||d.state.hollow.hunts>3)delete d.state.hollow.hunts;
   DT.hollowBridge(d.state.hollow.bridge===1);
   if(!d.above){
     const {story,friends,events,wind,gate8}=d;
     d.above={story,friends,events,wind,gate8}
   }
   d.friends=d.events=d.wind=d.gate8=null;
   d.story=story(d,d.above.story)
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
   PineField.sync(g);d.stop();d.story.tick(0);d.save();d.fresh=0;d.toast('灯船靠岸 · '+pt.n);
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
   if(near(d,p.well,34)){
     add('ascend','沿井梯返回荒原',()=>{
       if(!d.headless&&!saveGame())return d.toast('无法保存进度，请稍后再试');
       d.change('waste',rim())
     });
     add('echo','轻碰石碗',()=>{d.hollowEcho=d.t+3;bubble(d,'一长一短。石碗边的灯獭也举起了灯。')})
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
   if(near(d,p.court,40)&&h.hunts===3&&h.boss&&h.mirror&&!h.chart)add('chart','拓下七星',()=>mark('chart','龟甲七星映在纸上，带回井口给井婆认一认。'));
   if(near(d,p.court,40))add('shadow','踏入星光',()=>{d.starLight=d.t+6;bubble(d,d.state.story.i>=20?'倒影里，两条河都流回了村子。':'星光里映出三座桥，正是荒原的北河。')});
   const port=near(d,p.port,32);
   const bay=near(d,p.bay,34);
   if(port){
     if(!h.basket)add('basket','升起灯篮',()=>mark('basket',h.boat?'孩子提起灯篮，里面躺着一尾银鱼。':'守灯人说，孩子给缺尾湾最小的船留了位置。'));
     else if(h.boat&&!h.gift)add('gift','接过银鱼灯',()=>mark('gift','孩子说，给井上的婆婆带去吧。她等这条船很久了。'));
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
   const wanted=d.story.info().action;
   if(wanted)list.sort((a,b)=>Number(b.id===wanted)-Number(a.id===wanted));
   return list
 }
 function tap(d,x,y){
   const p={x,y};
   if(d.zone==='waste'&&unlocked(d.state)&&dDist(p,rim())<16){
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
 return {unlocked,proof,rim,winch,entry,bind,resume,actions,boatAt,sailTick,partner,tap}
})();
