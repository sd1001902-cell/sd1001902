// 王室墓园塌入安息堂。坐标只在画面里转换，队伍和伤害仍由战斗内核推进。
const RQ_SHAFT=(()=>{
  const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin;
  const unit=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=unit(x),x*x*(3-2*x));
  const at=(t,a,b)=>smooth((t-a)/(b-a));
  let sheet=null,source=null;

  // 透明精灵的半透明浅底按素材的覆盖度抠除一次，不读取主画布。
  function prepare(g){
    const img=khVistaPic(g,'shaft');
    if(!img||img===source)return;
    source=img;
    const w=img.naturalWidth,h=img.naturalHeight;
    const tmp=mkCv(w,h),c=tmp.getContext('2d');
    c.drawImage(img,0,0);
    try{
      const pixels=c.getImageData(0,0,w,h),p=pixels.data;
      for(let i=0;i<p.length;i+=4){
        const lum=Math.min(p[i],p[i+1],p[i+2]);
        p[i+3]=Math.round(255*at(p[i+3],224,244)*(1-at(lum,192,231)));
      }
      c.putImageData(pixels,0,0);
      c.globalCompositeOperation='source-atop';c.fillStyle='#09163122';c.fillRect(0,0,w,h);
      sheet=tmp;
    }catch(e){sheet=null}

  }
  function glow(c,x,y,r,color,v=1){
    c.save();c.translate(x,y);c.scale(1,v);
    const a=c.createRadialGradient(0,0,0,0,0,r);
    a.addColorStop(0,color);a.addColorStop(1,'#12162300');
    c.fillStyle=a;c.fillRect(-r,-r,2*r,2*r);c.restore()
  }
  function spr(c,id,x,y,w,h=w,ang=0,flip=0){
    if(!sheet){
      if(id<8)return;
      c.save();c.translate(x,y);c.rotate(ang);c.fillStyle='#40394a';
      c.beginPath();c.moveTo(-w*.5,0);c.lineTo(-w*.23,-h*.37);c.lineTo(w*.41,-h*.17);c.lineTo(w*.36,h*.37);c.lineTo(-w*.22,h*.42);c.fill();c.restore();return
    }
    const sx=sheet.width/4,sy=sheet.height/3;
    c.save();c.translate(x,y);if(ang)c.rotate(ang);if(flip)c.scale(-1,1);
    c.drawImage(sheet,id%4*sx+2,(id/4|0)*sy+2,sx-4,sy-4,-w/2,-h/2,w,h);
    c.restore()
  }
  function panel(c,x,y,w,h){
    if(sheet){
      const sx=sheet.width/4,sy=sheet.height/3;
      c.drawImage(sheet,.14*sx,1.1*sy,.71*sx,.79*sy,x,y,w,h)
    }else{
      c.fillStyle='#2b3446';c.fillRect(x,y,w,h)
    }
  }
  // 同一圈断面用于开裂、坍塌分块、井口裁剪和前沿遮挡。全部以墓园地砖的世界坐标生成。
  const rim=(()=>{
    const rnd=mkRng(34953),points=[];
    for(let i=0;i<48;i++){
      const a=tau*i/48,r=.925+rnd()*.176+.045*sin(3*a)+.038*sin(7*a);
      points.push([cos(a)*310*r+16*sin(a*3),sin(a)*271*r])
    }
    return points
  })();
  // 埋在墓道下的石板。用最近石心分区，邻接边采用同一组凹折，裂开前后不会换纹理。
  const sectors=(()=>{
    const seeds=[[-55,15],[-78,-154],[42,-97],[179,21],[164,-189],[268,-105],[-201,-47],
      [-270,-155],[205,184],[51,115],[-82,226],[-214,154],[-294,50],[85,264],[348,71],[34,-286]];
    return seeds.map(([x,y])=>{
      let points=[[-460,-430],[460,-430],[460,430],[-460,430]];
      for(const [u,v] of seeds){
        if(u===x&&v===y)continue;
        const gap=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y)*.68;
        const next=[];
        for(let j=0;j<points.length;j++){
          const p=points[j],q=points[(j+1)%points.length],a=gap(p),b=gap(q);
          if(a<=0)next.push(p);
          if((a>0)!==(b>0))next.push([lerp(p[0],q[0],a/(a-b)),lerp(p[1],q[1],a/(a-b))])
        }
        points=next
      }
      const poly=[];
      for(let i=0;i<points.length;i++){
        const p=points[i],q=points[(i+1)%points.length],n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/17);
        for(let j=0;j<n;j++){
          const a=lerp(p[0],q[0],j/n),b=lerp(p[1],q[1],j/n);
          poly.push([a+5.9*sin(a*.045+b*.124),b+8.3*sin(a*.11-b*.039)])
        }
      }
      return poly
    })
  })();
  function path(c,points,close=true){
    c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
    if(close)c.closePath()
  }
  function groundSpace(c){
    const [x,y]=W2S(4720,1000);
    c.translate(x,y);c.scale(VIEW.z,VIEW.z*KY)
  }
  function crack(c,t){
    c.save();groundSpace(c);c.lineCap='round';c.lineJoin='round';
    const f=at(t,.72,2.4),hot=at(t,.61,1.55)*(1-at(t,2.06,2.48));
    c.save();path(c,rim);c.clip();
    for(const [j,poly] of sectors.entries()){
      const start=.34+(j*7%11)*.076,reach=at(t,start,start+.87);
      if(!reach)continue;
      path(c,poly.slice(0,1+Math.floor(poly.length*reach)),reach>=1);
      c.strokeStyle='#0c0a1b';c.lineWidth=2.2+5*f;c.stroke();
      if(hot){
        c.save();c.globalAlpha*=hot*.83;c.lineWidth=2.32;c.strokeStyle='#83f1ef';c.stroke();c.restore()
      }
    }
    c.restore();
    for(let i=0;i<48;i++){
      const f=at(t,1.28+(i*41%11)*.045,2.39);
      if(f<=0)continue;
      const p=rim[i],r=rim[(i+1)%48];
      path(c,[p,r],false);c.lineWidth=1+9*f;c.strokeStyle='#070b18';c.stroke();
      c.save();c.translate(0,4);path(c,[p,r],false);c.lineWidth=1.7;c.strokeStyle='#b9b3aa';c.stroke();c.restore();
      if(i%3===0){
        path(c,[p,[p[0]*1.08+9,p[1]*1.12],[p[0]*1.24-12,p[1]*1.25],[p[0]*1.36,p[1]*1.3]],false);
        c.lineWidth=3*f;c.strokeStyle='#070e21';c.stroke()
      }
    }
    c.restore()
  }
  function grit(c,t,lower=false){
    // 只在支撑面上翻起石粉，落地前没有反弹、圆形冲击波或脚下烟雾。
    const rnd=mkRng(lower?2315:801);
    c.save();groundSpace(c);c.scale(1,1/KY);
    for(let i=0;i<65;i++){
      const a=tau*(i+rnd())/65,ca=cos(a),sa=sin(a),v=rnd(),z=rnd(),j=rnd();
      const age=t-(lower?-.08+.37*z:-.58+.81*z);
      if(age<0||age>1.84)continue;
      const R=(lower?139+v*91:262+v*62)+76*(1-Math.exp(-age*4))*j;
      const x=R*ca,y=R*sa*KY;
      c.save();c.globalAlpha*=at(age,0,.075)*(1-at(age,.15,1.03+j*.73));
      glow(c,x,y-17-age*28,21+v*14+(1-Math.exp(-age*3))*68,lower?'#ddad7358':'#c8ad8f70',.62);
      c.restore()
    }
    c.restore()
  }
  // 以落地点的每个脚点为参照。石板先断，落体初速度为零，进入下层时保持向下速度。
  function contact(i){return RQ_DROP_TIME-(i*7%10)*.0065}
  function shadows(c,g,t){
    for(const [i,u] of g.party.entries()){
      const [x,y]=W2S(u.x,u.y),k=at(t,contact(i)-.23,contact(i));
      if(!u.alive||!k)continue;
      c.fillStyle='rgba(0,0,0,'+(.04+.38*k)+')';
      c.beginPath();c.ellipse(x,y+1,VIEW.z*(45-k*19),VIEW.z*(21-k*10),0,0,tau);c.fill()
    }
  }
  function troop(c,g,q,t,above){
    const rows=[];
    for(const [i,u] of g.party.entries()){
      rows.push([i,u,u.x,u.y,false]);
      if(u.alive&&u.pet){
        rows.push([i,u,u.pet.x,u.pet.y,true])
      }
      if(u.alive)for(const b of u.wl?.beasts||[])rows.push([i,u,b.x,b.y,b]);
    }
    rows.sort((a,b)=>a[3]-b[3]);
    for(const [i,u,x,y,pet] of rows){
      const land=contact(i),seed=(i*7%10)/9,delay=RQ_DROP_TIME-land;
      const d=above?Math.max(0,t-delay*.47):Math.max(0,land-t);
      const [xx,yy]=W2S(x,y),[X,Y]=W2S(4720,1000);
      const scale=above?1-.21*at(d,.04,.51):1;
      const weight=above?at(d,0,.33):unit(d*4.5);
      const dy=(above?2240*d*d:-502*d*(2*land-d))*VIEW.z;
      const bend=above?0:at(t,land,land+.055)*(1-at(t,land+.055,land+.24));
      const lean=(seed-.46)*.58*weight+(rs(u).dir||1)*.18*bend;
      const r=rs(u);
      c.save();c.translate(X+(xx-X)*scale,Y+(yy-Y)*scale+dy);
      c.rotate(lean);c.scale(scale,scale);
      if(pet?.k)khWlCanvas.still(c,0,0,u,pet,VIEW.z,{dir:Math.cos(pet.face)>=0?1:-1,t:g.t});
      else if(pet){
        const p=u.pet;
        drawDy(c,0,0,'tiangou',{s:VIEW.z*.82*(p.sz||1),dir:Math.cos(p.face)>=0?1:-1,t:g.t,walk:p.walk,mv:0,act:'',at:9})
      }else{
        if(!u.alive)c.rotate((i%2?1:-1)*pi*.5);
        if(hasBuff(u,'evade')||khOrGhost(g,u))c.globalAlpha=.55;
        drawHuman(c,0,0,heroLook(u),{s:VIEW.z,t:g.t,dir:r.dir||1,walk:1.25+i*1.2+weight*.68,
          mv:weight*.8+.45*bend,noShadow:true,passive:false,
          bpWear:u===g.player&&CH?.khBossWear?bpTrim(CH):null});
      }
      c.restore();
    }
  }
  function tile(c){
    const bank=SCENE.tiles.rqBank;
    if(!bank){c.fillStyle='#343041';c.fillRect(-1440,-1050,2880,2100);return}
    c.drawImage(bank,2685-4720,-1100,3220,2260)
  }
  function pit(c,g,q,t){
    // 上层由相同的地图缓存重画，先挖出井口，再用同一个多边形约束下沉的石板。
    c.save();groundSpace(c);
    tile(c);crackLocal(c);
    c.save();path(c,rim);c.clip();
    const depth=c.createLinearGradient(0,-320,0,180);
    depth.addColorStop(0,'#322e3a');depth.addColorStop(.26,'#151428');depth.addColorStop(.84,'#080c19');
    c.fillStyle=depth;c.fillRect(-445,-440,890,880);
    for(let i=24;i<48;i++){
      const a=rim[i],b=rim[(i+1)%48],h=126+37*cos(i*19);
      c.save();path(c,[a,b,[b[0]*.89,b[1]+h],[a[0]*.89,a[1]+h]]);c.clip();
      panel(c,a[0]-60,a[1]-54,235,215);c.fillStyle='#15142b7d';c.fillRect(-460,-440,920,900);c.restore()
    }
    const shade=c.createLinearGradient(0,-306,0,-149);
    shade.addColorStop(0,'#080c1900');shade.addColorStop(1,'#080c19');
    c.fillStyle=shade;c.fillRect(-440,-385,880,740);
    const bottom=at(t,.11,.54);
    c.save();c.globalAlpha=bottom*.54;
    glow(c,-48,130,340,'#285b6fcd',.95);
    for(let i=0;i<39;i++){
      const a=i*2.4311,r=188+128*sin(i*4.88),d=164*t+i%4*31;
      c.fillStyle=i%3?'#aca7989d':'#fcc875e0';
      c.beginPath();c.ellipse(r*cos(a),r*sin(a)+d,1.9,3.9,.2,0,tau);c.fill()
    }
    c.restore();
    for(let j=0;j<sectors.length;j++){
      const d=Math.max(0,t-(j*5%7)*.003),a=(j*367%16)*tau/16,k=at(d,0,.41);
      c.save();c.translate(cos(a)*k*73,(4160+911*sin(j*5))*d*d);c.rotate(k*.56*Math.sin(j*4));
      path(c,rim);c.clip();path(c,sectors[j]);c.clip();
      tile(c);
      c.lineJoin='round';c.strokeStyle='#0c0a1b';c.lineWidth=7.2;c.stroke();
      c.translate(0,1.8);path(c,sectors[j]);c.lineWidth=2.3;c.strokeStyle='#9e9497';c.stroke();
      c.fillStyle='rgba(4,7,18,'+(.07+.84*k)+')';c.fillRect(-420,-420,840,840);c.restore()
    }
    c.restore();c.restore();
    c.save();groundSpace(c);
    // 人物的头部可高出远侧地表，但近侧碎石必须挡在身体前面。
    const mouth=[[-465,-689],[465,-689],[465,0],...rim.slice(0,25),[-465,0]];
    path(c,mouth);c.clip();c.scale(1/VIEW.z,1/(VIEW.z*KY));
    const [x,y]=W2S(4720,1000);c.translate(-x,-y);if(t<.59)troop(c,g,q,t,true);c.restore();
    c.save();groundSpace(c);
    path(c,rim);c.lineWidth=8;c.lineJoin='round';c.strokeStyle='#0e0b18';c.stroke();
    for(let i=0;i<46;i++){
      const [x0,y0]=rim[i],r=10+sin(i*7)*7+cos(i*3)*2;
      spr(c,8,x0,y0+8,2.2*r,2.1*r,i*.28)
    }
    c.restore();grit(c,t);
  }
  function crackLocal(c){
    c.save();c.lineWidth=4;c.strokeStyle='#15111f';
    for(let i=0;i<48;i+=3){
      const p=rim[i];
      path(c,[p,[p[0]*1.08+9,p[1]*1.12],[p[0]*1.24-12,p[1]*1.25],[p[0]*1.36,p[1]*1.3]],false);c.stroke()
    }
    c.restore()
  }
  function ledge(c){
    // 切面属于上层的前景。切换到安息堂时，梁和悬垂的藤蔓最后绘制。
    const s=LH/400;
    c.save();c.translate(LW/2,LH+14*s);c.scale(s,s);
    const span=LW/(2*s)+100,rnd=mkRng(3082);
    for(let i=-Math.ceil(span/110);i<Math.ceil(span/110);i++){
      const x=110*i;
      panel(c,x,-8,111,93);
      c.fillStyle='#1113256b';c.fillRect(x,-8,111,93);
      c.strokeStyle='#100d18';c.lineWidth=3;c.strokeRect(x,-8,111,93);
      c.fillStyle='#b09266';c.fillRect(x,8,110,2);
      c.fillStyle='#090c1b';c.fillRect(x,65,110,20)
    }
    for(let x=-span;x<span;x+=30){
      const size=19+rnd()*34;
      spr(c,8,x,-6,size*1.38,size*.79,rnd()*.65);
      spr(c,8,x,68+rnd()*12,45+size,38+rnd()*45,rnd()-.5)
    }
    const edge=c.createLinearGradient(0,-20,0,106);
    edge.addColorStop(0,'#06071200');edge.addColorStop(.75,'#06071be8');edge.addColorStop(1,'#06071200');
    c.fillStyle=edge;c.fillRect(-span,-26,span*2,135);
    for(const side of [-1,1]){
      spr(c,3,side*340,57,274,206,0,side===1);
      spr(c,6,side*291,87,142,154,.04*side);
      spr(c,5,side*194,39,108,131,0,side<0);
      spr(c,7,side*194,142,53,111,.05*side);glow(c,side*194,172,65,'#fdbb4e80')
    }
    c.restore()
  }
  function rubble(c,t){
    // 地砖落下、弹起、滚停。首批碎石先于英雄碰触地面，后续不再复位。
    const rng=mkRng(3045);
    c.save();groundSpace(c);c.scale(1,1/KY);
    for(let i=0;i<45;i++){
      const a=rng()*tau,rad=184+rng()*181,ang=rng()*5;
      const b=rng(),size=6+rng()**2*30;
      const land=RQ_DROP_TIME-.17+b*.46,d=t-land;
      if(d<-.48)continue;
      const k=unit(d/.68),roll=(1-(1-k)**2)*63;
      const x=cos(a)*(rad+roll),y=sin(a)*(rad+roll)*.58;
      const dy=d<0?d*945:d<.26?-sin(pi*d/.26)*size*.93:d<.42?-sin(pi*(d-.26)/.16)*size*.25:0;
      if(d>-.085){
        c.fillStyle='#100b1a93';c.beginPath();c.ellipse(x,y,size*.54,size*.19,0,0,tau);c.fill()
      }
      spr(c,8,x,y+dy-size*.24,size*1.05,size*.71,ang+(d<0?d*4:k*.93))
    }
    c.restore()
  }
  function ground(c,g,q){
    if(q.phase==='grave'){prepare(g);return}
    const dt=g.t-q.at;
    if(q.phase==='break'){
      crack(c,dt);grit(c,dt-RQ_BREAK_TIME)
    }else if(q.phase==='crypt'){
      rubble(c,dt+RQ_DROP_TIME)
    }
  }
  function footDust(c,g,q,t){
    for(const [i,p] of q.landing.entries()){
      const age=t-contact(i);if(age<0||age>.60)continue;
      const [x,y]=W2S(p.x,p.y);
      const k=age/.60;
      c.save();c.globalAlpha*=(1-k)**2;
      for(const side of [-1,1]){
        glow(c,x+side*(6+Math.sqrt(k)*30),y-k*12,19+25*k,'#e6cc9a9c',.48)
      }
      c.restore()
    }
  }
  function front(c,g,q){
    if(q.phase==='crypt'&&g.t-q.at<1.95){
      const a=g.t-q.at;grit(c,a,true);footDust(c,g,q,a+RQ_DROP_TIME)
    }
  }
  function pass(c,g,hw,hh){
    const q=g.rideQuest,t=clamp(g.t-q.at,0,RQ_DROP_TIME),s=LH/400;
    prepare(g);
    if(t>.368){
      // 下层跟随视线。在接触以前，队伍还在地砖上方，影子随高度收紧。
      c.save();
      const slide=(1-at(t,.52,1.088))*159*s;
      c.translate(0,slide);
      drawGround(c,hw,hh+slide/(VIEW.z*KY)+6);
      const shade=(1-at(t,.49,1.14))*.7;
      c.fillStyle='rgba(5,8,23,'+shade+')';c.fillRect(0,-slide,LW,LH);
      shadows(c,g,t);rubble(c,t);
      if(t>.63)troop(c,g,q,t,false);
      footDust(c,g,q,t);grit(c,t-RQ_DROP_TIME,true);c.restore()
    }
    if(t<1.07){
      const rise=655*s*at(t,.38,1.055);
      c.save();c.translate(0,-rise);
      c.save();c.beginPath();c.rect(-2,-4,LW+4,LH+19*s);c.clip();
      pit(c,g,q,t);c.restore();
      if(t>.37)ledge(c);
      c.restore()
    }
  }
  return {ground,front,pass,draw(c,g,id,x,y,w,h){prepare(g);if(!sheet)return false;spr(c,id,x+w*.5,y+h*.5,w,h);return true}}
})();
function rqFallGround(c,g,q){RQ_SHAFT.ground(c,g,q)}
function rqFallFront(c,g,q){RQ_SHAFT.front(c,g,q)}
function rqShaftSprite(c,g,id,x,y,w,h=w){return RQ_SHAFT.draw(c,g,id,x,y,w,h)}
