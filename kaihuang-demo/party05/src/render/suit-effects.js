/* @include render/suit-warlock.js */
/* @include render/suit-sprites.js */
/* 套装特效和战斗分开计时。跨帧只存施法者、目标和触发时刻，换关、团灭或换装即清除。
   人物背饰、地面和召唤物在危险区下层。空中的箭和龙在读条前画，预警中也退到底层。 */
const khSuCanvas=(()=>{
  const span={pillar:1,halo:.34,sun:.54,herd:.53,kill:.34,debt:.57,soul:.58,spark:.36,embers:.48,dragons:.69,drum:.51,ray:.52,lampghost:.62,eclipse:.95,panther:.56,undertow:.86};
  const signs={gate:'gate',pillar:'pillar',demon:'arm',lamp:'lamp',dawn:'dawn',sunwheel:'wheel',sun:'arrow',herd:'steed',miasma:'mist',kill:'kill',hydra:'snake',debt:'shade',baize:'baize',veil:'veil',banner:'banner',wings:'wing',dragons:'dragon',drum:'drum',lampghost:'lampghost',vortex:'vortex',eclipse:'eclipse',panther:'panther',undertow:'undertow',nightbeast:'nightbeast'};
  const shots=[],friends=new Map(),pools=[];
  let scene,stage,owner,remaining=0,steps=0,last=-9,under=false,budget=0;
  const full=()=>!FX.low&&KH_DETAIL&&khFxEnabled()&&!(typeof navigator!=='undefined'&&navigator.connection?.saveData);
  function clear(){
    scene=owner=null;pools.length=0;shots.length=remaining=steps=budget=0;under=false;friends.clear();last=-9
  }
  function sync(g){
    if(scene!==g||stage!==g.stage||owner!==g.player.khSu){
      clear();scene=g;stage=g.stage;owner=g.player.khSu
    }
  }
  function paint(c,id,x,y,w,h=w,a=1,angle=0){
    if(!remaining||a<=0||!w||!h||!Number.isFinite(x+y+w+h+a+angle))return;
    remaining--;
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(w/128,h/128);
    c.globalAlpha*=Math.min(1,a);c.drawImage(khSuSprite(id),-64,-64,128,128);c.restore()
  }
  function pulse(g,e){
    const P=g.player,own=KH_WL_SUIT_ART[e.kind];
    if(own)e={...e,kind:own[(e.tier||1)-1]};      // 术士一系一个主题，三档各有各的图形
    if(e.u!==P.id){
      // 队友只短暂显示一次无声小像，最多同时三位，避免十人重叠遮住机制。
      if(!signs[e.kind]||!full())return true;
      sync(g);
      if(g.t-(friends.get(e.u)?.at??-10)>1.4){
        if(friends.size>=3)friends.delete(friends.keys().next().value);
        friends.set(e.u,{at:g.t,id:signs[e.kind]})
      }
      return true
    }
    if(!full())return false;
    sync(g);
    if(e.kind==='wings'&&e.tier){
      if(shots.length>=10)shots.shift();
      shots.push({e:{...e,kind:'embers'},start:g.t,index:0})
    }
    if(e.kind==='vortex'){pools.length=0;pools.push({e,start:g.t,until:g.t+(e.dur||6)})}
    if(span[e.kind]){
      if(shots.length>=10)shots.shift();
      if(e.kind==='herd'&&g.t-last>.75)steps=0;
      shots.push({e,start:g.t,index:e.kind==='herd'?steps++%3:0});
      if(e.kind==='herd')last=g.t;
      if(e.kind==='sun'&&e.tier===3)shots.push({e:{...e,kind:'spark'},start:g.t,index:0})
    }
    return false
  }
  function skill(g,u,t,id){
    if(u!==g.player||!u.khSu||!full())return;
    if(u.khSu.key==='paladin1'&&id==='pl_light'&&u.khSu.fxUntil>g.t&&t)pulse(g,{kind:'ray',u:u.id,t:t.id,x:t.x,y:t.y})
  }
  function shot(c,g,p,x,y,angle,z){
    if(remaining&&p.s===g.player.id&&p.k==='arrow'&&g.player.khSu?.key==='hunter2'&&g.player.khSu.fxUntil>g.t){
      paint(c,'venom',x-22*z*Math.cos(angle),y-22*z*Math.sin(angle),48*z,25*z,.85,angle)
    }
  }
  function body(g,u){
    return scene===g&&u===g.player&&u.khSu?.key==='warrior2'&&u.khSu.fxUntil>g.t?1.2:1
  }
  function eyes(c,g,u,x,y,z,dir){
    if(remaining&&u===g.player&&u.khSu?.key==='rogue0'&&u.khSu.fxUntil>g.t)paint(c,'eyes',x+3*dir*z,y-43*z,31*z,18*z,.94)
  }
  function follow(c,g,u,x,y,z,d,s){
    const t=g.t,a=Math.sin(t*3),on=s.fxUntil>t,k=s.key;
    // 下列三种常驻判断由技能、蓄力或盾量决定，没有统一倒计时。
    if(k==='hunter0'&&s.fxUntil>t)paint(c,'dawn',x+24*z*d,y-39*z,(21+a)*z);
    if(k==='rogue0'&&s.gauge?.value>0){
      for(let i=0;i<3;i++)paint(c,'shade',x-(8+i*7)*z*d,y-(33+Math.sin(t*4+i)*4)*z,64*z*d,80*z,Math.min(1,s.gauge.value/8)*(.9-i*.17))
    }
    if(k==='rogue2'&&hasBuff(u,'flurry')){
      for(let i=1;i<=3;i++)paint(c,'shade',x-d*i*19*z,y-(32+Math.sin(t*9+i)*4)*z,62*z*d,82*z,.83-i*.16)
    }
    if(!on)return;
    const fade=clamp((s.fxUntil-t)*6,.25,1);
    switch(k){
      case 'warrior0':{
        const ox=x-17*z*d;
        paint(c,'gate',ox,y-55*z,116*z,126*z,.77*fade);
        if(u.hitT>0)for(let i=-1;i<=1;i++)paint(c,'flare',ox+(i*32+a*5)*z,y-(51+i*18)*z,43*z,42*z,clamp(u.hitT*7,0,1),t+i);
        break
      }
      case 'warrior2':{
        const punch=u.actT<.38?Math.sin(u.actT/.38*PI):0;
        for(const side of [-1,1])paint(c,'arm',x+(side*34+d*13*punch)*z,y-(60+4*a+5*punch)*z,side*72*z,75*z,.84*fade,side*(.19+punch*.76));
        break
      }
      case 'paladin0':
        for(let i=0;i<7;i++){
          const r=t*1.2+i*TAU/7;
          paint(c,'lamp',x+Math.cos(r)*48*z,y+(-18+Math.sin(r)*18+5*Math.sin(3*r))*z,31*z,31*z,.92*fade)
        }
        for(const v of g.fz)if(v.by===u.id&&v.k==='holy'){
          const [cx,cy]=W2S(v.x,v.y),rr=v.r*VIEW.z;
          for(let i=0;i<6;i++){
            const r=TAU*i/6+t*.72;
            paint(c,'spark',cx+Math.cos(r)*rr*.83,cy+Math.sin(r)*rr*.83*KY-12*z,34*z,25*z,.8*fade,-PI*.5+Math.sin(r*7)*.28)
          }
        }
        break;
      case 'paladin1':
        paint(c,'dawn',x,y-(99-20*clamp((s.fxUntil-t-6)/2,0,1)+a*3)*z,58*z,58*z,.95*fade,t*.44);break;
      case 'paladin2':
        paint(c,'wheel',x-8*d*z,y-46*z,143*z,143*z,.87*fade,t*.53);break;
      case 'hunter2':
        for(const j of [-1,1])paint(c,'mist',x+5*z*a*j,y-(20+j*a*7)*z,j*z*(118+10*a),82*z,.75*fade,.2*a*j);
        break;
      case 'rogue1':{
        const target=g.byId[u.target];if(!target)break;
        const [ox,oy]=W2S(target.x,target.y),beat=8-(s.fxUntil-t);
        for(let i=-4;i<=4;i++){
          const hit=Math.max(0,1-Math.abs(beat-(i+4)%8-.5)*4),ph=i*.35,dy=Math.cos(ph);
          const dx=(Math.sin(ph)*77*(1-.45*hit)+3*Math.sin(t*5+i))*z;
          paint(c,'snake',ox+dx,oy-(22+33*dy+8*Math.sin(t*4+i)-14*hit)*z,(i>0?-1:1)*52*z,(63+49*dy)*z,.89*fade,.65*Math.sin(ph)-Math.sign(i)*hit*.73)
        }
        break
      }
      case 'priest0':{
        const nod=Math.max(0,Math.cos((s.fxUntil-t+.2)*PI))**6;
        paint(c,'baize',x-66*d*z,y-(42+4*a-8*nod)*z,d*86*z,86*z,.9*fade,d*(.08+.32*nod));break
      }
      case 'priest2':
        paint(c,'banner',x-d*34*z,y-52*z,d*z*(105+10*a),110*z,.95*fade,.08*a);break;
      case 'warlock1':
        // 夜兽伏在主人身后，跟着呼吸起伏
        if(u.flags.khSu6===3){
          paint(c,'nightbeast',x-10*d*z,y-(98+3*a)*z,(208+5*a)*z,(184+4*a)*z,.7*fade);
          for(let i=0;i<3;i++)paint(c,'soul',x+Math.cos(t*1.1+i*TAU/3)*72*z,y-(20+Math.sin(t*1.1+i*TAU/3)*16)*z,34*z,24*z,.5*fade,-PI/2)
        }
        break;
      case 'mage0':
        for(const j of [-1,1])paint(c,'wing',x+j*35*z,y-47*z,j*82*z,(74+7*a)*z,.93*fade,j*.11*a);break
    }
  }
  function flight(c,g,z,q,p){
    const e=q.e,u=g.player,o=g.byId[e.t],r=rs(u),d=r.dir||1;
    const [x,y]=W2S(e.fx??u.x,e.fy??u.y),[tx,ground]=W2S(e.x,e.y);
    const ty=ground-(o?clamp(utop(o)*.5,20,85):32)*z,sy=y-35*z;
    const a=clamp(Math.min((1-p)*4,p*12+.1),0,1),wave=Math.sin(PI*p),theta=Math.atan2(ty-sy,tx-x),dir=tx<x?-1:1;
    switch(e.kind){
      case 'pillar':{
        const drop=(1-clamp(p/.21,0,1)**2)*z;
        if(!drop)paint(c,'crack',tx,ground,186*z,169*z,a);
        paint(c,'pillar',tx+(120*drop+27*z)*dir,ground-69*z-260*drop,126*z,182*z,a,dir*.38);break
      }
      case 'halo':paint(c,'fan',x+d*64*z,sy,147*z,123*z,a,theta-.45+.9*p);break;
      case 'sun':{
        const speed=Math.max(Math.hypot(LW,LH),720*z,Math.hypot(tx-x,ty-sy)+190*z);
        paint(c,'arrow',x+Math.cos(theta)*speed*p,sy+Math.sin(theta)*speed*p,291*z,74*z,a,theta);break
      }
      case 'herd':{
        const dx=dir*130*z;
        paint(c,['boar','hound','steed'][q.index],lerp(x-dx,tx+dx,p),lerp(y,ground,p)-z*(25+Math.abs(Math.sin(PI*p*2.6))*21),dir*89*z,80*z,.88*a,.1*Math.cos(PI*p*5));break
      }
      case 'lampghost':{
        // 灯鬼从袖口窜出去，越近越大，扑上去就散
        const k=clamp(p/.66,0,1)**1.4,s=(56+46*k)*z;
        if(p>.66&&!q.beat){q.beat=1;if(!under){burst(e.x,e.y,o?utop(o)*.5:32,12,'green',130,5,.45,50);ring(e.x,e.y,10,54,.36,'92,245,184',4)}}
        for(let i=2;i>=0;i--)paint(c,'lampghost',lerp(x+d*20*z,tx,Math.max(0,k-i*.09))-dir*14*z,lerp(sy-22*z,ty,Math.max(0,k-i*.09))-24*z*Math.sin(PI*k),dir*s*(1-i*.14),s*(1-i*.14),(p>.66?1-(p-.66)/.34:1)*(i?.3:.96),dir*(.24-.5*k));
        break
      }
      case 'eclipse':{
        // 月蚀从头顶压下来，落地摊成一圈暗月
        const k=clamp(p/.52,0,1)**2,R=o?clamp((o.r||20)*2.6,84,150):96;
        if(p>=.52&&!q.beat){q.beat=1;if(!under){burst(e.x,e.y,20,20,'violet',190,7,.55,90);ring(e.x,e.y,20,R*1.15,.45,'217,166,80',7);FX.shake=Math.max(FX.shake,4)}}
        if(p<.52)paint(c,'eclipse',tx,lerp(ty-230*z,ty-8*z,k),(.8+.6*k)*R*z,(.8+.6*k)*R*z,Math.min(1,p*9),p*1.2);
        else{const v=(p-.52)/.48;paint(c,'eclipse',tx,lerp(ty-8*z,ground,clamp(v*3,0,1)),R*(1.4+1.1*v)*z,R*(1.4-.75*clamp(v*3,0,1)+.35*v)*z,(1-v)*.9)}
        break
      }
      case 'panther':{
        const k=clamp(p/.7,0,1),e2=k*k*(3-2*k);
        if(p>.62&&!q.beat){q.beat=1;if(!under){khWlCanvas.claw(g,e.t,.5);burst(e.x,e.y,o?utop(o)*.5:32,8,'violet',130,5,.4,30)}}
        for(let i=3;i>=0;i--){const v=Math.max(0,e2-i*.08);paint(c,'panther',lerp(x-dir*40*z,tx+dir*22*z,v),lerp(y-26*z,ty+6*z,v)-30*z*Math.sin(PI*v),dir*104*z,80*z,(p>.7?1-(p-.7)/.3:1)*(i?.26-.05*i:.95),dir*(.3-.6*v))}
        break
      }
      case 'undertow':{
        // 两道浪头从两边卷回来，在目标身上合拢
        const k=clamp(p/.62,0,1),v=k*k,off=(150-132*v)*z,h=(74+44*Math.sin(PI*k*.8))*z;
        if(p>.62&&!q.beat){q.beat=1;if(!under){burst(e.x,e.y,20,16,'ice',160,6,.5,130);ring(e.x,e.y,16,86,.4,'159,236,255',5)}}
        const f=p>.62?1-(p-.62)/.38:Math.min(1,p*8);
        for(const j of [-1,1])paint(c,'undertow',tx+j*off,ground-h*.42-(p>.62?26*(p-.62)/.38*z:0),-j*138*z,h,.92*f);
        break
      }
      case 'kill':paint(c,'kill',(x+tx)/2,(sy+ty)/2,Math.hypot(ty-sy,tx-x)+102*z,64*z,a,theta);break;
      case 'debt':
        for(let i=0;i<3;i++){
          const k=clamp((p-i*.11)*1.32,0,1);
          if(k>0)paint(c,'shade',lerp(x-dir*36*z,tx,k),lerp(sy,ty,k)+z*(i-1)*41*Math.sin(PI*k),dir*84*z,84*z,a)
        }
        break;
      case 'soul':paint(c,'soul',lerp(x-d*34*z,tx,p),lerp(y-70*z,ty,p)-28*z*wave,48*z,42*z,a,theta-.6*Math.cos(p*PI));break;
      case 'ray':paint(c,'ray',tx,ground-(80+50*(1-p))*z,110*z,182*z,a);break;
      case 'spark':case 'embers':
        for(let i=0;i<2;i++){
          const j=i?1:-1,foe=g.byId[e.ids?.[i]]||o,
          [end,foot]=foe?W2S(foe.x,foe.y):[tx,ground],ey=foot-(foe?clamp(utop(foe)*.5,20,85):32)*z;
          const bx=x+j*69*z,by=y-70*z,fin=e.kind==='embers';
          if(fin&&e.tier===3){
            const X=lerp(bx,end,p),Y=lerp(by,ey,p)-85*z*wave;
            paint(c,'flare',X,Y,108*z,106*z,a,-p*5*j);
            paint(c,'spark',X,Y,99*z,72*z,a,theta+wave*j*.4);
            continue
          }
          paint(c,'spark',lerp(bx,end,p),lerp(by,ey,p)+(j*28-15)*z*wave,(fin?68:40)*z,(fin?40:25)*z,a,Math.atan2(ey-by,end-bx));
          if(fin)paint(c,'wing',lerp(bx,end,p),lerp(by,ey,p)-22*z*wave,j*78*z*(1-p),59*z*(1-p),a*.72,j*p*1.4)
        }
        if(e.kind==='embers'&&p>.5)paint(c,'flare',tx,ty,116*z,116*z,wave);
        break;
      case 'dragons':
        for(const j of [-1,1])paint(c,'dragon',tx+j*(p-.5)*320*z,ty+((p-.5)*148-18*wave+j*13)*z,j*130*z,115*z,.94*a,j*(.45-.28*Math.cos(p*PI)));break;
      case 'drum':
        paint(c,'drum',tx,ty-55*z,(73+11*wave)*z,76*z,Math.min(1,(1-p)*8+.3),-.1*wave);
        paint(c,'thunder',tx,ground-16*z,(52+282*p)*z,(52+282*p)*z,a);break
    }
  }
  function back(c,g,z,al){
    remaining=budget=0;
    if(!full()||g.state!=='play'||(g.kind!=='dungeon'&&g.kind!=='field')){if(scene)clear();return}
    sync(g);
    const u=g.player,s=u.khSu,t=g.t;
    if(!s&&!shots.length&&!friends.size&&!pools.length&&!(typeof khSuVeilNow==='function'&&g.party?.some(v=>khSuVeilNow(g,v)>0)))return;
    remaining=20;
    if(s&&u.flags.khSu6&&u.alive&&!u.swal){
      const [wx,wy,h]=khFxAnchor(u,al,0),[x,y]=W2S(wx,wy),d=rs(u).dir||(Math.cos(u.face)<0?-1:1);
      follow(c,g,u,x,y-h*z,z*khFxBodyScale(rs(u),heroLook(u)),d,s)
    }
    // 沉渊漩涡铺在地上，跟着目标走
    for(let i=pools.length-1;i>=0;i--){
      const q=pools[i],b=g.byId[q.e.t],left=q.until-t;
      if(left<=0||!u.alive||!s){pools.splice(i,1);continue}
      if(b?.alive){q.x=lerp(b.px??b.x,b.x,al);q.y=lerp(b.py??b.y,b.y,al)}
      const [px,py]=W2S(q.x??q.e.x,q.y??q.e.y),R=(b?clamp((b.r||20)*3.6,120,210):130)*z*clamp((t-q.start)*4,.2,1),f=clamp(left*2,0,1)*.8;
      if(remaining>2){remaining-=2;c.save();c.translate(px,py);c.scale(1,KY);c.globalAlpha*=f;for(const [k,r,w] of [[1,1.6,1],[.56,-2.7,.75]]){c.save();c.rotate(t*r);c.globalAlpha*=w;c.drawImage(khSuSprite('vortex'),-R*k/2,-R*k/2,R*k,R*k);c.restore()}c.restore()}
    }
    under=khOrWarning(g);budget=remaining;
    for(let i=shots.length-1;i>=0;i--){
      const q=shots[i],p=(t-q.start)/span[q.e.kind];
      if(!u.alive||!s||u.swal||p<0||p>=1){shots.splice(i,1);continue}
      if(under)flight(c,g,z,q,p)
    }
    if(typeof khSuVeilNow==='function')for(const v of g.party||[])if(v.alive&&!v.swal&&khSuVeilNow(g,v)>0){
      const [x,y]=W2S(v.x,v.y);
      paint(c,'veil',x,y-z*(66+Math.sin(t*5+v.id)*3),67*z,48*z,.68)
    }
    for(const [id,f] of friends){
      const v=g.byId[id],age=t-f.at;
      if(!v?.alive||v.swal||age>.68||!v.khSu){friends.delete(id);continue}
      const [x,y]=W2S(v.x,v.y);
      paint(c,f.id,x,y-z*(75+age*19),38*z,38*z,.7*Math.min(1,(.68-age)*4))
    }
  }
  function front(c,g,z){
    if(!remaining||under)return;
    for(const q of shots)flight(c,g,z,q,(g.t-q.start)/span[q.e.kind])
  }
  function covered(g){return scene===g&&under&&budget&&shots.length}
  function replay(c,g,z){
    if(!covered(g))return;
    // 按下层的顺序、同一份上限重绘，不能挤掉后面的队友标记。
    const keep=remaining;remaining=budget;
    for(let i=shots.length-1;i>=0&&remaining;i--){
      const q=shots[i];flight(c,g,z,q,(g.t-q.start)/span[q.e.kind])
    }
    remaining=keep
  }
  return {back,front,covered,replay,body,eyes,skill,shot,pulse,clear,full}
})();
