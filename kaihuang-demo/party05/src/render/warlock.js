/* ================= 画：术士的异兽、三咒、生魂、抽魂线、合击 =================
   只读 u.wl 和目标身上的减益，不改战斗数据。异兽先烘成小图再贴，场上有多少名术士都共用同一套。
   自己的全画。队友和对手的从简、更淡，省电时队友只留异兽本体。
   合击的走位是画出来的：判定仍在 combat/warlock.js 的原时刻，画面让兽提前起跳，正好在那一刻落到目标身上。 */
const khWlCanvas=(()=>{
  const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=p=>p*p*(3-2*p);
  /* 画稿在哪一组、缩放、脚点、画框（画稿坐标）、待机和走一轮的时长 */
  const KIND={
    qi:   {team:'middle',id:'t_qiongqi',k:.185,cx:1, box:{idle:[-202,-238,404,266],move:[-204,-304,410,332],attack:[-204,-248,432,276]},idle:2.6,step:78,lift:0, sh:19},
    zheng:{team:'land',  id:'zheng',    k:.180,cx:14,box:{idle:[-196,-230,400,256],move:[-196,-230,400,256],attack:[-196,-230,428,256]},idle:1.9,step:66,lift:0, sh:15},
    bi:   {team:'main',  id:'bifang',   k:.165,cx:-8,box:{idle:[-210,-378,424,356],move:[-210,-378,424,356],attack:[-250,-356,484,384]},idle:.78,step:0, lift:15,sh:12}
  };
  const PH={idle:[0,1/6,1/3,.5,2/3,5/6],move:[0,.125,.25,.375,.5,.625,.75,.875],attack:[.2,.42,.56,.62,.7,.8,.92]};
  const FAN={qi:-.35,zheng:1.35,bi:-1.55};
  const GROW=[1,1.15,1.38];                 // 平时、上古凶神、真身
  const tiles=new Map(),odds=new Map(),views=new WeakMap();
  let res=0,left=0,fx=[],struck=new Map(),home=null,last=0;
  let kept={ding:0,guide:0};
  const keep=(kind,until)=>{kept[kind]=until;kept[kind+'0']=G.t};
  function clear(){fx.length=0;struck.clear();kept={ding:0,guide:0}}
  /* ---------- 烘图 ---------- */
  function paintBeast(g,kind,act,i){
    const K=KIND[kind],clip=kind==='bi'&&act==='idle'?'move':act;
    g.lineCap=g.lineJoin='round';
    khBeastArt.draw(g,K,clip,PH[act][i],1);
  }
  /* 进阶样子：紫黑皮毛，外缘烧着一圈赤火，跟赤豹的狰分得开。真身通体赤金，再亮一档 */
  function dress(cv,form,px){
    const w=cv.width,h=cv.height,own=mkCv(w,h),a=own.getContext('2d');
    a.drawImage(cv,0,0);
    a.globalCompositeOperation='color';a.globalAlpha=form===2?.86:.72;
    a.fillStyle=form===2?'#d4481c':'#5b3a9c';a.fillRect(0,0,w,h);
    a.globalAlpha=1;a.globalCompositeOperation=form===2?'overlay':'multiply';
    const s=a.createLinearGradient(0,h*.2,0,h);
    if(form===2){s.addColorStop(0,'#ffd27a');s.addColorStop(1,'#c23a1c')}else{s.addColorStop(0,'#c9b4e8');s.addColorStop(1,'#6a4a86')}
    a.fillStyle=s;a.globalAlpha=form===2?.5:.8;a.fillRect(0,0,w,h);
    a.globalAlpha=1;a.globalCompositeOperation='destination-in';a.drawImage(cv,0,0);
    const rim=mkCv(w,h),r=rim.getContext('2d');
    r.drawImage(cv,0,0);r.globalCompositeOperation='source-in';
    const f=r.createLinearGradient(0,0,0,h);
    if(form===2){f.addColorStop(0,'#fff0a8');f.addColorStop(.5,'#ffb03a');f.addColorStop(1,'#ff5a24')}
    else{f.addColorStop(0,'#ffb45a');f.addColorStop(.5,'#ff5230');f.addColorStop(1,'#a81c30')}
    r.fillStyle=f;r.fillRect(0,0,w,h);
    const out=mkCv(w,h),g=out.getContext('2d'),d=(form===2?2.1:1.35)*px;
    for(let j=0;j<8;j++)g.drawImage(rim,cos(j*.785)*d,sin(j*.785)*d-d*.35);
    g.globalAlpha=.42;for(let j=1;j<(form===2?5:3);j++)g.drawImage(rim,-j*.7*px,-d-j*1.5*px);      // 向上窜的火苗
    g.globalAlpha=1;g.drawImage(own,0,0);
    return out;
  }
  function tile(kind,form,act,i){
    const key=kind+form+act+i,had=tiles.get(key);
    if(had)return had;
    // 一帧最多烘两张，带火边的费一倍。没轮到的先用平时的样子或站姿顶一下
    const cost=form?2:1;
    if(left<cost&&act+i!=='idle0')return form&&tiles.get(kind+0+act+i)||tile(kind,form,'idle',0);
    left-=cost;
    const K=KIND[kind],s=K.k*res*GROW[form],[x,y,w,h]=K.box[act],pad=form?8*res:0;
    let cv=mkCv(w*s+pad*2,h*s+pad*2);const g=cv.getContext('2d');
    g.translate(pad-x*s,pad-y*s);g.scale(s,s);
    paintBeast(g,kind,act,i);
    if(form)cv=dress(cv,form,res);
    const o={cv,x:(x-K.cx)*K.k*GROW[form]-pad/res,y:y*K.k*GROW[form]-pad/res,w:cv.width/res,h:cv.height/res};
    tiles.set(key,o);return o;
  }
  /* 小件：魂影、三咒的印、裂纹。每样只烘一次，画的时候只贴图 */
  function odd(name,w,h,draw){
    let cv=odds.get(name);
    if(!cv){cv=mkCv(w*3,h*3);const g=cv.getContext('2d');g.scale(3,3);g.translate(w/2,h/2);g.lineCap=g.lineJoin='round';draw(g);odds.set(name,cv)}
    return cv;
  }
  const P2=(g,d,f,s,w)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.lineWidth=w||1.4;g.strokeStyle=s;g.stroke(p)}};
  const ghost=()=>odd('ghost',34,40,g=>{
    const m=g.createLinearGradient(0,-16,0,18);m.addColorStop(0,'#ffffff');m.addColorStop(.35,'#d9c6ff');m.addColorStop(.75,'#9a6cf0cc');m.addColorStop(1,'#7a4ce000');
    P2(g,'M0 -16Q11 -16 11 -4Q11 5 8 9Q9 15 5 18Q4 12 1 12Q0 17 -5 19Q-4 12 -8 9Q-11 4 -11 -4Q-11 -16 0 -16Z',m);
    P2(g,'M0 -16Q11 -16 11 -4Q11 3 9 7M0 -16Q-11 -16 -11 -4Q-11 3 -9 7',null,'#f4ecff',1.6);
    P2(g,'M-6 -5Q-3 -8 -1 -4Q-3 -1 -6 -5ZM6 -5Q3 -8 1 -4Q3 -1 6 -5Z','#3a1a6a');P2(g,'M-2 2Q0 0 2 2Q2 7 0 7Q-2 7 -2 2Z','#3a1a6a')});
  const SEALS={
    wl_rot:['#a5e36b',g=>{P2(g,'M0 -7Q6 0 5 4Q4 8 0 8Q-4 8 -5 4Q-6 0 0 -7Z','#a5e36b','#1c2a14',1.6);P2(g,'M-2 3Q-2 6 1 6',null,'#f0ffd8',1.3)}],
    wl_pain:['#ff8a5c',g=>{P2(g,'M0 -9L2.6 -2.4L9 0L2.6 2.4L0 9L-2.6 2.4L-9 0L-2.6 -2.4Z','#ff7a4c','#331210',1.6);P2(g,'M0 -4L1.2 0L0 4L-1.2 0Z','#fff0d0')}],
    wl_soul:['#7fc4ff',g=>{P2(g,'M-8 0Q0 -8 8 0Q0 8 -8 0Z','#8fd0ff','#12243a',1.6);g.beginPath();g.arc(0,0,2.8,0,TAU);g.fillStyle='#173a66';g.fill()}]
  };
  const seal=id=>odd(id,24,24,g=>{g.beginPath();g.arc(0,0,10.4,0,TAU);g.fillStyle='rgba(20,12,32,.86)';g.fill();g.globalAlpha=.4;g.fillStyle=SEALS[id][0];g.fill();g.globalAlpha=1;SEALS[id][1](g)});
  const cracks=()=>odd('crack',200,200,g=>{
    let n=7;const rnd=()=>((n=n*16807%2147483647)&1023)/1023;
    for(let j=0;j<11;j++){
      const a=j/11*TAU+rnd()*.3,len=52+rnd()*42;let x=cos(a)*9,y=sin(a)*9,d='M'+x+' '+y;
      for(let q=1;q<5;q++){const b=a+(rnd()-.5)*.3,r=9+len*q/4;x=cos(b)*r;y=sin(b)*r;d+='L'+x+' '+y}
      P2(g,d,null,'rgba(24,10,8,.88)',5.4-j%3);P2(g,d,null,'rgba(255,150,60,.9)',1.7)
    }
    P2(g,'M-20 -6L-7 -19L12 -16L22 2L9 18L-13 16Z','rgba(255,120,40,.45)','rgba(24,10,8,.8)',3)});
  /* ---------- 每帧取一次的东西 ---------- */
  const form=(G,u,b)=>b.k!=='qi'?0:khBurstKey(G,u)==='wl_king'?2:u.flags?.wl_elder?1:0;
  const mine=(G,u)=>u===G.player,foe=(G,u)=>u.team!==G.player.team||u.side!==undefined&&u.side!==G.player.side;
  const footR=t=>Math.max(t.r+9,t.kind==='boss'?Math.min(khBossWidth(t,1)*.32,t.r*1.9):0);
  const pos=(u,al)=>[lerp(u.px??u.x,u.x,al),lerp(u.py??u.y,u.y,al)];
  /* 号令里这只兽该在哪。返回 [x,y,高度,动作,相位] 或 null */
  const BITE=[.45,.62,.79],SPOT=[[-1,.22],[1,-.12],[-.55,.5],[.92,.32],[-.83,-.22]];
  function staged(G,u,b,al,v){
    const now=G.t+(al-1)*TICK;
    for(const o of u.wl.combo){
      // 共鸣只编排选中的副兽和穷奇，另一只继续自己的动作。
      if(o.echo&&b.k!=='qi'&&WL_ECHO_KEYS[o.echo].k!==b.k)continue;
      const t=G.byId[o.tid];if(!t)continue;
      const T=o.t+(al-1)*TICK,[tx,ty]=pos(t,al),R=t.r+16;
      if(b.k==='bi'&&T<.62){
        // 从高处俯冲，擦着目标掠过去，再拉起来
        if(v.o!==o){v.o=o;v.fx=v.x??b.x;v.fy=v.y??b.y;v.side=v.fx<=tx?1:-1}
        const p=T/.15;
        if(p<1){const e=p*p;return [lerp(v.fx,tx,e),lerp(v.fy,ty,e),lerp(58,8,e),'attack',.5+.1*p,v.side]}
        const e=(T-.15)/.47;return [tx+v.side*(R+92)*ease(cl(e)),ty-20*e,8+52*ease(cl(e)),'move',null,v.side];
      }
      if(b.k==='zheng'){
        const beats=o.echo?WL_ECHO_BITES:BITE,last=beats.length-1,span=o.echo?.13:.15;
        const n=o.row.filter(r=>r[0]==='zheng').length;
        const at=i=>[tx+SPOT[i][0]*R*v.side,ty+SPOT[i][1]*R];
        if(v.o!==o){v.o=o;v.fx=v.x??b.x;v.fy=v.y??b.y;v.side=v.fx<=tx?1:-1}
        if(n){
          const i=beats.length-n,h=beats[i],p=cl((T-h+span)/span);
          if(!i&&p<=0)return null;
          const a=i?at(i-1):[v.fx,v.fy],z=at(i),e=p*p*(3-2*p);
          return [lerp(a[0],z[0],e),lerp(a[1],z[1],e),sin(p*Math.PI)*22,'attack',.42+.2*p,z[0]<tx?1:-1];
        }
        if(T<beats[last]+.19){const a=at(last);return [a[0],a[1],0,'attack',.62+.36*cl((T-beats[last])/.19),a[0]<tx?1:-1]}
      }
      if(b.k==='qi'){
        const q=o.row.find(r=>r[0]==='qi');if(!q)continue;
        const h=q[1],p=(T-h+.40)/.40;if(p<=0)continue;
        if(v.o!==o){v.o=o;v.fx=v.x??b.x;v.fy=v.y??b.y;v.side=v.fx<=tx?1:-1}
        const e=ease(cl(p)),lx=tx-v.side*(t.r+12),ly=ty+8;
        v.land=[lx,ly,now+.30];
        return [lerp(v.fx,lx,e),lerp(v.fy,ly,e),(o.all?92:52)*sin(Math.PI*Math.pow(cl(p),1.5)),'attack',.2+.36*p,v.side];
      }
    }
    if(v.land&&now<v.land[2])return [v.land[0],v.land[1],0,'attack',.62+.3*cl(1-(v.land[2]-now)/.3),v.side];
    return null;
  }
  function actor(c,G,row,al,Z,t){
    if(row.w)return wisp(c,row,Z,t);
    const {u,b}=row,own=mine(G,u),K=KIND[b.k],f=form(G,u,b),v=row.v,low=FX.low;
    let {x,y,z,act,ph}=row;
    const dir=row.dir,[X,Y]=W2S(x,y),s=Z*(own?1:.92),air=K.lift+(b.k==='bi'?sin(t*3+u.id)*2.5:0)+z;
    const life=b.left>0&&b.left<1.6?.55+.45*sin(b.left*14):1,age=G.t-b.born,pop=b.born&&age<.3?.55+.45*ease(cl(age/.3)):1;
    // 影子离地越高越小
    const sr=K.sh*s*GROW[f]*(1-cl(air/170,0,.5));
    c.fillStyle='rgba(0,0,0,'+(.36-.14*cl(air/90))+')';c.beginPath();c.ellipse(X,Y+1,sr,sr*KY,0,0,TAU);c.fill();
    if(!rqQuiet(G)&&(own||foe(G,u))){
      c.strokeStyle=foe(G,u)?'rgba(255,110,70,.7)':f===2?'rgba(255,190,80,.85)':b.k==='qi'?'rgba(214,170,110,.62)':'rgba(214,170,110,.36)';
      c.lineWidth=1.3;c.beginPath();c.ellipse(X,Y,(b.k==='qi'?13:10)*s*GROW[f],(b.k==='qi'?13:10)*s*GROW[f]*KY,0,0,TAU);c.stroke()
    }
    const P=PH[act],i=act==='attack'?nearest(P,ph):Math.floor(((ph%1)+1)%1*P.length)%P.length,q=tile(b.k,f,act,i);
    if(f===2){
      if(own||!low)LIGHTS.push({x:X,y:Y-(26+air)*s,r:(own?74:46)*s,c:'fire',a:(own?.5:.24)+.08*sin(t*9)});
      if(own&&!low&&Math.random()<.28)part({x:x+(Math.random()-.5)*46,y:y+2,z:8+air+Math.random()*26,vz:44,life:.6,r:2.6,c:Math.random()<.5?'gold':'fire'});
    }
    c.save();c.globalAlpha*=(own||foe(G,u)?1:.74)*life;
    c.translate(X,Y-air*s);c.scale(dir*s*pop,s*pop*(age<.3&&b.born?1.12:1));
    c.drawImage(q.cv,q.x,q.y,q.w,q.h);
    c.restore();
  }
  function nearest(P,ph){let i=0;while(i<P.length-1&&Math.abs(P[i+1]-ph)<=Math.abs(P[i]-ph))i++;return i}
  /* 生魂：绕着目标转，转到身后时被身子挡住 */
  function wisp(c,o,Z,t){
    const [X,Y]=W2S(o.x,o.y),s=Z*o.s*(o.age<.35?.4+.6*ease(cl(o.age/.35)):1);
    c.save();c.globalAlpha*=o.a;c.translate(X,Y-o.z*Z);c.scale(o.dir*s,s);c.rotate(.12*sin(t*3+o.i));
    c.drawImage(ghost(),-17,-20,34,40);c.restore();
    if(o.own&&!FX.low)LIGHTS.push({x:X,y:Y-o.z*Z,r:22*Z,c:'violet',a:.42*o.a});
  }
  /* 把异兽和魂影排进这一帧的远近次序 */
  function list(G,rows,al,vis){
    const want=FX.low?1.5:2.4;
    if(want!==res){tiles.clear();res=want}
    if(home!==G){home=G;clear()}
    left=2;const t=G.t+(al-1)*TICK,low=FX.low,dt=cl(t-last,0,.1);last=t;
    for(const u of G.units){
      if(u.wl?.beasts.length&&u.alive)for(const b of u.wl.beasts){
        let v=views.get(b);if(!v)views.set(b,v={ox:0,oy:0,oz:0,dir:cos(b.face)>=0?1:-1});
        const [bx,by]=pos(b,al),q=staged(G,u,b,al,v);
        let x,y,z,act,ph;
        if(q){
          [x,y,z,act,ph]=q;v.ox=x-bx;v.oy=y-by;v.oz=z;v.dir=q[5];v.on=true;
          if(ph==null)ph=t/.42
        }else{
          // 号令打完，从停下的地方跑回自己的位置
          const k=v.on?Math.exp(-9*dt):0;v.ox*=k;v.oy*=k;v.oz*=k;
          const far=Math.hypot(v.ox,v.oy);if(far<1.5&&v.oz<1)v.on=false;
          const L=b.leap,at=b.actT+(al-1)*TICK,co=cos(b.face);
          // 三只兽判定上都从主人那一侧贴近，画的时候绕着目标散开，不叠成一团
          const q=b.tid&&G.byId[b.tid],near=q?.alive?pos(q,al):null,rx=near?bx-near[0]:0,ry=near?by-near[1]:0;
          const want=near?cl((q.r+120-Math.hypot(rx,ry))/70):0;v.w=lerp(v.w||0,want,cl(7*dt));
          x=bx+v.ox;y=by+v.oy;
          if(near&&v.w>.02){const a=(FAN[b.k]+(mine(G,u)?0:(u.id*.9%1.3)-.65))*v.w,n=cos(a),m=sin(a);x+=rx*n-ry*m-rx;y+=rx*m+ry*n-ry}z=v.oz+(L?sin(Math.PI*cl(L.t/L.d))*(b.k==='qi'?26:b.k==='bi'?-8:14):0);
          const look=near&&v.w>.5?near[0]-x:co*60;if(Math.abs(look)>7)v.dir=look>0?1:-1;
          if(b.act==='atk'&&at<.42){act='attack';ph=.54+.42*at/.42}
          else if(b.mv||far>6){act='move';ph=b.k==='bi'?t/.5:(b.walk/.11+far)/KIND[b.k].step}
          else{act='idle';ph=t/KIND[b.k].idle+u.id*.37}
        }
        v.x=x;v.y=y;
        if(!vis(x,y,110))continue;
        rows.push([y,66,{u,b,v,x,y,z,act,ph,dir:v.dir}])
      }
      if(u.alive)for(const h of u.buffs||[])if(h.id==='wl_husk'&&h.t>0){
        const own=h.by===G.player.id;if(!own&&low)continue;
        const [x,y]=pos(u,al),R=footR(u)+(u.kind==='boss'?20:14),H=u.kind==='boss'?Math.min(74,utop(u)*.42):utop(u)*.55,n=h.ends.length;
        if(!vis(x,y,150))continue;
        h.ends.forEach((end,i)=>{
          const rest=end-t;if(rest<=0)return;
          const a=t*1.25+i/n*TAU+h.by*1.7,age=(h.dur||8)-rest;
          rows.push([y+sin(a)*R*.62,66,{w:1,own,i,x:x+cos(a)*R,y:y+sin(a)*R*.62,z:H+5*sin(t*2.4+i*2),dir:sin(a)>0?-1:1,s:own?.86:.6,a:(own?.94:.34)*cl(rest/.6),age}])
        })
      }
    }
  }
  /* ---------- 地上：三咒的印、裂纹 ---------- */
  function ground(c,G,al,Z,t){
    for(const f of fx)if(f.k==='crack'){
      const p=(G.t-f.t0)/f.life;if(p<0||p>=1)continue;
      const [X,Y]=W2S(f.x,f.y),r=f.r*Z*(.6+.4*ease(cl(p*6)));
      c.save();c.globalAlpha*=f.a*(1-p*p);c.translate(X,Y);c.scale(1,KY);c.drawImage(cracks(),-r,-r,r*2,r*2);c.restore()
    }
    // 橙装留在脚下的两样：鼎影和引路灯（render/orange-warlock.js）
    const P=G.player,now=G.t+(al-1)*TICK;
    if(!P.alive||P.swal||rqQuiet(G))return;
    const [px,py]=pos(P,al),[X,Y]=W2S(px,py);
    if(kept.ding>now){// 触发时压下来、亮一下，之后只留一道淡影
      const f=cl((kept.ding-now)*2),k=cl((now-kept.ding0)/.45),q=1-(1-k)**3;
      khOrRing(c,X,Y,34*Z,1.5*Z,'#ffce7a',.4*f);khOrStamp(c,'wlDing',X,Y-(8+40*(1-q))*Z,Z*(1.3-.28*q),(.9-.52*q+.05*sin(t*3))*f,0,1,.72)}
    if(kept.guide>now){
      const f=cl((kept.guide-now)*2),face=Math.cos(P.face)>=0?1:-1;
      for(const j of [-1,1]){const x=X+(face*6+j*38)*Z,y=Y+(j*face>0?5:1)*Z-(8+2.5*sin(t*2.6+j))*Z;khOrStamp(c,'wlGuide',x,y,Z*.62,.95*f,.06*sin(t*2.1+j));if(!FX.low)LIGHTS.push({x,y,r:24*Z,c:'green',a:.34*f})}
    }
  }
  /* 三咒的印贴在怪脚边的一圈上，不挡身子。首领脚下人多，三枚靠左前方排开。旁边的怪只留三个小点 */
  function marks(c,G,al,Z,t){
    const P=G.player,low=FX.low;
    if(!P.wl||P.wl.ti||rqQuiet(G))return;
    const fast=khBurstKey(G,P)==='wl_frenzy';
    for(const u of G.units){
      if(!u.alive||u.team===P.team&&!foe(G,u))continue;
      let on=null;for(const b of u.buffs||[])if(b.by===P.id&&SEALS[b.id]&&b.t>0)(on||(on={}))[b.id]=b;
      if(!on)continue;
      const [x,y]=pos(u,al),[X,Y]=W2S(x,y),R=footR(u)*Z,main=u.id===P.target;
      if(X<-60||X>LW+60||Y<-40||Y>LH+60)continue;
      if(fast){
        c.save();c.strokeStyle='rgba(238,120,255,'+(.55+.3*sin(t*16))+')';c.lineWidth=main?2.4:1.4;c.setLineDash([3*Z,7*Z]);c.lineDashOffset=-t*60;
        c.beginPath();c.ellipse(X,Y,R+5*Z,(R+5*Z)*KY,0,0,TAU);c.stroke();c.restore()
      }
      let i=0;
      for(const id in SEALS){
        const b=on[id],a=main&&u.kind==='boss'?3.42-.36*i++:2.42-.85*i++;if(!b)continue;
        const sx=X+cos(a)*(R+7*Z),sy=Y+sin(a)*(R+7*Z)*KY;
        if(!main){c.globalAlpha=.85;c.fillStyle=SEALS[id][0];c.beginPath();c.arc(sx,sy,2.5*Z,0,TAU);c.fill();c.globalAlpha=1;continue}
        const s=(id==='wl_pain'?8.6+.3*(b.g||0):9.4)*Z*(fast?1.08+.1*sin(t*18+i):1);
        c.globalAlpha=b.t<3?.6+.4*sin(t*9):.96;c.drawImage(seal(id),sx-s,sy-s,s*2,s*2);c.globalAlpha=1;
        {c.strokeStyle=SEALS[id][0];c.lineWidth=1.9;c.beginPath();c.arc(sx,sy,s*.95,-Math.PI/2,-Math.PI/2+TAU*cl(b.t/(b.dur||12)));c.stroke()}
      }
    }
  }
  /* ---------- 盖在人上面的：魂线、爪痕、俯冲的火、剥出来的魂 ---------- */
  function thread(c,G,u,t,al,Z,time){
    const own=mine(G,u);if(!own&&FX.low)return;
    const A=khFxAnchor(t,al),B=khFxAnchor(u,al,38,true),[x0,y0]=W2S(A[0],A[1]),[x1,y1]=W2S(B[0],B[1]);
    const a=[x0,y0-A[2]*Z],b=[x1,y1-B[2]*Z],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
    const at=(p,k)=>{const w=sin(p*9-time*7+k)*5.5*Z*sin(p*Math.PI)-16*Z*sin(p*Math.PI)*(ny>0?-1:1)*Math.abs(ny);return [a[0]+dx*p+nx*w,a[1]+dy*p+ny*w]};
    const line=(k,w,col)=>{c.strokeStyle=col;c.lineWidth=w*Z;c.beginPath();c.moveTo(a[0],a[1]);for(let i=1;i<=9;i++)c.lineTo(...at(i/9,k));c.stroke()};
    c.save();c.lineCap=c.lineJoin='round';
    if(own){line(0,5.5,'rgba(120,60,220,.34)');line(0,2.1,'rgba(206,170,255,.92)');if(!FX.low)line(2.4,1.3,'rgba(130,255,190,.6)')}
    else line(0,1.5,'rgba(170,130,235,.32)');
    const n=own?FX.low?2:4:1,im=ghost();
    for(let i=0;i<n;i++){
      const p=(time*.95+i/n)%1,[x,y]=at(p,0),s=(own?.42:.28)*Z*(1-.35*p);
      c.globalAlpha=(own?.95:.4)*sin(Math.PI*cl(p*1.1));c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx)-Math.PI/2);c.drawImage(im,-17*s,-20*s,34*s,40*s);c.restore()
    }
    c.restore()
  }
  function front(c,G,al,Z,t){
    marks(c,G,al,Z,t);
    for(const u of G.units)if(u.wl&&u.alive&&u.cast?.chan){const q=G.byId[u.cast.tid];if(q?.alive)thread(c,G,u,q,al,Z,t)}
    for(let i=fx.length-1;i>=0;i--){
      const f=fx[i],p=(G.t-f.t0)/f.life;
      if(p>=1){fx.splice(i,1);continue}
      if(p<0||f.k==='crack')continue;
      const u=f.t&&G.byId[f.t];let x=f.x,y=f.y;if(u){[x,y]=pos(u,al)}
      const [X,Y0]=W2S(x,y),Y=Y0-(f.z||0)*Z;
      c.save();c.globalAlpha*=f.a;c.lineCap='round';
      if(f.k==='claw'){
        // 一口三道爪痕，三口的角度各不相同
        const e=ease(cl(p*2.4)),fade=1-cl((p-.45)/.55);
        c.translate(X,Y);c.rotate(f.r);c.scale(Z*f.s,Z*f.s);c.globalAlpha*=fade;
        for(let j=-1;j<2;j++){
          const L=34-6*Math.abs(j),o=j*11,q=-L+2*L*e;
          c.fillStyle='#ff5a2c';c.beginPath();c.moveTo(-L,o-7);c.quadraticCurveTo(0,o-13,q,o);c.quadraticCurveTo(0,o-1,-L,o-7);c.fill();
          c.fillStyle='#fff2d4';c.beginPath();c.moveTo(-L*.8,o-7);c.quadraticCurveTo(0,o-10.5,q*.92,o-1);c.quadraticCurveTo(0,o-4,-L*.8,o-7);c.fill()
        }
      }else if(f.k==='sweep'){
        // 毕方掠过的一道火
        const e=ease(cl(p*2.2)),fade=1-p,w=f.s*Z;
        c.translate(X,Y);c.scale(f.r,1);c.globalAlpha*=fade;
        const g=c.createLinearGradient(-70*w,0,70*w,0);g.addColorStop(0,'rgba(255,80,30,0)');g.addColorStop(.45,'rgba(255,120,40,.95)');g.addColorStop(1,'rgba(255,236,150,.95)');
        c.fillStyle=g;c.beginPath();c.moveTo(-86*w,-46*w);c.quadraticCurveTo(-10*w,2*w,(-20+100*e)*w,-18*w);c.quadraticCurveTo(-4*w,26*w,-86*w,-46*w);c.fill();
      }else if(f.k==='slam'){
        const e=1-(1-p)*(1-p),r=f.r*Z*e;
        c.strokeStyle='rgba(255,226,150,'+(1-p)+')';c.lineWidth=(f.s>1?9:6)*Z*(1-p*.7);c.beginPath();c.ellipse(X,Y0,r,r*KY,0,0,TAU);c.stroke();
        if(p<.55){
          // 地皮被砸得翘起来一圈
          const k=sin(Math.PI*cl(p/.55)),n=FX.low?5:9;
          for(let j=0;j<n;j++){
            const q=j/n*TAU+.4,rr=(22+f.s*16+(j%3)*7)*Z,bx=X+cos(q)*rr,by=Y0+sin(q)*rr*KY,h=(13+(j*5)%9)*f.s*Z*k,w=4.6*f.s*Z;
            c.fillStyle='#3a2430';c.beginPath();c.moveTo(bx-w,by);c.lineTo(bx+cos(q)*h*.5,by-h);c.lineTo(bx+w,by);c.fill();
            c.fillStyle='#ffb04a';c.beginPath();c.moveTo(bx-w*.2,by);c.lineTo(bx+cos(q)*h*.5,by-h);c.lineTo(bx+w,by);c.fill()
          }
          LIGHTS.push({x:X,y:Y0-14*Z,r:(60+50*f.s)*Z,c:'fire',a:.8*(1-p/.55)*f.a})
        }
      }else if(f.k==='peel'){
        // 魂从身子里被拽出来，往上一提再归到绕行的位置
        const e=ease(cl(p)),s=(1.5-.6*e)*Z*(f.s||1);
        c.globalAlpha*=1-e*.75;c.translate(X+f.r*22*e*Z,Y-30*e*Z);c.scale(s*(.6+.4*e),s*(1.5-.5*e));c.drawImage(ghost(),-17,-20,34,40)
      }else if(f.k==='cry'){
        // 夜哭：一张哭脸从身上冲出来，两圈声浪推开
        const e=1-(1-p)**3,fade=1-cl((p-.5)/.5),k=(1+.9*e)*Z*f.s;
        c.translate(X,Y-10*e*Z);c.globalAlpha*=fade;
        c.strokeStyle='#c9ff8e';for(let j=0;j<2;j++){const r=(16+44*cl(e-j*.22))*Z*f.s;c.lineWidth=(3.4-2*p)*Z;for(const d of [0,Math.PI]){c.beginPath();c.arc(0,0,r,d-.62,d+.62);c.stroke()}}
        c.scale(k,k);c.drawImage(ghost(),-17,-20,34,40);
        c.fillStyle='#1d3a10';for(const d of [-1,1]){c.beginPath();c.ellipse(d*4.4,-6,2.4,3.4,0,0,TAU);c.fill()}
        c.beginPath();c.ellipse(0,3,2.8,2+4*sin(Math.PI*cl(p*1.4)),0,0,TAU);c.fill();
      }else if(f.k==='agony'){
        // 痛极：憋满的疼痛从里往外炸开一圈尖刺
        const e=1-(1-cl(p*1.7))**3,fade=1-cl((p-.4)/.6),n=FX.low?6:10;
        c.translate(X,Y);c.scale(Z*f.s,Z*f.s);c.globalAlpha*=fade;
        for(let j=0;j<n;j++){
          const q=j/n*TAU+.3,L=(30+(j*7%5)*7)*e,i0=8+20*p,w=5.5*(1-p*.6);
          c.save();c.rotate(q);
          c.fillStyle='#ff6a34';c.beginPath();c.moveTo(i0,-w);c.lineTo(i0+L,0);c.lineTo(i0,w);c.closePath();c.fill();
          c.fillStyle='#fff0c8';c.beginPath();c.moveTo(i0,-w*.42);c.lineTo(i0+L*.72,0);c.lineTo(i0,w*.42);c.closePath();c.fill();
          c.restore()
        }
        LIGHTS.push({x:X,y:Y,r:70*f.s*Z,c:'fire',a:.8*fade*f.a});
      }else if(f.k==='gulp'){
        // 吞魂：三道魂绕着往里收，撞在一起亮一下
        const e=ease(cl(p/.55)),out=cl((p-.55)/.45);
        c.translate(X,Y);
        if(p<.6)for(let j=0;j<3;j++){
          const q=j/3*TAU+e*3.6,r=(46*(1-e)+4)*Z*f.s,k=(1.15-.35*e)*Z*f.s;
          c.save();c.translate(cos(q)*r,sin(q)*r*.72);c.rotate(q+Math.PI/2);c.scale(k,k);c.drawImage(ghost(),-17,-20,34,40);c.restore()
        }
        if(out>0){
          c.globalAlpha*=1-out;const r=(14+46*out)*Z*f.s;
          c.fillStyle='rgba(214,238,255,.85)';c.beginPath();c.arc(0,0,(20*(1-out)+4)*Z*f.s,0,TAU);c.fill();
          c.strokeStyle='#8fd0ff';c.lineWidth=(6-4*out)*Z;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
          c.strokeStyle='#c9a6ff';c.lineWidth=2.4*Z;c.beginPath();c.arc(0,0,r*.68,0,TAU);c.stroke()
        }
        LIGHTS.push({x:X,y:Y,r:76*f.s*Z,c:'ice',a:.7*(1-out)*f.a});
      }else if(f.k==='mark'){
        // 号令的兽首印压在目标头上
        const e=cl(p*5),k=1.5-.5*ease(e);c.globalAlpha*=e*(1-cl((p-.6)/.4));c.translate(X,Y);c.scale(k*Z*1.1,k*Z*1.1);
        c.drawImage(crest(),-22,-22,44,44)
      }
      c.restore()
    }
  }
  const crest=()=>odd('crest',44,44,g=>{
    P2(g,'M-19 -14L-9 -11L0 -17L9 -11L19 -14L15 0L10 8L4 9L0 17L-4 9L-10 8L-15 0Z','rgba(44,14,10,.8)','#ffcf7a',2.2);
    P2(g,'M-11 -4L-3 0L-9 2ZM11 -4L3 0L9 2Z','#ffe9b0');P2(g,'M-5 7L-3 13L-1 7M5 7L3 13L1 7',null,'#ffe9b0',1.8)});
  /* ---------- 事件 ---------- */
  const add=o=>{if(fx.length<(FX.low?14:40))fx.push(Object.assign({t0:G.t,a:1,s:1,r:0},o))};
  const T_COL={wl_rot:'165,227,107',wl_pain:'255,138,92',wl_soul:'127,196,255',wl_hush:'181,140,240'};
  /* 技能出手。返回 true 表示已经画过 */
  function cast(G,u,t,id,own,v){
    if(!id.startsWith('wl_'))return false;
    const quiet=!own&&FX.low;
    if(T_COL[id]){
      if(t&&!quiet){beam(khFxLink(u,true,38),khFxLink(t),T_COL[id],own?.24:.14);if(own)burst(...khFxAnchor(t),6,id==='wl_rot'?'green':id==='wl_pain'?'fire':id==='wl_soul'?'ice':'violet',70,4,.34,20)}
      sfx(id==='wl_rot'?'poison':id==='wl_pain'?'fire':id==='wl_soul'?'ice':'intr',v*(id==='wl_hush'?.6:.55));
    }else if(id==='wl_shell'){sfx('shield',v);if(!quiet)ring(u.x,u.y,44,20,.32,'159,214,255',3)}
    else if(id==='wl_lamp'){sfx('holy',v*.7);if(own)ring(u.x,u.y,20,150,.6,'150,240,190',3)}
    else if(id==='wl_plague'){sfx('poison',v);sfx('blink',v*.4)}
    else if(id==='wl_order'){sfx('roar',v*.45)}
    else if(id==='wl_pounce'){sfx('growl',v*.7)}
    else if(id==='wl_zheng'){sfx('growl',v*.6)}
    else if(id==='wl_bifang'){sfx('fire',v*.9)}
    return true;
  }
  /* 异兽打中的一下。三兽合击在这里分出三段样子 */
  function strike(G,e,t){
    const [tag,k]=e.wl.split(':');if(tag!=='order')return;
    const u=G.byId[e.s],now=G.t,key=e.s+k,was=struck.get(key);
    if(!u||was&&now-was.t<.1)return;                 // 一口溅到好几只，只画一次
    const own=mine(G,u),n=was&&now-was.t<.3?was.n+1:0,a=own||foe(G,u)?1:.42,z=uz(t),big=t.kind==='boss'?1.25:1;
    struck.set(key,{t:now,n});
    if(!own&&FX.low)return;
    const side=u.x<=t.x?1:-1,v=own?1:.22;
    if(k==='bi'){
      add({k:'sweep',t:t.id,z:z,r:side,life:.42,a,s:big});sfx('fireHit',v);
      if(own){ring(t.x,t.y,14,KH_WL.bi.r,.34,'255,140,60',5);burst(t.x,t.y,z,14,'fire',170,7,.45,60)}
    }else if(k==='zheng'){
      add({k:'claw',t:t.id,z:z,r:[-.62,.7,-.08][n%3],life:.26,a,s:big*(1+.12*n)});sfx('swing',v*.8);sfx('hit',v);
      if(own){burst(t.x,t.y,z,5,'gold',130,3.5,.26,0);FX.shake=Math.max(FX.shake,1.6)}
    }
  }
  function event(G,e){
    const u=G.byId[e.u];if(!u)return;
    const own=mine(G,u),t=G.byId[e.t],v=own?1:.25,quiet=!own&&FX.low,a=own||foe(G,u)?1:.4;
    switch(e.k){
      case 'wlPeel':{
        if(!t||quiet)break;
        add({k:'peel',t:t.id,z:uz(t),r:e.n%2?1:-1,life:.5,a,s:t.kind==='boss'?1.2:.9});
        if(own){
          burst(...khFxAnchor(t),e.full?14:9,'violet',120,6,.45,50);ring(t.x,t.y,10,footR(t)+26,.34,'190,150,255',4);
          sfx('blink',.55);sfx('holy',.35);
        }
      } break;
      // 三咒成环：亮着的键按下去。三种各有一个样子，一眼分得出按中了哪个
      case 'wlReap':{
        if(!t||quiet)break;
        const z=uz(t),s=t.kind==='boss'?1.35:1,R=footR(t);
        if(e.id==='wl_rot'){
          add({k:'cry',t:t.id,z,life:.6,a,s});sfx('swing',v*.5);
          if(own){burst(...khFxAnchor(t),14,'green',150,6,.45,40);ring(t.x,t.y,10,R+24,.3,'165,227,107',4);FX.shake=Math.max(FX.shake,1.8)}
        }else if(e.id==='wl_pain'){
          add({k:'agony',t:t.id,z,life:.5,a,s});sfx('fireHit',v);
          if(own){burst(...khFxAnchor(t),20,'fire',190,7,.5,60);ring(t.x,t.y,12,R+40,.34,'255,138,92',6);FX.shake=Math.max(FX.shake,3)}
        }else if(e.id==='wl_soul'){
          add({k:'gulp',t:t.id,z,life:.62,a,s});sfx('blink',v*.6);sfx('smash',v*.6);
          if(own){burst(...khFxAnchor(t),22,'ice',210,7,.55,60);ring(t.x,t.y,R+58,10,.3,'127,196,255',5);ring(t.x,t.y,12,R+62,.46,'190,150,255',6);FX.shake=Math.max(FX.shake,4)}
        }else{
          beam(khFxLink(t),khFxLink(u,true,38),'190,150,255',own?.5:.2);sfx('blink',v*.5);
          if(own)ring(u.x,u.y,64,16,.4,'190,150,255',5);
        }
      } break;
      case 'wlRip':{
        if(!t||quiet||!own)break;
        for(const [r,c] of [[14,'165,227,107'],[24,'255,138,92'],[34,'127,196,255']])ring(t.x,t.y,8,footR(t)+r,.3,c,3);
        burst(...khFxAnchor(t),FX.low?3:7,'violet',120,5,.35,30);
      } break;
      case 'wlCarry':{
        if(!t||quiet)break;
        const q=G.byId[e.from];sfx('poison',v*.7);sfx('blink',v*.5);
        if(q)for(const c of own?['165,227,107','255,138,92','127,196,255']:['143,220,106'])beam(khFxLink(q),khFxLink(t),c,own?.42:.2);
        if(own){ring(t.x,t.y,46,footR(t),.34,'143,220,106',4);burst(...khFxAnchor(t),10,'green',90,5,.4,30)}
      } break;
      case 'wlSpread':{
        if(!t||quiet)break;
        if(own)ring(t.x,t.y,14,KH_WL.spread.r*.8,.4,'143,220,106',4);
        e.ids.forEach((id,i)=>{
          const q=G.byId[id];if(!q)return;
          beam(khFxLink(t),khFxLink(q),i%2?'190,140,255':'143,220,106',own?.42:.2);
          if(own)burst(...khFxAnchor(q),FX.low?2:5,i%2?'violet':'green',70,4.5,.45,30)
        });
        sfx('poison',v)
      } break;
      case 'wlSummon':{
        if(quiet)break;
        const fire=e.b==='bi';
        ring(e.x,e.y,4,own?36:22,.36,fire?'255,140,60':'255,120,80',own?4:2);
        if(own)burst(e.x,e.y,fire?26:10,12,fire?'fire':'red',110,5,.45,60);
        sfx(fire?'fire':'growl',v*.7)
      } break;
      case 'wlGone':
        if(!quiet)burst(e.x,e.y,e.b==='bi'?30:14,own?8:3,e.b==='bi'?'fire':'violet',60,4,.5,40);break;
      case 'wlOrder':
        if(!quiet&&t)add({k:'mark',t:t.id,z:t.kind==='boss'?uz(t)+24:Math.min(utop(t)+30,130),life:e.all?1.15:.5,a:own?.95:.3});
        if(own)ring(u.x,u.y,12,60,.36,'255,196,107',4);break;
      case 'wlSlam':{
        if(quiet)break;
        const all=e.all||e.rush,r=e.echo==='wl_bifang'?KH_WL.echo.r:e.quake?KH_WL.order.r:all?96:56;
        add({k:'slam',x:e.x,y:e.y,r,life:all?.46:.34,a,s:all?1.3:.8});
        if(all||own)add({k:'crack',x:e.x,y:e.y,r:e.quake?92:all?72:44,life:all?1.5:.8,a:own?.9:.35});
        if(e.quake&&own)add({k:'slam',t0:G.t+.13,x:e.x,y:e.y,r:r*1.12,life:.5,s:1.1});
        if(own){
          burst(e.x,e.y,6,all?20:8,'fire',all?220:130,all?7:4.5,.55,110);
          if(!FX.low)for(let i=0;i<(all?9:4);i++){const q=Math.random()*TAU;part({x:e.x+cos(q)*34,y:e.y+sin(q)*22,z:3,vx:cos(q)*110,vy:sin(q)*60,vz:60+Math.random()*80,g:300,life:.6,r:2.4,c:'rgba(150,118,92,.8)'})};
          FX.shake=Math.max(FX.shake,e.quake?7:all?5.5:2.6)
        }
        sfx('quake',v*(all?1:.55));if(all)sfx('smash',v*.6)
      } break;
    }
  }
  /* 坠落、乘船那几段演出里站着的异兽 */
  function still(c,x,y,u,b,s,o={}){
    if(!res)res=FX.low?1.5:2.4;left=Math.max(left,2);
    const K=KIND[b.k],f=b.k==='qi'&&u.flags?.wl_elder?1:0,act=b.k==='bi'||o.mv?'move':'idle',P=PH[act];
    const q=tile(b.k,f,act,Math.floor((o.t||0)/(b.k==='bi'?.7:K.idle)*P.length)%P.length);
    c.save();c.translate(x,y-(K.lift+4*(b.k==='bi'))*s);c.scale((o.dir||1)*s,s);c.drawImage(q.cv,q.x,q.y,q.w,q.h);c.restore();
  }
  const claw=(G,id,r=0,a=1)=>{const t=G.byId[id];if(t){home=G;fx.push({k:'claw',t0:G.t,t:id,x:t.x,y:t.y,z:uz(t),r,life:.28,a,s:t.kind==='boss'?1.35:1.1})}};
  return {list,actor,ground,front,event,cast,strike,claw,keep,still,clear,tile,seal};
})();
