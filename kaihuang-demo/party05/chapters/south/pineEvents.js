// 松风村的路边活动都在本地运行。没有接取、交任务或每日进度，也不占用主线追踪。
function PineEvents(d){
 const pine=PineLocalEvents(d);
 const folk=typeof FolkEvents==='function'?FolkEvents(d):null;
 let current=pine;
 const routed={enter(){current=d.zone==='pine'?pine:folk;current?.enter()}};
 for(const name of ['leave','tick','action','draw','tap','kill','places'])routed[name]=(...args)=>current?.[name](...args);
 return routed
}
function PineLocalEvents(d){
 const p=d.p;
 const square={x:307,y:490},farm={x:296,y:188},bank={x:920,y:508},pier={x:1021,y:818};
 const apples=[{x:283,y:482},{x:311,y:483},{x:333,y:500}];
 let mem,nearFarm=false,noticed=false,boar=null,limit=0,cast=null,fruit=null,lamps=[],lastFarm=-1,lastFruit=-1,check=0;
 const near=(point,r)=>dDist(p,point)<r;
 function enter(){
   if(d.zone!=='pine')return;
   mem=d.state.pineDays||(d.state.pineDays={});
   lamps=mem.lights?[d.t-6,d.t-2]:[];
   lastFarm=lastFruit=-1;check=0;noticed=false;nearFarm=false;
 }
 function leave(){
   if(boar)d.fight.endEvent(boar);
   boar=cast=fruit=null;lamps=[];mem=null
 }
 function cue(msg){
   if(!d.fight.info().battle&&(!d.noticeEnd||d.noticeEnd<=d.t))d.toast(msg)
 }
 function keep(key,success,thanks){
   let first=!mem[key];mem[key]=true;
   if(first&&key!=='lights'&&key!=='harvest'){
     d.ch.gold+=2;success+='　·　金币 +2'
   }
   d.toast(first?success:thanks);d.fresh=0;d.save()
 }
 function kill(a,by,credited){
   if(!mem||a!==boar)return;
   boar=null;lastFarm=d.t;d.fresh=0;
   if(credited)keep('harvest','麦田保住了，田边竖起了风车','麦浪又平静了下来');
   else if(near(farm,115))cue('有冒险者赶走了野猪')
 }
 function take(a){
   if(!fruit||!near(a,28))return;
   fruit=null;lastFruit=d.t;
   d.fx(a.x,a.y-7,'接住了','#ffea9e');
   keep('fruit','摊主把苹果摆上了长桌','摊主笑着招了招手')
 }
 function bite(){
   if(!cast)return 0;
   const t=d.t-cast.bite;return t<0?-1:t<2.2?1:0
 }
 function fish(){
   if(!near(bank,22))return;
   if(!cast){
     d.stop();p.face=1;cast={x:p.x,y:p.y,bite:d.t+1.3+(d.t%1)*1.15};
     d.toast('等浮漂下沉，再点收竿');d.fresh=0
   }else{
     const ok=bite()===1;
     cast=null;d.fresh=0;
     if(ok){d.fx(bank.x+12,bank.y-14,'银鳞鱼','#a9ffff');keep('catch','银鳞鱼咬钩了，放回河里吧','银鳞鱼甩着尾巴游走了')}
     else d.toast('收早了，等浮漂沉下去')
   }
 }
 function light(){
   if(!near(pier,26)||lamps.length>=4)return;
   lamps.push(d.t);keep('lights','第一盏河灯顺着水漂向下游','又一盏灯顺流而下')
 }
 function tick(dt){
   if(!mem)return;
   const t=d.t,f=d.fight.info();
   if(cast&&(dDist(p,cast)>3||f.battle||t>cast.bite+2.2)){
     if(t>cast.bite+2.2)cue('鱼游走了');cast=null;d.fresh=0
   }
   if(boar&&boar.hp<=0){boar=null;lastFarm=t}
   if((check-=dt)>0)return;
   check=.18;
   while(lamps.length&&t-lamps[0]>19)lamps.shift();
   if(boar&&(t>limit||!near(farm,215))&&!f.battle&&f.target!==boar){
     if(d.fight.endEvent(boar)){boar=null;lastFarm=t}
   }
   if(fruit&&(t-fruit.start>28||!near(square,165))){fruit=null;lastFruit=t}
   if(f.battle)return;
   if(!noticed&&near(bank,73)){cue('水边有鱼跃起，走近岸边试试');noticed=true}
   if(!fruit&&near(square,85)&&(lastFruit<0||t-lastFruit>120)&&(!mem.fruit||lastFruit>=0)){
     fruit={start:t};cue('果篮倒了，点地上的苹果帮一把');
     d.friends?.visit(square,9,'拾苹果')
   }
   const close=near(farm,100);
   if(close&&!nearFarm&&!boar&&(lastFarm<0||t-lastFarm>150)&&(!mem.harvest||lastFarm>=0)){
     boar=d.fight.spawnEvent?.({id:'boar',lv:1,...farm,name:'拱田野猪',event:'farm'});
     if(boar){
       limit=t+65;cue('野猪闯进麦田了，点它就能帮忙');
       d.friends?.visit({x:319,y:207},13,'护麦田')
     }
   }
   nearFarm=close
 }
 function action(){
   if(!mem||d.fight.info().battle||d.fight.info().dead)return;
   if(fruit){
     const a=apples.find(a=>near(a,27));
     if(a)return {id:'apple',label:'接住苹果',act:()=>take(a)}
   }
   if(near(bank,22))return {id:'fish',label:!cast?'岸边垂钓':bite()===1?'咬钩了！收竿':'等一等…',act:fish};
   if(near(pier,26)&&lamps.length<4)return {id:'light',label:'放一盏河灯',act:light};
 }
 function tap(x,y){
   if(!mem||d.fight.info().battle)return false;
   const q={x,y};
   if(fruit)for(const a of apples)if(dDist(q,a)<12){if(near(a,27))take(a);else d.walk('pine',a);return true}
   if(dDist(q,{x:970,y:508})<16&&near(bank,110)){if(near(bank,22))fish();else d.walk('pine',bank);return true}
   if(dDist(q,pier)<13&&near(pier,105)&&lamps.length<4){if(near(pier,26))light();else d.walk('pine',pier);return true}
   return false
 }
 function draw(c){
   if(!mem)return;
   const t=d.t,eye=mem.lights,soft=d.weak;
   const oval=(x,y,w,h,col,edge,sw=.55)=>DArt.oval(c,x,y,w,h,col,edge,sw);
   const line=(x,y,a,b,col,sw=1)=>{c.strokeStyle=col;c.lineWidth=sw;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
   const halo=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffc36800');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
   function apple(x,y,i){
      c.save();c.translate(x,y);c.scale(.67,.67);x=y=0;oval(x,y+.4,4.6,1.45,'#3722185e');oval(x,y-3,3.1,3.2,i===1?'#ff951d':'#de3323','#792615',.75);
      oval(x-1.3,y-4,1,1,'#fff19d');line(x,y-5.5,x+.6,y-8,'#623617',.75);
      oval(x+1.9,y-7.3,1.9,.85,'#69972b','#39501b');c.restore()
   }
   if(near(square,370)){
     if(fruit){
       const r=Math.min(1,(t-fruit.start)*.7);
       apples.forEach((a,i)=>{const x=a.x+(1-r)*(311-a.x),y=a.y+(1-r)*(462-a.y);
         if(!soft)halo(x,y-3,7+Math.sin(t*4+i)*1.5,'#ffde6298');
         apple(x,y,i)
       })
     }
     if(mem.fruit&&!near({x:220,y:517},34))for(let i=0;i<3;i++)apple(214+i*6,510-i,i)
   }
   if(mem.harvest&&near(farm,350)){
     const x=324,y=206;
     oval(x,y,6,2,'#49361850');line(x,y,x,y-24,'#53321c',1.9);line(x,y,x,y-24,'#e5af59',.72);
     c.save();c.translate(x,y-24);c.rotate(t*1.9);
     for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle=i%2?'#fff6c7':'#b62f24';c.beginPath();c.moveTo(0,0);c.lineTo(-3,-9);c.lineTo(4,-6);c.fill()}
     oval(0,0,1.6,1.6,'#f4c469','#51311b');c.restore()
   }
   if(near(bank,330)){
     const x=970,y=508,b=cast&&bite()===1;
     for(let j=0;j<(soft?1:3);j++){
       const r=(t*.57+j/3)%1;
       oval(x,y,2+r*(b?20:12),1+r*4,'','rgba(224,255,255,'+(1-r)*.9+')',.75)
     }
     if(cast){
       const u=p.x+21,v=p.y-30;
       line(p.x+5,p.y-13,u,v,'#56380f',1.65);line(p.x+5,p.y-13,u,v,'#fdc473',.65);
       line(u,v,x,y-1,'#edfff4ed',.44);
       const k=b?-.5:4+Math.sin(t*4);
       oval(x,y-k,1.5,2.5,b?'#ffee64':'#ea5631','#fffac9',.55);
       if(b){halo(x,y,15,'#fff765ca');d.label?.(c,'收竿！',x,y-15,8,'#fff4aa')}
     }else{
       const leap=Math.sin(2.1*t);
       const fx=x+9*Math.cos(t*2.1),fy=y-2-8*Math.max(0,leap);
       c.save();c.translate(fx,fy);c.rotate(-.52+Math.sin(t*1.9)*.32);
       oval(0,0,5,2.15,'#c9f7f7','#407686');oval(-4.5,.25,1.7,2.5,'#90d9e0','#497987');oval(2.4,-.5,.6,.6,'#194255');c.restore()
     }
   }
   if(near(pier,370)){
     if(!soft||eye){
       halo(1021,810,10,'#ffbc466c');oval(1021,812,3.6,1.8,'#e58227','#a04c29');oval(1021,810,1.1,2.2,'#ffffc0')
     }
     // 灯从桥下浮出，沿河心线向南漂，不会穿过桥面和河岸。
     const lights=eye&&lamps.length===0?[t-(t%18)]:lamps;
     lights.forEach((born,i)=>{
       const age=t-born,Y=856+age*7.2,X=(Y<=912?1077-33*(Y-846)/66:1044-80*(Y-912)/136)-14+Math.sin(age+i*7)*11;
       c.save();c.globalAlpha*=Math.min(1,age*2,Math.max(0,(19-age)*1.5));
       oval(X,Y+3,8,2,'#b1ffff75');halo(X,Y,15,'#ffe669b5');
       for(let k=-1;k<=1;k++)oval(X+3*k,Y+Math.abs(k),3.7,2.1,k?'#ff9b76':'#fff680','#bd523a');
       oval(X,Y-2,1.4,3,'#fffbc7','#ffb435');c.restore()
     });
     if(eye&&!soft)for(let j=0;j<9;j++)oval(992+Math.cos(t*.45+3*j)*42,790+Math.sin(t*.82+2*j)*32,.76,.82,'#fff895')
   }
 }
 function places(){
   return [
     {key:'fruit',title:'集市果摊',at:apples[1],desc:mem.fruit?'苹果已经摆上了西边的长桌。':'果篮摇摇晃晃，小心苹果滚到石路上。'},
     {key:'harvest',title:'北边麦垄',at:{x:319,y:205},desc:mem.harvest?'风车转起来了。':'麦穗在动，野猪刚钻进了田里。'},
     {key:'catch',title:'老桥下游',at:bank,desc:'找个安静的岸边，等浮漂沉下去再收竿。'},
     {key:'lights',title:'南桥',at:pier,desc:'天还亮着，也能把一盏小灯送往下游。'}
   ]
 }
 return {enter,leave,tick,action,draw,tap,kill,places}
}
