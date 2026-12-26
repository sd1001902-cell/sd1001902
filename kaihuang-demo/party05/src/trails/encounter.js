// 封印星台的底座与充能、分配、判定、倒计时共用同一份 G.pads。
// 明暗由原版实际技能状态驱动，位置投影与角色共用 W2S。
function twSigil(c,p,t) {
  const [x,y]=W2S(p.x,p.y),z=VIEW.z;
  if(x<-64||x>LW+64||y<-56||y>LH+56)return;
  const on=p.on>0,lit=on?'#ffdf93':'#aa925e',rim=on?'#f7d18d':'#958373';
  c.save();c.translate(x,y);c.scale(z,z*KY);
  const polygon=(points,fill,edge,w=1)=>{
    c.beginPath();points.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  };
  const oct=(r,dy=0)=>Array.from({length:8},(_,i)=>{
    const a=Math.PI/8+i*Math.PI/4;return [r*Math.cos(a),r*Math.sin(a)+dy]
  });
  const start=oct(p.r+5,1),base=oct(p.r+5,10);
  polygon(oct(p.r+9,11),'#11142960');
  polygon(base,'#302d41','#1b1c32',3);
  for(let i=0;i<4;i++)polygon([start[i],start[i+1],base[i+1],base[i]],['#625965','#484054','#332f44','#2e2a3d'][i],'#231c2e',1.6);
  const stone=c.createLinearGradient(-40,-35,24,34);
  stone.addColorStop(0,'#a29581');stone.addColorStop(.55,'#58566a');stone.addColorStop(1,'#393849');
  polygon(start,stone,'#221c2d',2.4);
  polygon(oct(p.r+4),null,rim,2.2);
  polygon(oct(p.r-3),on?'#51474a':'#30334c','#312635',1.5);
  polygon(oct(p.r-5),null,lit,1.2);
  if(on){
    const flare=c.createRadialGradient(0,0,0,0,0,p.r*1.7);
    flare.addColorStop(0,'#fff2ac');flare.addColorStop(.58,'#ffa64391');flare.addColorStop(1,'#ffb95500');
    c.fillStyle=flare;c.globalAlpha=.78+.13*Math.sin(t*6);c.fillRect(-80,-80,160,160);c.globalAlpha=1;
  }
  c.beginPath();c.arc(0,0,16,0,TAU);c.strokeStyle=on?'#ffe9a3':'#766854';c.lineWidth=1.4;c.stroke();
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    polygon([[0,0],[-6,-6],[0,-31]],on?'#fff6bb':'#958063');
    polygon([[0,0],[6,-6],[0,-31]],on?'#fffcd9':'#62585a');
    polygon([[0,0],[10,14],[16,16],[14,10]],on?'#ffdf8a':'#7f6b58');
  }
  polygon([[0,-9],[8,0],[0,9],[-8,0]],on?'#583f33':'#51536b',lit,1.5);
  c.restore()
}
function twEncounterDraw(c,g,t){
  for(const p of g.pads)twSigil(c,p,t);
  const wall=g.tw.wall;
  if(wall)twWallDraw(c,g,wall,t)
}

// 墙用世界坐标定义。n 是从怪群前往出口的方向，t 沿墙面。
// 碰撞、投影和冲锋轨迹都以同一段砖墙为准。
function twRamCrash(g,e,cast){
  const w=g.tw.wall;
  if(!w||w.open||w.id!==e.id)return;
  const dx=dcos(cast.ang),dy=dsin(cast.ang),forward=dx*w.nx+dy*w.ny;
  if(forward<=.001)return;
  const len=((w.x-e.x)*w.nx+(w.y-e.y)*w.ny)/forward;
  if(len<0||len>cast.ab.len)return;
  const side=(e.x+dx*len-w.x)*w.ny-(e.y+dy*len-w.y)*w.nx;
  if(Math.abs(side)<=w.half+cast.ab.w*.5)twBreakWall(g,w,'charge')
}
function twBreakWall(g,w,by){
  if(w.open)return;
  w.open=true;w.by=by;w.broke=g.t;
  ev(g,{k:'twBreach',x:w.x,y:w.y,by})
}
function twRamLure(g,u,foes){
  const w=g.tw.wall;
  if(!w||w.open||u!==g.tank||u.stun>0||u.dash)return false;
  const ram=g.byId[w.id];
  if(!ram?.alive||!ram.combat||ram.bc||ram.twRam.t>3.1)return false;
  // 主动抢到并封和裂墙之间，方向锁定后交还原版的红线躲避。
  const gap=(w.x-ram.x)*w.nx+(w.y-ram.y)*w.ny;
  if(gap<39)return false;
  const side=clamp((ram.x-w.x)*w.ny-(ram.y-w.y)*w.nx, -w.half*.6,w.half*.6);
  const x=w.x-w.nx*30+w.ny*side,y=w.y-w.ny*30-w.nx*side;
  u.target=ram.id;
  const arrived=moveTo(u,x,y,6);
  botAct(g,u,ram,foes,arrived,true);
  return true
}
function twWallDraw(c,g,w,t){
  const [X,Y]=W2S(w.x,w.y),z=VIEW.z;
  if(X<-220||Y<-190||X>LW+220||Y>LH+190)return;
  const open=w.open,age=open?g.t-w.broke:0,ram=g.byId[w.id];
  c.save();c.translate(X,Y);c.scale(z,z);c.lineJoin='round';
  const pt=(h,d,up)=>[h*-w.ny+d*w.nx,(h*w.nx+d*w.ny)*KY-up];
  const poly=(pts,color,line='#272433',width=1.6)=>{
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=line;c.lineWidth=width;c.stroke()
  };
  const block=(a,b,l,h,f,salt)=>{
    const d=-10-f*2,o=12+f*2,colors=['#545164','#615b65','#585664','#474353','#6b6268'];
    const cap=['#858399','#857b83','#90848a','#696679','#827789'];
    const front=colors[salt%5],bright=cap[salt%5],n=1+salt%3;
    const dark=c.createLinearGradient(0,-h,0,-l+6);
    dark.addColorStop(0,front);dark.addColorStop(.68,front);dark.addColorStop(1,'#393844');
    poly([pt(a,d,l),pt(b,d,l),pt(b,d,h-2),pt(b-2,d,h),pt(a+n,d,h),pt(a,d,h-n)],dark);
    poly([pt(a,d,h-n),pt(a+n,d,h),pt(b-2,d,h),pt(b,d,h-2),pt(b,o-3,h),pt(b-3,o,h),pt(a+3,o,h),pt(a,o-3,h)],bright);
    poly([pt(a+1,d,l+2),pt(a+1,d,h-n),pt(a+6,d,h-2),pt(a+3,d,h-6)],'#ffffff1f','#ffffff05',.3);
    poly([pt(a+8,d,h-2),pt(a+5,d,h-4),pt(b-4,d,h-6),pt(b-9,d,h-3)],'#1011282b','#1b192006',.5);
    c.beginPath();c.moveTo(...pt(a+1,d,h-n));c.lineTo(...pt(a+5,d,h));c.lineTo(...pt(b-4,d,h));c.strokeStyle='#b3a49a';c.lineWidth=1.2;c.stroke()
  };
  const a=w.half,b=a*.66;
  c.beginPath();c.ellipse(0,3,a+6,18,Math.atan2(w.nx*KY,-w.ny),0,TAU);c.fillStyle=open?'#12152224':'#10132270';c.fill();
  const post=sign=>{
    const left=sign<0?-a:b,right=sign<0?-b:a,u=(left+right)*.5;
    block(left,right,0,15,1,3);block(left+2,right-2,15,49,0,0);block(left,right,49,58,1,1);
    const metal=(top)=>poly([[left+2,top],[right-2,top],[right-2,top+3],[left+2,top+3]],'#987558','#423338',1.3);
    metal(-39);metal(-14);
    c.save();c.translate(u,-24);
    poly([[-10,0],[0,-11],[10,0],[0,11]],'#be9359','#352834',2);
    poly([[-7,0],[0,-8],[7,0],[0,8]],'#4b3f44','#e7c68c',1.2);
    poly([[-3,0],[0,-5],[3,0],[0,5]],'#62d6e8','#2f6066',1.1);
    c.restore()
  };
  if(open){
    for(let k=0;k<12;k++){
      const tx=(k%2?1:-1)*(b-(k*13%33)),ty=(k*17%31)-14;
      const u=Math.min(1,age*2.4),[x,y]=pt(tx*u,ty+u*13,(1-u)*(k*11%36)+Math.sin(u*PI)*31);
      const r=3+k%5;
      poly([[x-r,y],[x-r*.53,y-r],[x+r*.5,y-r*.7],[x+r,y+r*.4],[x,y+r*.6]],k%2?'#686371':'#7d7479','#332f40',1.1)
    }
    if(age<.52){c.globalAlpha=(1-age/.52)*.75;c.fillStyle='#ffdd89';c.beginPath();c.ellipse(0,-17,b+22,21,0,0,TAU);c.fill()}
  }else{
    const per=b*.5;
    for(let row=0;row<3;row++){
      const dx=row%2?per*.5:0;
      for(let j=0;j<4+(row%2);j++){
        const left=Math.max(-b,-b+per*j-dx),right=Math.min(b,-b+per*(j+1)-dx);
        block(left,right,row*16,row*16+16-(row===2?[2,6,3,0][j]:0),0,row+j+1)
      }
    }
    const flash=c.createRadialGradient(0,-21,0,0,-21,39);
    flash.addColorStop(0,'#ffb4358c');flash.addColorStop(1,'#ffac3500');
    c.fillStyle=flash;c.fillRect(-40,-60,80,80);
    for(const [size,fracture] of [
      [1,[[-2,56],[-7,45],[-5,33],[5,29],[-3,21],[2,14],[1,10],[6,1]]],
      [.65,[[-5,33],[-19,38],[-22,33],[-40,31]]],
      [.52,[[3,26],[18,24],[24,14],[38,9]]],
      [.42,[[-3,21],[-18,17],[-23,7]]]]){
      for(const [width,color] of [[6,'#4a2c25'],[3.4,'#ffb643'],[1.4,'#fff4bb']]){
        c.beginPath();for(const [u,v] of fracture)c.lineTo(...pt(u,-11,v));
        c.lineWidth=width*size;c.strokeStyle=color;c.stroke()
      }
    }
    const msg=w.fuse?'炸药破壁 · '+Math.max(1,Math.ceil(w.fuse-g.t))+'秒':
      ram?.bc?.id==='line'?'红线已锁定 · 横移':ram?.combat&&g.tank===g.player&&!g.auto?'站在并封与裂墙之间':'引并封撞开裂墙';
    txt(c,msg,0,-72,'700 14px '+FONTS,'#ffe2aa','center',3)
  }
  post(-1);post(1);
  c.restore()
}

// 追猎按巢穴本身的椭圆边界绕行。长图中心在尾王处，沿用整张图的边界会把朱厌带回山门。
function twKiteApe(g,e,u){
  const floor=footprints[rooms[3].gate];
  const [px,py]=plane(u),cx=(floor.l+floor.r)*.5,cy=(floor.a+floor.b)*.5;
  const rx=(floor.r-floor.l)*.32,ry=(floor.b-floor.a)*.36;
  const ax=(px-cx)/rx,ay=(py-cy)/ry;
  const theta=ax*ax+ay*ay<.01?Math.atan2((u.y-e.y)*KY/ry,(u.x-e.x)/rx):Math.atan2(ay,ax);
  // 同一次追猎维持绕行方向，防止临近怪物时来回变向。
  if(!e.fix.orbit){
    const test=dir=>unproj(cx+rx*Math.cos(theta+dir*.55),cy+ry*Math.sin(theta+dir*.55));
    e.fix.orbit=dist(test(1),e)>dist(test(-1),e)?1:-1
  }
  const a=theta+e.fix.orbit*.4;
  twMove(g,u,cx+rx*Math.cos(a),cy+ry*Math.sin(a),4);
  return 1
}
function twEncounterSpawn(g,e,zone,pack){
  const q=g.tw;
  if(e.mob==='golem'){
    // 沿用原版星台四枚水晶，让原版 mechTick、mechDuty、drawMech 直接接手。
    const s=DUNGEON.ruins.stages.find(a=>a.boss==='golem');
    g.pads=s.pads.map(([x,y],i)=>({i,x,y,r:38,on:0,dur:1,p:0,need:2,by:0,me:0}));
    g.beam=null
  }
  if(zone===9&&e.mob==='cboar'){
    const line=e.abil.find(a=>a.a.k==='line');
    line.a={...line.a,n:'破壁冲撞',first:3.5,cd:6,len:495,wind:1.5};
    line.t=line.a.first;e.twRam=line;
    e.hp=e.hpMax=Math.round(e.hpMax*2.25);
    // 团灭时保留已经撞开的墙。未撞开的墙重新绑定到本次刷新的并封。
    if(!q.wall?.open)q.wall={...unproj(SX,-4370),nx:0,ny:-1,half:119,pack:e.twIdx,id:e.id,open:false,fuse:0}
  }
  if(zone===10&&pack===1){
    // 较窄的吊桥上排成两列，不让巡逻怪踏出护栏。
    const i=g.units.filter(u=>u!==e&&u.pack===e.pack&&u.twPatrol).length;
    e.twPatrol={...unproj(SX+(i%2?22:-22),-3830+(i<2?-22:22))};
    e.x=e.px=e.hx=e.twPatrol.x;e.y=e.py=e.hy=e.twPatrol.y;
    twClamp(g,e);e.px=e.hx=e.x;e.py=e.hy=e.y
  }
  if(zone===11){
    const rule=KS_RELAY.ruins[q.a-3];
    if(rule?.mob===e.mob){
      if(rule.stop)e.abil=e.abil.filter(t=>t.a.k!==rule.stop&&t.a.eff!==rule.stop);
      if(rule.burst)e.def={...e.def,burst:null}
    }
  }
}
function twEncounterTick(g,dt){
  const w=g.tw.wall;
  for(const e of g.units)if(e.twPatrol&&e.alive&&!e.combat&&!e.reset){
    const p=e.twPatrol;
    const target=p.y+Math.sin((g.t-g.stageT)*.56)*166;
    const dy=clamp(target-e.y,-e.spd*dt,e.spd*dt);
    e.y+=dy;e.face=dy<0?-PI/2:PI/2;e.walk+=Math.abs(dy)*.04;e.moving=true;
    twClamp(g,e)
  }
  if(g.boss?.mob==='golem'&&!g.boss.alive){
    for(const p of g.pads)p.on=p.by=0;
    g.beam=null
  }
  if(!w||w.open)return false;
  // 断壁的背面还没有开放。贴墙走位、翻滚和冲锋统一停在砖墙前。
  const stop=u=>{
    const limit=w.y+11+(u.r||8);
    if(u.y>=limit||Math.abs(u.x-w.x)>w.half+(u.r||8))return;
    u.y=limit;
    twClamp(g,u)
  };
  for(const u of g.units)if(u.alive){stop(u);if(u.pet)stop(u.pet)}
  const boar=g.byId[w.id];
  if(!boar?.alive){
    // 即使集火过快杀死并封，也不让整支队伍被锁在矿道内。
    if(!w.fuse)w.fuse=g.t+6;
    if(g.t>=w.fuse){twBreakWall(g,w,'blast');return false}
    return !g.units.some(a=>a.team===1&&a.alive&&a.twIdx===w.pack)
  }
  return false
}
