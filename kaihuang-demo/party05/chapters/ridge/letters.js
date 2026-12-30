// 云上山街自己的存档、对话框和任务页，只在那张小地图里用。
// 只有本角色进入山街才建立这份记录。脚点必须仍属于原分区，飞行或过场中保留最后的可站立位置。
 function position(ch){
   const a=ch.ridgeV1.cloud||{};
   state.mates=!!ch.ridgeV1.mates;state.mateClass=ch.ridgeV1.mateClass;
   state.mode=ch.ridgeV1.mode===0?0:1;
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
     return {id,x,y};
   return spawn('s10')
 }
 function sync(){
   if(owner!==CH||!owner||!current()?.cloud)return;
   const p=G.player,a=owner.ridgeV1.cloud||{};
   const {letter,herbs,visits,metMother,inTown,reported,oiled,seenMittens}=CloudRun;
   const spot=!Flight.active&&p.alive&&QGeo.free(p.x,p.y)?p:a;
   owner.ridgeV1.cloud={active:true,id:spot===p?QGeo.zone(p.x,p.y):a.id,x:spot.x,y:spot.y,
     letter,herbs,visits,metMother,inTown,reported,oiled,seenMittens};
 }
 function save(){
   if(!owner||owner!==CH||!current()?.cloud)return false;
   return saveGame()
 }
 function leave(keep){
   sync();Flight.cancel();cancel();
   Summit.QL.releaseArt(keep);
   $('#s-ql').classList.remove('ridgeUI');
 }
 function say(n,text,fn){
   const shot=Tale.view(G);
   PAUSED=true;uiShow('ql');khKeepRolling(close);const el=$('#s-ql');el.classList.add('ridgeUI');
   Tale.box(el,{title:n,seal:'家书',place:QPts[current().id].n,body:text,cls:'storyTalk',buttons:'<button id="answer">继续　›</button>'},shot);
   $('#answer').onclick=()=>{close();fn?.();status();save()}
 }
 function logBtn(){const b=HUD.basic;return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function formBtn(){const b=logBtn();return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function questHTML(){
   const [title,hint]=task();
   return '<div class="ridgeTasks scroll"><div><small>幽都山 · 云上回信</small><h3>'+
     esc(title)+'</h3><p>'+esc(hint)+'</p></div><section><button class="btn" data-mail="journal">山街行记</button>'+
     '<button class="btn" data-mail="back">返回雪山</button></section></div>'
 }
 function bindQuest(el){
   for(const b of el.querySelectorAll('[data-mail]'))b.onclick=()=>{closeMenu();if(b.dataset.mail==='back')cross();else panel()}
 }
