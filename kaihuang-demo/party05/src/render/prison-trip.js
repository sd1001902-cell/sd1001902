// 幽都狱过闸。只在两次遮扉之间绘制，不移动世界里的任何单位。
const prisonTripArt=(()=>{
  // 幽都长卷上的风眼、无面像、饕餮炉。远景、石桥和近处的闸柱分别跟随。
  const gates=[
    {name:'镇狱闸门',scene:[0,0,813,270],rgb:'78,229,225',props:[1,0]},
    {name:'断风闸',scene:[1082,0,838,270],rgb:'197,126,249'},
    {name:'宴门',scene:[1140,459,777,354],rgb:'255,114,43'}
  ];
  function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
  function oval(c,x,y,w,h,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function distance(c,a,t,w){
    const img=ydArt.scroll||ydArt.abyss;
    c.fillStyle='#0e1421';c.fillRect(-w,-201,w*2,402);
    if(img){
      const [sx,sy,sw,sh]=ydArt.scroll?a.scene:[0,0,img.width,img.height];
      c.drawImage(img,sx,sy,sw,sh,-w-22-(t-1.9)*9,-201,w*2+44,249)
    }
    const shade=c.createLinearGradient(0,-201,0,45);
    shade.addColorStop(0,'#090e1d48');shade.addColorStop(.43,'#0e142100');shade.addColorStop(1,'#141a2cde');
    c.fillStyle=shade;c.fillRect(-w,-201,w*2,248);
    ydGlow(c,0,-58,w*.65,a.rgb,.16+.04*Math.sin(t*5))
  }
  function rail(c,w,offset,z,h){
    const l=3.18*h;
    for(let y=-w+(offset%l)-l;y<w;y+=l)c.drawImage(ydArt.span,871,315,76,246,z,y,h,l+.4)
  }
  function road(c,a,t,w){
    // 原石桥中心取一段横切，近侧栏板稍快。路面纹理移动不跨接缝。
    const span=ydArt.span;
    c.fillStyle='#575462';c.fillRect(-w,-18,w*2,153);
    c.save();c.rotate(-Math.PI/2);
    if(span){
      const x=-w-174-(t-1.9)*102;
      c.drawImage(span,245,1,530,1534,-135,x,153,2*w+348);
      rail(c,w,x,13,24)
    }
    c.restore();
    const shade=c.createLinearGradient(0,-32,0,136);
    shade.addColorStop(0,'#080c19bf');shade.addColorStop(.59,'#16131c14');shade.addColorStop(1,'#080d1a9c');
    c.fillStyle=shade;c.fillRect(-w,-33,w*2,168);
    // 桥边铁索和两端望柱。每枚链环的方向取悬链切线。
    const offset=-(t-1.9)*61;
    for(const side of [-1,1]){
      const x=side*(w*.62)+offset;
      for(let i=0;i<18;i++){
        c.save();c.translate(x+i*side*12,-65+30*Math.sin(i*Math.PI/18));
        c.rotate(side*.41*Math.cos(i*Math.PI/18));c.beginPath();
        c.ellipse(0,0,8.4,i%2?1.5:3.9,0,0,TAU);
        c.lineWidth=4;c.strokeStyle='#10101a';c.stroke();
        c.lineWidth=1.1;c.strokeStyle='#867062';c.stroke();c.restore()
      }
      if(span)c.drawImage(span,78,310,73,190,x-17,-80,34,72);
      ydGlow(c,x,-59,96,a.rgb,.33+.1*Math.sin(t*6+side));
      ydRelic(c,side<0?a.props[1]:a.props[0],x,-31,61,-side);
      ydGlow(c,x,-8,74,a.rgb,.21)
    }
    ydGlow(c,0,36,177,a.rgb,.11)
  }
  function company(c,g,t,onFoot){
    const team=g.party.filter(u=>u!==g.player);
    team.splice(7,0,g.player);
    for(const [i,u] of team.entries()){
      const near=i>=5,x=(i%5-2)*(onFoot?64:58)+(near?12:onFoot?-18:-11),y=near?72:23;
      oval(c,x,y,20,6,'#0b0b17aa');
      if(u===g.player){
        c.lineWidth=2;c.strokeStyle='#ffdc7b';c.stroke()
      }
      drawHuman(c,x,y,heroLook(u),{s:near?.91:.8,dir:onFoot||x<30?1:-1,mv:onFoot?1:0,walk:onFoot?11*t+i*2.4:0,t:t+i*.47,passive:true,noShadow:true})
    }
    let n=0;
    function companion(draw){
      const x=[-95,104,-34,65,-156,159,3,-67,135,-128][n%10],y=95+n%2*5;
      oval(c,x,y,13,4,'#080916a8');draw(x,y,t+n*.61);n++
    }
    for(const u of team){
      if(u.pet)companion((x,y,p)=>drawDy(c,x,y,'tiangou',{s:.52*(u.pet.sz||1),dir:onFoot||x<0?1:-1,t:p,mv:onFoot?1:0,walk:onFoot?p*12:0}));
      for(const b of u.wl?.beasts||[])if(b.k==='qi')
        companion((x,y,p)=>khWlCanvas.still(c,x,y,u,b,.63,{dir:1,t:p}))
    }
  }
  function sparks(c,k,a,t,w){
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<39;i++){
      const f=(i*.38197+t*(.31+i%4*.06))%1,side=i%2?-1:1;
      c.globalAlpha=Math.sin(f*Math.PI)*.76;
      if(k===1){
        const x=(1-2*f)*w,y=-159+i*43%209+11*Math.sin(f*8+i);
        c.strokeStyle='#8df9f6';c.lineWidth=.6+i%3*.24;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y+2,x+38,y+8*Math.sin(i+t*4));c.stroke()
      }else{
        const x=side*(108+i*89%(w-108))+16*Math.sin(i*2+f*5)-f*65;
        const y=k===2?-180+f*230:57-f*238;
        c.save();c.translate(x,y);c.rotate(k===2?i+t*2:-.3);
        oval(c,0,0,1.1,i%3+1.6,'rgb('+a.rgb+')');c.restore()
      }
    }
    c.restore()
  }
  function parapet(c,a,t,w){
    const span=ydArt.span;
    c.fillStyle='#1b1926';c.fillRect(-w,121,w*2,81);
    if(span){
      c.save();c.rotate(-Math.PI/2);
      rail(c,w,-(t-1.9)*126,-178,57);
      c.restore()
    }
    const shade=c.createLinearGradient(0,122,0,201);
    shade.addColorStop(0,'#10142344');shade.addColorStop(1,'#070814');c.fillStyle=shade;c.fillRect(-w,122,2*w,80);
    for(const side of [-1,1]){
      const x=side*(w*.76)-(t-1.9)*107;
      if(ydArt.hall)c.drawImage(ydArt.hall,113,22,102,278,x-37,124,74,185);
      ydRelic(c,a.props[side<0?0:1],x,137,99,-side);
      ydGlow(c,x,76,102,a.rgb,.24+.08*Math.sin(t*6+side))
    }
  }
  // 梁、车轮与轴销取自黑羽驿和供膳仓。图未就绪时仍能看到承重结构。
  function beam(c,x,y,X,Y,width){
    const len=Math.hypot(X-x,Y-y);
    c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
    c.fillStyle='#100e16';c.fillRect(0,-width/2-2,len,width+4);
    c.fillStyle='#71422d';c.fillRect(0,-width/2,len,width);
    if(ydArt.store)c.drawImage(ydArt.store,715,24,128,24,0,-width/2,len,width);
    c.fillStyle='#dfb373';c.fillRect(0,-width/2,len,1);
    c.restore()
  }
  function wheel(c,x,y,r,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    oval(c,0,0,r+2,r+2,'#160f15');
    if(ydArt.store){
      c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
      c.drawImage(ydArt.store,846,6,84,84,-r,-r,r*2,r*2)
    }else{
      c.lineWidth=3;c.strokeStyle='#cd9255';c.stroke();
      for(let i=0;i<3;i++){c.rotate(TAU/6);c.fillStyle='#a77347';c.fillRect(-r,-1.6,2*r,3.2)}
    }
    oval(c,0,0,4,4,'#8d552d');oval(c,-1,-1,2,2,'#fae0a5');c.restore()
  }
  function lantern(c,x,y,t){
    c.save();c.translate(x,y);c.rotate(Math.sin(t*4+x)*.065);
    if(ydArt.post)c.drawImage(ydArt.post,85,63,110,177,-12,0,24,39);
    ydGlow(c,0,19,37,'255,157,50',.48+.07*Math.cos(t*9+x));c.restore()
  }
  // 两排人脚点、契兽前排与承台同坐标。前梁压住台面边沿，不压住脚。
  function carrier(c,g,t,lift){
    const deck=lift?ydArt.hall:ydArt.post;
    for(let i=-4;i<=4;i++)beam(c,i*39,-39,i*39,5,5);
    beam(c,-168,-38,168,-38,9);
    c.save();c.beginPath();c.moveTo(-166,-13);c.lineTo(166,-13);
    c.lineTo(192,114);c.lineTo(-192,114);c.closePath();c.clip();
    c.fillStyle=lift?'#373543':'#52352e';c.fillRect(-195,-14,390,131);
    if(deck){
      if(lift)c.drawImage(deck,100,319,1570,455,-195,-14,390,131);
      else c.drawImage(deck,464,393,830,267,-195,-14,390,131)
    }
    if(!lift){
      c.fillStyle='#5c302699';c.fillRect(-195,-14,390,131);
      for(let y=-12;y<114;y+=14){
        c.fillStyle='#201516';c.fillRect(-194,y,388,1.5);
        c.fillStyle='#a5704b';c.fillRect(-194,y+1.5,388,.8)
      }
    }
    ydGlow(c,0,30,168,lift?'251,135,46':'200,151,242',.18);
    c.restore();
    for(const s of [-1,1])beam(c,166*s,-13,192*s,114,9);
    beam(c,-192,130,192,130,28);
    if(ydArt.post&&!lift)c.drawImage(ydArt.post,529,0,718,139,-104,111,208,40);
    else if(ydArt.hall)c.drawImage(ydArt.hall,733,20,312,191,-36,108,72,44);
    for(const x of [-158,-124,124,158]){
      oval(c,x,129,5,5,'#241420');oval(c,x-1,128,3,3,'#d6a66b')
    }
    company(c,g,t,false)
  }
  // 无面廊。承索上的纹路、轮缘的切向速度相同，吊架分出前后两道撑杆。
  function ferry(c,g,t,w,p){
    const a=gates[1],shift=p*540;
    c.fillStyle='#131428';c.fillRect(-w,-201,w*2,402);
    if(ydArt.scroll)c.drawImage(ydArt.scroll,884,0,1036,425,-w-220*p,-201,2*w+220,486);
    const mist=c.createLinearGradient(0,-196,0,195);
    mist.addColorStop(0,'#171223');mist.addColorStop(.29,'#25153318');mist.addColorStop(1,'#100c22d4');
    c.fillStyle=mist;c.fillRect(-w,-201,w*2,402);
    for(let x=-w-(shift*.68)%423;x<w+70;x+=423){
      if(ydArt.hall)c.drawImage(ydArt.hall,113,22,102,278,x-41,50,82,233);
      ydRelic(c,6,x,53,101);ydGlow(c,x,30,115,a.rgb,.23)
    }
    sparks(c,2,a,t,w);
    c.fillStyle='#110f16';c.fillRect(-w,-110,w*2,10);
    c.fillStyle='#976841';c.fillRect(-w,-108,w*2,6);
    c.beginPath();
    for(let x=-w-shift%7;x<w;x+=7){c.moveTo(x,-102);c.lineTo(x+5,-108)}
    c.strokeStyle='#4b3127';c.lineWidth=2;c.stroke();
    c.fillStyle='#f0c886';c.fillRect(-w,-108,w*2,1);
    for(let x=-w+32-shift%158;x<w;x+=158)beam(c,x,-105,x+12,-105,10);
    beam(c,-130,-132,130,-132,10);
    for(const s of [-1,1]){
      beam(c,130*s,-132,166*s,-9,9);
      beam(c,141*s,-90,118*s,-90,5);
      lantern(c,118*s,-90,t)
    }
    carrier(c,g,t,false);
    for(const s of [-1,1]){
      beam(c,130*s,-132,192*s,123,9);
      wheel(c,130*s,-132,23,shift/23);
      wheel(c,192*s,123,13,0)
    }
  }
  // 宴门。俯降跟拍，石壁、炉口、垂链由下向上掠过，暖光随井深增强。
  function descent(c,g,t,w,p){
    const drop=p*485,lip=45-drop,wall=ydArt.winch;
    c.fillStyle='#1a121a';c.fillRect(-w,-202,w*2,405);
    if(wall)for(let y=-201-(drop%245);y<201;y+=245)c.drawImage(wall,1,339,1772,546,-w,y,w*2,246);
    if(ydArt.scroll)c.drawImage(ydArt.scroll,1228,466,690,285,-225,lip,450,187);
    for(const y of [lip,lip+187])beam(c,-w,y,w,y,16);
    for(const s of [-1,1]){
      for(let y=lip-376;y<207;y+=188){
        if(y< -389)continue;
        if(ydArt.hall)c.drawImage(ydArt.hall,104,0,133,255,241*s-49,y,98,189);
        if(ydArt.store)c.drawImage(ydArt.store,520,2,105,365,322*s-31,y,62,189);
        ydGlow(c,322*s,y+96,83,'255,112,24',.38)
      }
    }
    const shade=c.createLinearGradient(0,-201,0,201);
    shade.addColorStop(0,'#0d081455');shade.addColorStop(.53,'#1d0f1a72');shade.addColorStop(1,'#5f1d0b9c');
    c.fillStyle=shade;c.fillRect(-w,-201,w*2,402);
    ydGlow(c,0,lip+127,160,'255,122,29',.49+.12*Math.sin(t*10));
    sparks(c,3,gates[2],t,w);
    for(const s of [-1,1]){
      const x=208*s;
      beam(c,x,-202,x,202,17);
      c.save();c.translate(x,0);c.rotate(Math.PI/2);
      for(let y=-202-drop%108;y<201;y+=108){
        if(wall)c.drawImage(wall,109,294,326,30,y,-8,108.5,16)
      }
      c.restore();
      beam(c,183*s,-71,183*s,122,15);
      beam(c,183*s,-86,151*s,-86,5);
      wheel(c,183*s,-71,24,-s*drop/24);
      lantern(c,151*s,-85,t)
    }
    carrier(c,g,t,true);
    for(const s of [-1,1])wheel(c,183*s,119,24,-s*drop/24);
    ydGlow(c,0,199,226,'255,88,18',.13+.47*p)
  }
  function curtain(c,w,closed){
    if(closed<=0)return;
    const dx=(1-closed)*(w+7);
    for(const side of [-1,1]){
      const x=dx*side,left=x+(side<0?-w:0);
      c.fillStyle='#111422';c.fillRect(left-1,-201,w+2,402);
      if(ydArt.scroll)c.drawImage(ydArt.scroll,455+(side<0?-365:0),344,365,430,left-1,-201,w+2,402);
      c.fillStyle='#0d101e3b';c.fillRect(left-1,-201,w+2,402);
      c.fillStyle='#c68f4e';c.fillRect(x,-201,1.5*side,402)
    }
  }
  function draw(c,g,al){
    const tr=g.crownTransfer,k=tr.from.id,a=gates[k-1];
    const t=clamp(tr.t+((al??1)-1)*TICK,0,tr.duration),edge=Math.min(t,tr.duration-t);
    const s=LH/400,w=LW/s*.5;
    c.save();c.translate(LW*.5,LH*.5);c.scale(s,s);
    if(edge>=.52){
      const p=smooth((t-.66)/(tr.duration-1.32));
      if(k===1){
        distance(c,a,t,w);road(c,a,t,w);sparks(c,k,a,t,w);
        company(c,g,t,true);parapet(c,a,t,w)
      }else if(k===2)ferry(c,g,t,w,p);
      else descent(c,g,t,w,p)
    }
    curtain(c,w,smooth(edge/.43)*smooth((.97-edge)/.37));
    c.restore()
  }
  function map(c,g,m){
    const tr=g.crownTransfer,k=tr.from.id,a=gates[k-1],p=smooth((tr.t-.52)/(tr.duration-1.04));
    const w=m.w+6,h=m.h+6,b=h-20;
    c.save();c.translate(m.x-3,m.y-3);
    c.beginPath();c.roundRect(0,0,w,h,6);c.fillStyle='#101522';c.fill();
    c.strokeStyle='#c5ac71';c.lineWidth=1.2;c.stroke();c.clip();
    if(ydArt.scroll)c.drawImage(ydArt.scroll,...a.scene,1,1,w-2,b);
    c.fillStyle='#0b101c88';c.fillRect(1,1,w-2,b);
    c.translate(w*.5,b*.5);c.rotate((k-2)*Math.PI*.5);
    const half=(k===2?w:b)*.5-9;
    c.fillStyle='#392f29';c.fillRect(-half,-6,half*2,12);
    c.strokeStyle='#d2ab61';c.strokeRect(-half,-6,half*2,12);
    const x=(p*2-1)*half;
    oval(c,x,0,6,6,'#ffd777');oval(c,x,0,4.5,4.5,'#12182b');oval(c,x,0,2.7,2.7,'#83f3ff');
    c.rotate((2-k)*Math.PI*.5);c.textBaseline='middle';
    txt(c,a.name,0,h-10-b*.5,'700 11px '+FONTS,'#f9e7bf','center',2);c.restore()
  }
  return {draw,map}
})();
function prisonTripDraw(c,g,al){prisonTripArt.draw(c,g,al)}
function prisonTripMap(c,g,m){prisonTripArt.map(c,g,m)}
