// 按当前场景选择雪山或山街。平时从冰镜湖的信篮上去，任务页底部也有入口。主线派到云上时由据点的人送上去，做完直接回据点。
// 云上小地图只在登山后创建，换角色、换章或回城即可释放。
Ridge=((World)=>{
 const scenes=new WeakMap();
 const current=()=>scenes.get(G)||Summit;
 const snow=()=>G?.ridge&&G.zone?.id==='youshan';
 const onIce=()=>snow()&&current()===Summit&&G.ridge.id==='s10';
 // 小按键只在湖上和云上出现，别处从任务页进。
 const shown=()=>snow()&&(current()!==Summit||onIce());
 const gate=()=>Summit.QL.smooth('s10',678,259);
 const button=()=>{const b=HUD.basic;return {x:b.x+b.w+7,y:b.y+b.h+8,w:76,h:34}};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const q=Summit.QL,{enter,release,floor,status}=q;
 let busy=false;
 const create=()=>{
   /* mail:factory */
 };
 // 战斗模式跟着人走，上去是全自动，下来也是。
 function resume(g,mode=khMode(g)){
   G=g;resetPlay();syncHero();
   CAM.x=g.player.x;CAM.y=g.player.y-16;VIEW.z=.85;
   khBeginControls();G.khBasic=mode!==0;if(mode===2)setAuto(true);
   hudLayout();uiShow('');q.status();LAST=performance.now();ACC=0
 }
 // way 写 quest 是照主线上云，写 home 是云上的差事办完，直接落在据点的人身边。
 // 不写就是玩家自己要上去逛或者要下来，别再照任务把人带走；全自动带着云上的差事上去的，接着办。
 async function cross(way){
   if(busy||!snow()||!CH)return false;
   if(current().QL.locked()){if(G.player.alive&&!current().Flight.active&&!G.ridge.passing)toast('先脱离战斗');return false}
   if(!saveGame())return false;
   const field=current(),old=G,ch=CH,jobs=Summit.Posts;
   field.QL.cancel();khReleaseControls();
   if(field!==Summit){
     // 返回同一组野怪和任务实例，保留山下战斗模式。物品、升级与坐骑使用最新的角色数据。
     const mode=khMode(G),npc=way==='home'&&Summit.Posts.view().post?.npc.at;
     if(npc){
       const n=Summit.Posts.at(npc),p=Summit.QGeo.snap(n.x+52,n.y+44);
       q.state.mode=mode;G=field.ground;q.setup(npc[0],p)
     }else{jobs.run=false;resume(field.ground,mode)}
     q.save();banner('幽都山  ·  '+Summit.QPts[G.ridge.id].n,'#fff1c7',1.8);
     return true
   }
   const paused=PAUSED;
   busy=true;PAUSED=true;
   const op=ChapterArt.begin('正在前往云上山街');
   try{
     const sky=create(),at=sky.QL.position(ch);
     await Promise.race([Promise.all([sky.QLand.load(op),sky.QLand.prepare(at.id,op)]),op.cancelled]);
     if(ch!==CH||G!==old||op.closed)return false;
     sky.ground=old;
     const visit=sky.QL.enter;
     sky.QL.enter=q.enter;
     controls(sky);
     const g=visit(at,sky);
     if(way!=='quest')jobs.run=khMode(g)===2&&sky.QL.quest.busy;
     banner('云上回信  ·  '+sky.QPts[g.ridge.id].n,'#fff1c7',1.8);
     return true
   }catch(e){
     if(!op.aborted)console.error(e);
     if(CH===ch&&(G===old||current().ground===old)){
       if(G!==old)resume(old);
       PAUSED=paused;toast(op.aborted?'已返回原地':'山路未能载入，请重试')
     }
     return false
   }finally{busy=false;op.close();LAST=performance.now();ACC=0}
 }
 q.enter=async(z,again)=>{
   const restore=again&&z==='youshan'&&CH?.ridgeV1?.cloud?.active===true;
   if(!await enter(z,again))return false;
   if(restore)await cross();
   return true
 };
 function controls(field){
   const a=field.QL,{show,tap,key}=a;
   a.show=c=>{
     show(c);
     if(!shown()||field.Flight.active||G.ridge.passing)return;
     const b=button();
     c.save();rr(c,b.x,b.y,b.w,b.h,5);
     c.fillStyle='#20374aeb';c.fill();c.strokeStyle='#dec488';c.lineWidth=1;c.stroke();
     txt(c,field===Summit?'云上山街':'返回雪山',b.x+b.w/2,b.y+b.h/2,'600 13px '+FONTS,'#ffe7b8','center',1.5);
     c.restore()
   };
   a.tap=e=>{
     if(busy)return true;
     const p=toLog(e),b=button();
     if(shown()&&!field.Flight.active&&Math.abs(p.x-b.x-b.w/2)<=b.w/2+1&&Math.abs(p.y-b.y-b.h/2)<=b.h/2+1){
       e.preventDefault();cross();return true
     }
     return tap(e)
   };
   a.key=(k,e)=>{
     if(busy)return true;
     if(snow()&&k==='t'&&!field.Flight.active){e.preventDefault();cross();return true}
     if(field===Summit&&k==='f'&&field.Flight.active){
       const f=field.Flight.data;if(f.aim){f.auto=true;f.steer=false}e.preventDefault();return true
     }
     return key(k,e)
   }
 }
 controls(Summit);
 q.status=()=>{
   status();
   if(onIce()&&(!HUD.ctxOn||HUD.ctxOn.keepGather)&&!q.locked()&&dist(G.player,gate())<80)
     HUD.ctxOn={s:'上行信篮',fn:cross}
 };
 q.floor=c=>{
   floor(c);
   if(!onIce()||Summit.Flight.active)return;
   const pt=gate(),[x,y]=W2S(pt.x,pt.y);
   c.save();c.lineWidth=3;c.strokeStyle='#73482a';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-29);c.stroke();
   rr(c,x-36,y-46,72,23,4);c.fillStyle='#673527';c.fill();c.strokeStyle='#ebc887';c.lineWidth=1;c.stroke();
   txt(c,'上行信篮',x,y-35,'bold 12px '+FONT,'#ffebbe','center',2);c.restore()
 };
 q.release=e=>{
   const r=PT.get(e.pointerId),p=toLog(e);
   if(onIce()&&r?.ground&&!r.hit&&r.role==='tap'&&e.type==='pointerup'&&!q.locked()&&!busy&&dist(r,p)<=14){
     const pt=gate(),[x,y]=W2S(pt.x,pt.y);
     if(Math.abs(x-p.x)<=39&&p.y>y-51&&p.y<y+7)return dist(G.player,pt)<80?cross():q.nav(pt,'上行信篮',38,cross)
   }
   release(e)
 };
 const api={cross};
 for(const key of Object.keys(Summit))Object.defineProperty(api,key,{enumerable:true,get:()=>current()[key]??Summit[key]});
 return api
})(Journey);
