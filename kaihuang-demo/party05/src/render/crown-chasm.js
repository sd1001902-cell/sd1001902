// 第二阶段沿用王城原点和倾角。断口的轮廓来自寻路碰撞边，破碎的星盘也从原石台取纹理。
const crownChasm=(()=>{
  const ax=5850,ay=-960;
  const sin=Math.sin,cos=Math.cos;
  const fade=(v,a,b)=>rqSoft((v-a)/(b-a));
  const posts=[-1,1].map(side=>({side,x:ax+250*side,y:ay+20,broken:-2}));
  const palette=['#3b3544','#363244','#26243c','#454153','#4d4650'];
  let edge,tiles;
  function shape(c,p){
    c.beginPath();c.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1])
  }
  function stroke(c,s,w){
    c.strokeStyle=s;c.lineWidth=w;c.stroke()
  }
  function fill(c,s){
    c.closePath();c.fillStyle=s;c.fill()
  }
  function mouth(c,outer){
    shape(c,edge);c.closePath();
    if(outer)c.rect(-1470,-710,2940,2020)
  }
  function prepare(){
    edge=[[-285,-185],...CROWN_CHASM.map(([x,y])=>[x,y*KY]),[285,-185]];
    // 板块共用裂纹顶点，在第一拍仍能完整拼回星盘，随后绕各自的重心翻转。
    const rows=Array.from({length:5},(_,i)=>Array.from({length:6},(_,j)=>[
      (j-2.5)*126+23*cos(i*7+j*4.8),-213+89*i+17*sin(j*8.4+i*3.2)
    ]));
    tiles=[];
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
      const v=[rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j]];
      const x=v.reduce((n,p)=>n+p[0],0)/4,y=v.reduce((n,p)=>n+p[1],0)/4;
      const id=i*5+j;
      tiles.push({x,y,id,v:v.map(p=>[p[0]-x,p[1]-y]),delay:.08*i+.18*Math.abs(x)/255+.035*sin(id*86)})
    }
  }
  function part(c,img,{x,y,id,v,delay},age){
    const t=Math.max(0,age-delay);
    if(t>1.25)return;
    const k=sin(id*63),w=cos(id*37);
    // 带厚度的碎石绕两条水平轴翻滚，纵深和垂直落差分开投影。
    const roll=t*(k*1.85+.48),pitch=t*(-1.48+w*.86);
    const A=cos(roll),B=sin(roll),C=cos(pitch),D=sin(pitch);
    const sky=Math.sqrt(1-KY*KY),depth=C*sky-D*KY;
    const ux=A,uy=B*depth,vx=0,vy=C+D*sky/KY;
    const hx=-B*34,hy=A*depth*34;
    const dx=x+t*(w*73-x*.43),dy=y+t*(k*55-42)+t*t*437;
    c.save();c.translate(dx,dy);c.rotate(k*t*.52);
    c.globalAlpha=1-fade(dy,72,158);
    const q=v.map(p=>[p[0]*ux+p[1]*vx,p[0]*uy+p[1]*vy]);
    for(let i=0;i<4;i++){
      const a=q[i],b=q[(i+1)%4];
      shape(c,[a,b,[b[0]+hx,b[1]+hy],[a[0]+hx,a[1]+hy]]);
      fill(c,palette[(i+id)%5]);stroke(c,'#171321',2)
    }
    if(vy*ux>0){
      c.save();c.transform(ux,uy,vx,vy,0,0);shape(c,v);c.closePath();c.clip();
      c.drawImage(img,950+(x-98)/1.18,280+((y-85)/KY+230)/2.96,196/1.18,170/(KY*2.96),-98,-85,196,170);
      c.fillStyle='rgba(9,7,19,'+Math.min(.85,t*1.05)+')';c.fillRect(-98,-85,196,170);
      c.restore()
    }else{shape(c,q);fill(c,'#242032')}
    shape(c,q);c.closePath();stroke(c,'#201521',3);
    c.beginPath();c.moveTo(...q[3]);c.lineTo(...q[2]);stroke(c,t<.3?'#ffb95e':'#aa8669',2.3);
    c.restore()
  }
  function chunk(c,x,y,r,a,i){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    shape(c,[[-1,.3],[-.83,-.42],[.47,-.77],[1,-.26],[.81,.58],[-.52,.67]]);
    fill(c,palette[i%5]);stroke(c,'#180f1b',.14);
    shape(c,[[-1,.3],[-.83,-.42],[.47,-.77],[1,-.26],[.6,.02],[-.59,.2]]);
    fill(c,i%4===0?'#c99a6a':'#878294');
    shape(c,[[-.84,-.38],[.43,-.7],[.13,-.51]]);fill(c,'#e9cc98');
    c.restore()
  }
  // 透过缺口看见两侧拱墩和倾斜的砖面。垂下来的链条随两次冲击作阻尼摆动。
  function masonry(c,t,age,land){
    const shade=c.createLinearGradient(0,-155,0,119);
    shade.addColorStop(0,'#19132800');shade.addColorStop(.46,'#19133150');shade.addColorStop(1,'#08051be8');
    c.fillStyle=shade;c.fillRect(-296,-185,592,309);
    for(let s=-1;s<=1;s+=2){
      c.save();c.scale(s,1);
      shape(c,[[249,-161],[214,-145],[194,-92],[173,78],[165,141],[273,141]]);
      fill(c,'#131326');stroke(c,'#0a0923',4);
      for(let j=0;j<8;j++){
        const x=223-j*7,y=j*34-142,tip=x-15*cos(j*6+s*7)-6;
        shape(c,[[x,y],[265,y-3],[265,y+33],[tip,y+36],[tip-3,y+7]]);
        fill(c,palette[(j+2+s)%5]);stroke(c,'#181527',2.5);
        shape(c,[[tip,y+36],[tip-3,y+7],[x,y],[x+5,y+30]]);fill(c,'#232137');
        shape(c,[[tip-3,y+7],[x,y],[261,y-2]]);stroke(c,'#79604b',1.9)
      }
      const swing=h=>h<0?0:Math.exp(-h*1.23)*sin(h*6.1);
      const a=.21+.62*swing(age)+.48*swing(land)+.045*sin(t*2.7+s);
      let x=235,y=-116+16*s;
      for(let i=0;i<(s<0?10:8);i++){
        const b=a+.22*sin(i*.3+age*3)*Math.exp(-age*.78);
        x-=13*sin(b);y+=13*cos(b);
        c.beginPath();c.ellipse(x,y,i%2?3:6,10,b,0,TAU);
        stroke(c,'#100d1a',6);stroke(c,i%2?'#865331':'#d99b56',3);
      }
      c.restore()
    }
  }
  function fissures(c,t,motion,age){
    c.save();
    if(age<0){
      if(motion<.02){c.restore();return}
      c.globalAlpha=motion;
      mouth(c,false);
      const a=c.createLinearGradient(0,-150,0,80);
      a.addColorStop(0,'#da3e0b00');a.addColorStop(1,'#ff490e2c');
      c.fillStyle=a;c.fill();
      c.save();c.clip();
      // 凹形女墙背后是天空，裂缝只画到石板外缘。
      shape(c,[[-289,-179],[-200,-151],[-95,-132],[0,-127],[101,-136],[209,-154],[287,-175],[305,168],[-305,168]]);
      c.closePath();c.clip();
      for(const p of tiles)if(Math.abs(p.x)<270&&p.y<156){
        c.save();c.translate(p.x,p.y);shape(c,p.v);
        stroke(c,'#211220bb',5);stroke(c,'#f79c4788',1.5);c.restore()
      }
      c.restore()
    }
    shape(c,edge);stroke(c,'#0c0a18bb',15);stroke(c,'#6c4939',7);
    stroke(c,age<.5?'#ffc565':'#bb967a',2.8);
    for(let j=1;j<edge.length;j++){
      const [x,y]=edge[j-1],[u,v]=edge[j];
      const length=Math.hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
      if(y> -148&&j%2){
        const d=42+17*sin(j*7);
        shape(c,[[x,y],[x-dy*14,y+dx*14],[x-dy*22+dx*13,y+dx*22+dy*13],[x-dy*d,y+dx*d]]);
        stroke(c,'#231b2c',5);stroke(c,'#ad714a',1.25)
      }
      if(age<0)continue;
      const n=Math.ceil(length/16);
      for(let i=0;i<n;i++){
        const seed=i*97+j*31,k=(i+.5)/n;
        const h=2+cos(seed)*6;
        chunk(c,x+(u-x)*k-dy*h,y+(v-y)*k+dx*h,8+4*sin(seed),Math.atan2(dy,dx)+.42*cos(seed),seed)
      }
    }
    c.restore()
  }
  function shock(c,t,landing){
    if(t<0||t>1.55)return;
    c.save();
    const ox=landing?0:18,oy=landing?81:-75;
    const force=landing ? .78 : 1;
    if(t<.47){
      const f=t/.47;
      c.globalAlpha=1-f;
      crownFire(c,ox,oy,254*force,'#ffcb86d9');
      c.beginPath();c.ellipse(ox,oy,355*f,195*f,0,0,TAU);stroke(c,'#ffdc9abd',13-10*f)
    }
    for(let i=0;i<39;i++){
      const a=i*2.39996,u=(i*71%61)/61,x=(landing?140:193)*cos(a),y=(landing?65:94)*sin(a);
      const p=(t-i%5*.048)/1.12;
      if(p>0&&p<1){
        c.globalAlpha=Math.sin(Math.min(p*4,1)*1.571)*(1-p)*.82;
        const k=1+p*.87;
        crownFire(c,ox+x*k,(landing?65:-11)+y*k-115*p,(42+u*70)*(1+p),i%4?'#968691d4':'#fed8a5c5')
      }
      const age=t-i%5*.038;
      if(age<0)continue;
      const flight=.51+u*.59,j=age/flight;
      if(j>1.31)continue;
      const span=(.97+.8*u)*Math.min(j,1)+.08*Math.max(0,j-1);
      const px=x*(.43+span*force),py=y*(.41+span*.85)+(landing?70:0);
      const h=(j<1?j*(1-j):.09*(j-1)*(1.31-j)*9)*(262+u*382)*force;
      c.globalAlpha=1-fade(j,.92,1.31);
      if(py>105||Math.abs(px)>241){
        c.fillStyle='#120d238a';c.beginPath();c.ellipse(px,py,10,5,0,0,TAU);c.fill()
      }
      chunk(c,px,py-h,5+u*12,a+j*5,i)
    }
    c.restore()
  }
  function smolder(c,t,age,land){
    const state=fade(age,.13,.62),sting=land>=0?1-fade(land,0,1.6):0;
    c.save();c.globalAlpha=state;
    for(const i of [3,8,12,16,23,29,34,36]){
      const [x,y]=edge[i],r=25+7*sin(i*53+t*9)+36*sting;
      crownFire(c,x,y,r,'#ff4b0aba');
      for(let j=0;j<4;j++){
        const a=t*4+i*7.34+j*4.1,p=(t*1.28+i*.32+j*.26)%1;
        c.globalAlpha=state*(1-p);
        const u=x+11*sin(a*.67),v=y-p*(43+sting*37);
        shape(c,[[u-4,v],[u+4*sin(a),v-16*(1-p)],[u+4,v+1]]);
        fill(c,j%2?'#ff902b':'#ffdc8a');
      }
      c.globalAlpha=state
    }
    c.restore()
  }
  // 黑焰的伤害线就是实战宽度，向外侧扩散的火舌只在可站立的台面内绘制。
  function siegeFire(c,t,m,opacity){
    // 只减淡黑焰外侧的烟尘和碎火，沿碰撞边的火舌、掩体、伤害线与方向全部保留。
    const p=m.fireEdge,lite=typeof G!=='undefined'&&!!G&&khSampleMode(G)==='dragon';
    if(!p)return;
    c.save();
    shape(c,CROWN_FOOT.map(([x,y])=>[x,y*KY]));c.closePath();c.clip();
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);c.translate(p,0);
      c.globalAlpha=opacity;
      const haze=c.createLinearGradient(-14,0,240,0);
      for(const [a,b] of [[0,'#ff6d2800'],[.055,'#ff5027bf'],[.14,'#8318308e'],[.49,'#350f277d'],[1,'#13091b96']])haze.addColorStop(a,b);
      c.fillStyle=haze;c.fillRect(-14,-210,700,680);
      // 石砖裂缝的火星与背后的紫黑烟尘向相反方向漂移。
      for(let j=0;j<(FX.low?18:lite?22:36);j++){
        const phase=(t*.43+j*.635)%1,u=j*37.24+sign*18;
        const y=-150+((j*167)%604)-phase*52;
        const x=27+((j*73)%222)+sin(phase*4+u)*24;
        c.globalAlpha=opacity*sin(PI*phase);
        crownFire(c,x,y,45+phase*87,j%4?'#180a249d':'#fa2b0b77')
      }
      // 炭化地砖下仍可见岩浆细脉，火星在裂缝上方抛起。
      for(let j=0;j<(FX.low?10:lite?13:22);j++){
        let x=42+(j*97%298),y=(j*173%568)-142;
        const k=sin(j*71.3+sign*33),age=(t*.72+j*.431)%1;
        c.globalAlpha=opacity*(.5+.3*sin(t*3+j));
        c.beginPath();c.moveTo(x,y);
        for(let i=0;i<7;i++){
          x+=6+14*cos(j+i*4.31);y+=12*k+10*sin(11.41*i+j);
          c.lineTo(x,y)
        }
        stroke(c,'#2e0c1d',5);stroke(c,'#ff782f',2.5);
        c.globalAlpha=opacity*sin(PI*age);
        const tx=x-24*age+12*k,ty=y-age*78;
        c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+5,ty+7);stroke(c,'#ff622c',4);
        c.fillStyle='#ffc07a';c.fillRect(tx,ty,3,4)
      }
      c.globalAlpha=opacity;c.beginPath();c.moveTo(0,-185);
      for(let i=0;i<=44;i++)c.lineTo(4*cos(i*5.8+t*6)+3*sin(i*4+t*4),i*15-185);
      stroke(c,'#90261c',9);stroke(c,'#ffb451',3);
      for(let j=0;j<44;j++){
        const k=j*72.22+sign*16,r=(t*1.47+j*.734)%1;
        const y=j*14-174,h=32+15*sin(k+t*9)+15*cos(k+t*5);
        const x=6+Math.abs(13*sin(k+t*2)),w=(j%3)*7;
        c.globalAlpha=opacity*.92;
        c.beginPath();c.moveTo(x-9,y);
        c.bezierCurveTo(x+10,y-8,x-w,y-h*.39,x+5+w,y-h);
        c.bezierCurveTo(x-2+w,y-h*.39,x+29,y-9,x+16,y+6);
        fill(c,j%3?'#ff4c13b9':'#cb2448bc');
        c.globalAlpha=opacity*(1-r);c.fillStyle=j%3?'#ffdd79':'#ff7218';
        c.fillRect(x+23*sin(k+5*r)+12*r,y-r*70,4,8)
      }
      c.restore()
    }
    c.restore()
  }
  // 血条跟随上方战斗提示，避免移动的龙尾或锁链挡住剩余翼根生命。
  function wingMeters(c,g,n,m){
    const j=n?.cast;
    if(j?.kind!=='wing')return;
    c.save();c.setTransform(PXS,0,0,PXS,0,0);
    c.translate(LW*.5,68+Math.min(24,HUD.stH||0));c.scale(.38,.38);
    c.globalAlpha=fade(g.t-m.hitAt,0,.45);
    shape(c,[[-216,0],[-198,-31],[198,-31],[216,0],[198,32],[-198,32]]);
    fill(c,'#100d1bce');stroke(c,'#987045bf',2.3);
    c.font='bold 30px '+FONT;c.textAlign='center';c.textBaseline='middle';
    for(const sign of [-1,1]){
      const side=sign<0?1:2,w=g.byId[j.parts[side]];
      const k=w?.alive?w.hp/w.hpMax:0,x=sign*101;
      const color=k?(m.chain?'#ff8166':'#ffdf9d'):'#99ffdf';
      c.beginPath();c.moveTo(sign*16,17);c.lineTo(sign*184,17);
      stroke(c,'#080916',15);stroke(c,'#594436',8);
      if(k){
        c.beginPath();c.moveTo(sign*16,17);c.lineTo(sign*(16+168*k),17);stroke(c,color,7)
      }
      const label=(sign<0?'左翼':'右翼')+(k?' '+Math.ceil(k*100)+'%':'已断');
      c.strokeStyle='#190e1d';c.lineWidth=7;c.strokeText(label,x,-8);
      c.fillStyle=color;c.fillText(label,x,-8)
    }
    c.restore()
  }
  function drawChain(c,g,m,opacity){
    const h=m.chain,t=g.t;
    if(!h)return;
    const age=t-h.t;
    const left=h.side===1,lock=!!h.latched,catching=h.hold>0;
    const x=h.x-ax,y=(h.y-ay)*KY;
    const tx=left?370:-370,ty=-83*KY-13;
    const progress=lock?fade(t-h.latched,0,.24):0;
    const shade=lock?'#9cffe1':'#ffdb80';
    c.save();
    c.globalAlpha=opacity*fade(age,0,.32)*(h.missed?1-fade(t-h.missed,0,.45):1);
    // 牵制前链条垂落，拉紧时随剩余翼根绷直。
    const slack=(1-progress)*(91+6*sin(t*6)),dx=tx-x,dy=ty-y;
    for(let i=0;i<36;i++){
      const r=i/36;
      if(r>fade(age,0,.48))break;
      const py=y+dy*r+slack*4*r*(1-r);
      c.beginPath();c.ellipse(x+dx*r,py,11,i%2?3:6,Math.atan2(dy+4*slack*(1-2*r),dx),0,TAU);
      stroke(c,'#100919',7);stroke(c,i%2?'#905533':shade,3.4)
    }
    c.save();c.translate(x,y);c.scale(1,KY);
    c.beginPath();c.arc(0,0,h.r,0,TAU);fill(c,lock?'#29bfac69':'#f3a02789');
    stroke(c,'#241129',10);stroke(c,shade,5);
    if(catching){
      c.beginPath();c.arc(0,0,h.r+9,-PI/2,TAU*h.hold-PI/2);stroke(c,'#f6ffdc',7)
    }
    c.rotate(t*.78);
    for(let i=0;i<6;i++){c.rotate(PI/3);ntThroneGem(c,0,-h.r,10,shade)}
    c.restore();
    if(!lock){
      const k=10*sin(7*t);
      shape(c,[[x-24,y-69+k],[x,y-47+k],[x+24,y-69+k],[x,y-59+k]]);fill(c,shade);stroke(c,'#231022',3)
    }else if(t-h.latched<.68){
      const r=(t-h.latched)/.68;
      crownFire(c,x+dx*r,y+dy*r,59,'#a3ffcfdd')
    }
    c.restore()
  }
  return function crownChasm(c,g,b,n){
    const img=khVistaPic(g,'citadel'),m=n?.breach||g.crownFallen?.breach,t=g.t;
    if(!img||!m)return;
    if(!edge)prepare();
    const age=m.breakAt?t-m.breakAt:-1,land=m.landAt?t-m.landAt:-1;
    const local=()=>{c.translate(ax,ay);c.scale(1,1/KY)};
    c.save();
    if(age>=0){
      local();mouth(c,true);c.clip('evenodd');
      c.scale(1,KY);c.translate(-ax,-ay)
    }
    crownSiege.terrace(c,g);
    c.restore();
    c.save();
    // 柱基原样保留。裂开后中间的残片跌入断面，外侧石座留在各自露台上。
    if(age>=0){
      local();mouth(c,true);c.clip('evenodd')
    }
    c.setTransform(PXS,0,0,PXS,0,0);
    // 已倒塌的柱子沿用原撞击帧。仍在燃烧的守火柱等桥面实际崩裂时才碎。
    const pillars=n?.drake?.posts?.map(p=>p.broken||!m.breakAt?p:{...p,broken:m.breakAt})||posts;
    crownPillars(c,g,b?.alive?b:{alive:true,mob:'nt_dragon'},{stage:1,pillars});
    c.restore();
    c.save();local();
    c.lineCap=c.lineJoin='round';
    if(age>=0){
      c.save();mouth(c,false);c.clip();
      masonry(c,t,age,land);
      if(age<1.77)for(const p of tiles)part(c,img,p,age);
      c.restore()
    }
    fissures(c,t,fade(t-m.start,1.58,4.45),age);
    if(age>=0){
      smolder(c,t,age,land);shock(c,age,false);shock(c,land,true);
      if(m.hitAt&&!m.fallAt){
        const opacity=m.broken.every(Boolean)?1-fade(t-Math.max(...m.broken),0,.54):fade(t-m.hitAt,0,1.1);
        siegeFire(c,t,m,opacity);drawChain(c,g,m,opacity);wingMeters(c,g,n,m)
      }
    }
    c.restore()
  }
})();
