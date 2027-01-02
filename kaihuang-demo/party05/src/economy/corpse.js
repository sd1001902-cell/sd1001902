// 团本首领倒下后，要走到尸体边摸一下才开始掷点。开着自动拾取也一样（用户 2027-01-02 定）。
// 掉落在首领倒下那一拍已经写进存档的待分配队列，这里只管掷点窗什么时候打开。没摸就走，回城照旧补发。
khEco.add('corpse',(()=>{
  const REACH=96,STAND=48,NEAR=450,FAR=900,SEARCH=1.3,IDLE=4;
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let scene=null;
  const at=g=>g&&g===G&&scene?.g===g?scene:null;
  function lay(g,q,b){
    const p=g.player;
    if(scene?.g!==g)scene={g,spots:[],job:null,want:null,goal:null,idle:0,x:p.x,y:p.y};
    scene.spots.push({q,b,name:q.title.replace('英雄 · ',''),x:b?b.x:p.x,y:b?b.y:p.y,t:g.t,bag:!b,ready:false,miss:0})
  }
  // 首领倒下那一拍。有东西可摸就不排掷点窗，尾王把场子留着，人还能走动。
  function hold(g,e){
    if(!at(g)?.spots.some(v=>v.q.boss===e.boss))return false;
    if(e.last){
      g.state='play';g.khWon=g.t;
      // 打通以后不再算团灭。还缠着的小怪散去，倒下的队友照旧被扶起来。
      for(const u of g.units)if(u.team===1&&u.alive&&u.combat)mobReset(g,u)
    }
    return true
  }
  const holds=(g,q)=>!!at(g)?.spots.some(v=>v.q===q);
  function release(g,q){
    const s=at(g);
    if(s)s.spots=s.spots.filter(v=>v.q!==q)
  }
  // 打通了没摸就要走，掷点和通关页照样先给。
  function farewell(g){
    if(!at(g)||!g.khWon)return false;
    scene=null;PEND=null;g.state='done';
    showRoll(g.stage.boss,showResult);
    return true
  }
  const staged=g=>!!(g.crownTransfer||g.rideQuest);
  const calm=g=>g.state==='play'&&g.player.alive&&!staged(g)&&!(g.player.swal>0)&&!g.seal&&!raidFighting(g);
  const moving=g=>!!(g.player.moving||g.input.mx||g.input.my);
  // 塌了地、换了区、龙头挂在城外，走不过去的由队友抬到玩家身边。
  function bring(g,v){
    const p=g.player;
    Object.assign(v,{x:p.x,y:p.y,bag:true,lost:false,miss:0});
    // 先往两侧和身后放，脚下那一块会被互动键挡住。
    for(const a of [-.35,PI+.35,-.95,PI+.95,-PI/2,.4,PI-.4,PI/2]){
      const q=khWalk.foot(g,p.x+Math.cos(a)*96,p.y+Math.sin(a)*96);
      if(gap(p,q)>60){v.x=q.x;v.y=q.y;break}
    }
    // 骑士和大家一起掉下去的，尸体就在身边。
    if(v.fell&&v.b){v.b.x=v.x;v.b.y=v.y;v.bag=v.fell=false}
  }
  function settle(g,v){
    const q=khWalk.foot(g,v.x,v.y);
    if(v.bag||v.fell||gap(q,v)>REACH)bring(g,v);else Object.assign(v,q);
    v.ready=g.t
  }
  const nearest=(g,range)=>at(g).spots.filter(v=>v.ready&&gap(g.player,v)<=range).sort((a,b)=>gap(g.player,a)-gap(g.player,b))[0];
  function approach(g,v){
    const s=at(g),p=g.player,d=gap(p,v);
    if(g.ntRoute)ntAtlasStop(g);
    if(g.ydRaid)g.ydPath=g.ydDest=null;
    s.want=v;
    if(d>STAND+14&&!khWalk.go(g,v.x+(p.x-v.x)/d*STAND,v.y+(p.y-v.y)/d*STAND))bring(g,v);
    s.goal=khWalk.goal
  }
  function pursue(g,s){
    const v=s.want,d=gap(g.player,v),goal=khWalk.goal;
    if(!calm(g)||goal&&goal!==s.goal){s.want=null;return}
    if(goal)return;
    if(moving(g)){if(d>REACH)s.want=null;return}
    s.want=null;
    if(d<=REACH)search(g,s,v);
    else if(++v.miss>1)bring(g,v)
  }
  function search(g,s,v){
    const p=g.player;
    if(g.khRide)khDismount(g);
    s.job={v,t:0,x:p.x,y:p.y,rustle:0}
  }
  function rummage(g,s,dt){
    const a=s.job,I=g.input;
    if(!calm(g)||moving(g)||gap(g.player,a)>3||I.press.length||g.player.cast){
      s.job=null;toast('停下了，站住再摸一次','khCorpse');return
    }
    if(a.t>=a.rustle){khEco.get('sound')?.play?.('gather');a.rustle+=.55}
    a.t+=dt;
    if(a.t<SEARCH)return;
    const v=a.v;
    s.job=null;
    sfx('loot');
    ring(v.x,v.y,8,76,.55,'255,214,128',3);
    burst(v.x,v.y,16,FX.low?8:20,'gold',120,4.5,.8,110);
    PEND={corpse:v,t:.5,fn:()=>open(g,v)}
  }
  function open(g,v){
    const list=CH.khLoot,i=list?.indexOf(v.q);
    if(i>0){list.splice(i,1);list.unshift(v.q)}
    showRoll(v.q.boss,()=>{PAUSED=false;ACC=0;uiShow('')})
  }
  function tick(g,dt){
    const s=at(g);
    if(!s||g.state==='ending'){scene=null;return}
    if(g.state!=='play')return;
    const p=g.player,jump=Math.hypot(p.x-s.x,p.y-s.y)>REACH*4;
    s.x=p.x;s.y=p.y;
    s.spots=s.spots.filter(v=>CH.khLoot?.includes(v.q));
    // 尾王那一份分完就算打通，前面漏摸的接在通关页前一起补。
    if(g.khWon&&!PEND&&!s.spots.some(v=>v.q.last)){scene=null;g.state='ending';g.endIn=.4;return}
    for(const v of s.spots){
      if(jump&&gap(p,v)>NEAR)v.lost=true;
      if(v.ready){if(v.lost&&calm(g))bring(g,v)}
      else if(g.rideQuest)v.fell=true;
      else if(g.t-v.t>=1.2&&p.alive&&!staged(g))settle(g,v)
    }
    if(s.job)return rummage(g,s,dt);
    if(s.want)return pursue(g,s);
    // 基础自动时手离开屏幕，几秒后自己走过去摸。
    s.idle=JOY.on||PT.size||moving(g)||PEND||!calm(g)?0:s.idle+dt;
    if(s.idle<IDLE||!khMode(g))return;
    const v=nearest(g,FAR);
    s.idle=0;
    if(v)approach(g,v)
  }
  // 返回 null 表示正忙着摸，这会儿不出别的互动键。
  function offer(g){
    const s=at(g);
    if(!s||!calm(g))return;
    if(s.job||s.want||PEND)return null;
    const v=nearest(g,NEAR);
    return v&&{s:(v.bag?'翻战利品':'摸尸体')+' · '+v.name,fn(){
      if(!holds(g,v.q)||s.job||s.want)return;
      HUD.ctxOn=null;approach(g,v)
    }}
  }
  function tap(g,x,y){
    const s=at(g);
    if(!s||s.job||PEND||!live()||g.state!=='play'||!g.player.alive||staged(g))return false;
    const z=VIEW.z,v=s.spots.find(v=>{
      if(!v.ready)return false;
      const [X,Y]=W2S(v.x,v.y);
      return Math.abs(x-X)<=Math.max(28,38*z)&&y>=Y-Math.max(40,76*z)&&y<=Y+Math.max(20,26*z)
    });
    if(!v)return false;
    if(!calm(g)){toast('先收拾掉身边的敌人','khCorpse');return false}
    sfx('click',.6);
    approach(g,v);
    return true
  }
  function motion(g){
    const a=at(g)?.job;
    if(!a)return null;
    const [x,y]=W2S(a.v.x,a.v.y);
    return {skill:'search',x,y,elapsed:a.t,total:SEARCH}
  }
  // 光柱铺在人物脚下，字和进度条画在人物上面。黑龙的身子会盖住地面，那一道光也放到上面。
  function draw(c,g){if(!g.crownFallen)beams(c,g)}
  function beams(c,g){
    const s=at(g),z=VIEW.z,t=NOW;
    if(!s||staged(g))return;
    for(const v of s.spots){
      if(!v.ready)continue;
      const [x,y]=W2S(v.x,v.y),r=34*z,h=128*z,k=clamp((g.t-v.ready)/.7,0,1),breath=.86+.14*Math.sin(t*2.4);
      if(x<-60||x>LW+60||y<-20||y>LH+h)continue;
      c.save();c.globalAlpha*=k;
      if(v.bag)bundle(c,x,y,z);
      c.lineWidth=2;c.strokeStyle='rgba(255,217,138,.9)';
      c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);c.stroke();
      c.lineWidth=1.2;c.setLineDash([7*z,9*z]);c.lineDashOffset=-t*9;
      c.beginPath();c.ellipse(x,y,r*1.24,r*1.24*KY,0,0,TAU);c.stroke();c.setLineDash([]);
      c.globalCompositeOperation='lighter';
      for(const [w,a] of [[r*.8,.16],[r*.52,.18],[r*.2,.42]]){
        const light=c.createLinearGradient(0,y,0,y-h*k);
        light.addColorStop(0,'rgba(255,206,112,'+a*breath+')');light.addColorStop(.55,'rgba(255,214,138,'+a*.5*breath+')');light.addColorStop(1,'rgba(255,226,170,0)');
        c.fillStyle=light;c.beginPath();
        c.moveTo(x-w,y);c.ellipse(x,y,w,w*KY,0,PI,0,true);c.lineTo(x+w*.72,y-h*k);c.lineTo(x-w*.72,y-h*k);c.fill()
      }
      c.restore();
      LIGHTS.push({x,y:y-10*z,r:74*z,c:'gold',a:.34*k*breath});
      if(Math.random()<FDT*(FX.low?2:7)){
        const a=Math.random()*TAU,d=Math.sqrt(Math.random())*30;
        part({x:v.x+Math.cos(a)*d,y:v.y+Math.sin(a)*d,z:2,vz:26+Math.random()*26,life:1.5,r:2.6,c:'gold'})
      }
    }
  }
  // 队友抬过来的包袱：粗布、皮绳、一角金边。
  function bundle(c,x,y,z){
    c.save();c.translate(x,y);c.scale(z,z);c.lineJoin=c.lineCap='round';c.strokeStyle='#2a1a0e';c.lineWidth=1.8;
    const shape=(d,fill)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}c.stroke(p)};
    c.fillStyle='rgba(20,14,10,.4)';c.beginPath();c.ellipse(0,1,24,9,0,0,TAU);c.fill();
    shape('M-20 -1Q-26 -14 -14 -21Q0 -27 14 -21Q26 -14 20 -1Q0 6 -20 -1Z','#8b5f38');
    shape('M-15 -4Q-18 -13 -9 -17L-5 -4Q-10 -2 -15 -4Z','#a67a4b');
    shape('M-9 -22Q-13 -31 -5 -31L0 -26L6 -32Q14 -30 9 -22Q0 -26 -9 -22Z','#b88a55');
    shape('M-20 -9Q0 -3 20 -9');
    c.strokeStyle='#ffd98a';c.lineWidth=1.6;shape('M-8 -23Q0 -19 8 -23');
    c.restore()
  }
  function note(c,g){
    const s=at(g);
    if(!s||staged(g)||HUD.mapBig)return;
    const z=VIEW.z;
    if(g.crownFallen)beams(c,g);
    for(const v of s.spots){
      if(!v.ready||s.job?.v===v||PEND?.corpse===v)continue;
      const [x,y]=W2S(v.x,v.y),top=y-136*z+Math.sin(NOW*2.4)*2;
      if(x>-40&&x<LW+40&&top>0&&y<LH+40)txt(c,v.bag?'战利品':'摸尸体',x,top,'700 14px '+FONTS,'#ffe3a4','center',3.4)
    }
    if(!s.job)return;
    const [x,y]=W2S(g.player.x,g.player.y),top=Math.max(24,y-Math.max(88,90*z));
    const text='翻找 · '+s.job.v.name,w=Math.max(102,text.length*13+4);
    c.save();c.textBaseline='middle';
    rr(c,x-w/2-7,top-12,w+14,27,5);c.fillStyle='rgba(24,20,17,.92)';c.fill();c.strokeStyle='#8f7443';c.lineWidth=1;c.stroke();
    txt(c,text,x,top-1,'600 13px '+FONTS,'#f8dfae','center');
    c.fillStyle='#4a3d2c';c.fillRect(x-w/2,top+7,w,4);
    c.fillStyle='#ffd27a';c.fillRect(x-w/2,top+7,w*Math.min(1,s.job.t/SEARCH),4);
    c.restore()
  }
  // 小地图上留一个金点，走远了也找得回来。
  function dot(c,g,px,inside){
    for(const v of at(g)?.spots||[]){
      const [x,y]=px(v);
      if(!v.ready||!inside(x,y))continue;
      c.beginPath();c.arc(x,y,3.6,0,TAU);c.fillStyle='#ffd27a';c.fill();c.lineWidth=1.4;c.strokeStyle='#3a2710';c.stroke()
    }
  }
  const spots=g=>at(g)?.spots.slice()||[];
  return {spots,lay,hold,holds,release,farewell,tick,offer,tap,motion,draw,note,dot}
})());
