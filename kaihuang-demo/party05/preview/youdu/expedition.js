// 本地试玩同时保留两边的野外实例。离开时暂停各自的角色位置、怪物和事件，物品与坐骑共用临时角色。
const startOnCloud=location.hash==='#cloud'||new URLSearchParams(location.search).get('cloud')==='1';
Ridge=startOnCloud?Letters:Summit;
const Expedition=(()=>{
 const games=new Map();
 let busy=false;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const button=()=>{const b=HUD.basic;return {x:b.x+b.w+7,y:b.y+b.h+8,w:76,h:34}};
 const center=b=>[(b.x+b.w/2)*CSSW/LW,(b.y+b.h/2)*CSSH/LH];
 const onIce=()=>Ridge===Summit&&G.ridge.id==='s10';
 const gate=()=>Summit.QL.smooth('s10',678,259);
 function bind(){
   window.youdu=Object.freeze({state:Ridge.QL.inspect});
 }
 function resume(field,g){
   Ridge=field;G=g;resetPlay();syncHero();
   CAM.x=g.player.x;CAM.y=g.player.y-16;VIEW.z=.85;
   khBeginControls();hudLayout();uiShow('');field.QLand.frame(g);
   field.QL.status();LAST=performance.now();ACC=0
 }
 async function cross(){
   if(busy||Ridge.Flight.active||G.ridge.passing)return;
   if(Ridge.QL.locked())return toast('请先脱离战斗再换路');
   const from=Ridge,to=from===Summit?Letters:Summit,old=G;
   busy=true;from.QL.cancel();from.QL.sync();games.set(from,old);
   khReleaseControls();PAUSED=true;
   try{
     if(games.has(to))resume(to,games.get(to));
     else if(to===Letters){
       await Letters.QLand.load();Ridge=to;Letters.QL.enter()
     }else{
       // 首次从冰湖快捷入口返回时，不能把冰湖局部坐标写进大地行记。
       G=null;Ridge=to;
       if(!await Summit.QL.enter('youshan'))throw Error('未能进入雪山')
     }
     bind();
     const name=Ridge.QPts[G.ridge.id].n;
     banner((Ridge===Letters?'云上回信':'幽都山')+'  ·  '+name,'#fff1c7',1.8);
     if(Ridge===Letters&&!Summit.Journey.has('m11'))toast('先试玩老五获救后的故事，雪山行记保留在原处')
   }catch(e){console.error(e);resume(from,old);bind();toast('雪路未接通，已留在原地')}
   finally{busy=false}
 }
 const inspectCloud=Letters.QL.inspect;
 Letters.QL.inspect=()=>!G||busy?{screen:'loading'}:{...inspectCloud(),world:false,cross:center(button())};
 Summit.QL.inspect=()=>{
   if(!G||busy)return {screen:'loading'};
   const g=G,p=g.player,q=g.ridge,s=Summit.QL.state,a=Summit.Flight.data;
   return {world:true,zone:q.id,name:Summit.QPts[q.id].n,x:p.x,y:p.y,hp:p.hp,level:CH.lv,
     main:s.main,step:Summit.QL.active()?.title,seen:Object.keys(s.visits).length,
     flying:!!a,auto:!!a?.auto,ride:!!g.khRide,combat:!!Summit.QL.locked()&&!a,
     canLand:!!a&&Summit.QGeo.free(p.x,p.y,false,4)&&Summit.QGeo.landing(p.x,p.y),
     route:q.road?.length||0,free:Summit.QGeo.free(p.x,p.y),fault:!!(KH_FAULT.open||KH_FAULT.n),
     letter:Letters.CloudRun.letter,screen:SCREEN,map:center(HUD.map),cross:center(button())}
 };
 // 试玩可从地图直达十八处落脚点。正常点「前往」仍走原寻路、实际经过怪群。
 const region=Summit.QL.region;
 Summit.QL.region=g=>{
   const data=region(g);
   if(!Summit.Flight.active)for(const site of data.sites)if(!site.current&&!site.seen){
     site.fastName='探访';site.fast=()=>Summit.QL.travel(site.id)
   }
   return data
 };
 for(const field of [Letters,Summit]){
   const q=field.QL,{show,tap,key}=q;
   q.show=c=>{
     show(c);
     if(field.Flight.active||G.ridge.passing)return;
     const b=button(),cloud=field===Letters;
     c.save();rr(c,b.x,b.y,b.w,b.h,5);
     c.fillStyle='#20374aeb';c.fill();c.strokeStyle='#dec488';c.lineWidth=1;c.stroke();
     txt(c,cloud?'返回雪山':'云上回信',b.x+b.w/2,b.y+b.h/2,'600 13px '+FONTS,'#ffe7b8','center',1.5);
     c.restore()
   };
   q.tap=e=>{
     if(busy)return true;
     const p=toLog(e),b=button();
     if(!field.Flight.active&&Math.abs(p.x-b.x-b.w/2)<=b.w/2+1&&Math.abs(p.y-b.y-b.h/2)<=b.h/2+1){
       e.preventDefault();cross();return true
     }
     return tap(e)
   };
   q.key=(k,e)=>{
     if(busy)return true;
     if(k==='t'&&!field.Flight.active){e.preventDefault();cross();return true}
     if(field===Summit&&k==='f'&&field.Flight.active){
       const a=field.Flight.data;if(a.aim){a.auto=true;a.steer=false}e.preventDefault();return true
     }
     return key(k,e)
   }
 }
 const q=Summit.QL,{release,floor,status}=q;
 q.status=()=>{
   status();
   if(onIce()&&!HUD.ctxOn&&!q.locked()&&dist(G.player,gate())<80)
     HUD.ctxOn={s:'上行信篮',fn:cross}
 };
 q.point=Letters.QL.point;
 q.floor=c=>{
   floor(c);
   if(!onIce()||Summit.Flight.active)return;
   const pt=gate(),[x,y]=W2S(pt.x,pt.y);
   c.save();c.lineWidth=3;c.strokeStyle='#73482a';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-29);c.stroke();
   rr(c,x-36,y-46,72,23,4);c.fillStyle='#673527';c.fill();c.strokeStyle='#ebc887';c.lineWidth=1;c.stroke();
   txt(c,'上行信篮',x,y-35,'bold 12px '+FONT,'#ffebbe','center',2);c.restore()
 };
 q.release=e=>{
   release(e);
   const r=PT.get(e.pointerId);
   if(!r?.ground||r.role!=='tap'||e.type!=='pointerup'||q.locked()||busy)return;
   const p=toLog(e);
   if(dist(r,p)>14)return;
   if(onIce()){
     const pt=gate(),[x,y]=W2S(pt.x,pt.y);
     if(Math.abs(x-p.x)<=39&&p.y>y-51&&p.y<y+7)
       return dist(G.player,pt)<80?cross():q.nav(pt,'上行信篮',38)
   }
   const x=CAM.x+(p.x-LW/2-CAM.sx)/VIEW.z,y=CAM.y+(p.y-LH/2-CAM.sy)/VIEW.z/KY;
   const at=Summit.QGeo.snap(x,y);
   if(dist(at,{x,y})>70)return toast('山石挡路，请选雪道或空地');
   q.nav(at,'标记点',10)
 };
 return {cross,bind}
})();
