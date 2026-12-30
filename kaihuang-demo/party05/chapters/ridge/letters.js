// 云上山街自己的存档、对话框和任务页，只在那张小地图里用。
// 只有本角色进入山街才建立这份记录。脚点必须仍属于原分区，飞行或过场中保留最后的可站立位置。
 function position(ch){
   const a=ch.ridgeV1.cloud||{};
   state.mates=!!ch.ridgeV1.mates;state.mateClass=ch.ridgeV1.mateClass;
   state.mode=[0,1,2].includes(ch.ridgeV1.mode)?ch.ridgeV1.mode:1;
   const val=(n,max)=>Number.isInteger(n)?clamp(n,0,max):0;
   CloudRun.letter=val(a.letter,3);CloudRun.herbs=val(a.herbs,2);
   CloudRun.visits=val(a.visits,1e6);
   for(const k of ['metMother','inTown','reported','oiled','seenMittens'])CloudRun[k]=a[k]===true;
   if(CloudRun.letter===3)CloudRun.inTown=true;
   if(CloudRun.oiled)QLand.oil();
   if(CloudRun.herbs===2)CloudRun.sentAt=NOW-60;
   const {id,x,y}=a;
   if(Object.hasOwn(QPts,id)&&Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<QW/2&&Math.abs(y)<QH/2&&
      QGeo.zone(x,y)===id&&QGeo.landing(x,y)&&(!['s13','street','wharf'].includes(id)||CloudRun.visits))
     return Sky.busy&&CloudRun.visits&&!['s13','street','wharf'].includes(id)?deck():{id,x,y};
   return Sky.busy&&CloudRun.visits?deck():spawn('s10')
 }
 // 头一回从湖面跟着信篮飞上来。以后为主线上来，人留在山下就直接送到接篮台。
 const deck=()=>({id:'s13',...project(-3020,-375)});
 function sync(){
   if(owner!==CH||!owner||!current()?.cloud)return;
   const p=G.player,a=owner.ridgeV1.cloud||{};
   const {letter,herbs,visits,metMother,inTown,reported,oiled,seenMittens}=CloudRun;
   owner.ridgeV1.mode=khMode(G);
   const spot=!Flight.active&&p.alive&&QGeo.free(p.x,p.y)?p:a;
   owner.ridgeV1.cloud={active:true,id:spot===p?QGeo.zone(p.x,p.y):a.id,x:spot.x,y:spot.y,
     letter,herbs,visits,metMother,inTown,reported,oiled,seenMittens};
 }
 function save(){
   if(!owner||owner!==CH||!current()?.cloud)return false;
   return saveGame()
 }
 function leave(keep){
   sync();Flight.cancel();cancel();Posts.leave();
   Summit.QL.releaseArt(keep);
   $('#s-ql').classList.remove('ridgeUI');
 }
 function say(n,text,fn){
   if(Sky.mute(n,text,fn))return;
   const shot=Tale.view(G);
   PAUSED=true;uiShow('ql');khKeepRolling(close);const el=$('#s-ql');el.classList.add('ridgeUI');
   Tale.box(el,{title:n,seal:'家书',place:QPts[current().id].n,body:text,cls:'storyTalk',buttons:'<button id="answer">继续　›</button>'},shot);
   $('#answer').onclick=()=>{close();fn?.();status();save();Sky.spoke()}
 }
 function logBtn(){const b=HUD.basic;return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function formBtn(){const b=logBtn();return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function questHTML(){
   // 上面是据点任务，和雪山那页一样。山街自己的事留在底下，愿意逛就点。
   const links=[['guide',task()[0]],['journal','山街行记'],['back','返回雪山'],['map','区域地图']];
   return KhPosts.pageHTML('youshan',CH)+'<div class="pineLinks">'+links.map(([k,n])=>'<button class="btn" data-mail="'+k+'">'+esc(n)+'</button>').join('')+'</div>'
 }
 function bindQuest(el){
   KhPosts.bindPage(el,Posts.host(),closeMenu);
   for(const b of el.querySelectorAll('[data-mail]'))b.onclick=()=>{closeMenu();const k=b.dataset.mail;if(k==='back')cross();else if(k==='guide')guide();else panel(k==='map'?k:undefined)}
 }
