  // 全部轮廓为地图局部坐标，在原画上直接绘制。坡上只放贴地物，不增加障碍。
  function oval(c,col,x,y,w,h,a=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,turn);c.fill()
  }
  function arc(c,col,w,x,y,m,n,X,Y){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,X,Y);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function chip(c,x,y,r,col,light){
    oval(c,'#20181955',x+.28,y+.38,r,r*.64,.18);
    oval(c,col,x,y,r,r*.62,.18);
    oval(c,light,x-.17*r,y-r*.23,r*.62,r*.18,.15)
  }
  function frond(c,x,y,dx,dy,w,col,rib){
    c.fillStyle=col;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.4+w,y+dy*.8,x+dx,y+dy);
    c.quadraticCurveTo(x+dx*.35-w,y+dy*.73,x,y);c.fill();
    arc(c,rib,.26,x,y,x+dx*.4,y+dy*.8,x+dx*.84,y+dy*.93)
  }
  // 小片水蓼、香蒲和碎卵石。只长在预选的岸脚和岛根。
  function bank(c,[x,y,a],t,low,d){
    if(d)return;
    const wind=low?0:.55*sin(t*1.6+x);
    c.scale(a<0?-.74:.74,.74+.14*sin(x));
    oval(c,'#31291643',0,0,9,2.2);
    for(let i=0;i<7;i++){
      const h=4+3*cos(8*i+y),u=(i-3)*1.4;
      frond(c,u,0,u*1.35+wind,-h-2,1.6,i%2?'#7b803d':'#526936','#c4b568')
    }
    for(let i=0;i<3;i++){
      const u=i*2-1,v=-9-3*cos(i*7+a);
      arc(c,'#4b542c',.42,u,.4,u-1,v*.67,u+wind,v);
      oval(c,'#633f23',u+wind,v,.67,2.1,-.14);
      oval(c,'#d4a951',u+wind-.24,v-.5,.21,1.44,-.14)
    }
    chip(c,-5,0,2.4,'#817661','#c7bf99');
    chip(c,-2,1.2,1.4,'#837b69','#e5d5ae');
    chip(c,4,.9,1.1,'#9b8258','#ddbd80')
  }
  // 落羽的主干和分叉，双禽崖留下成对向巢边延伸的三趾印。
  function plumage(c,[x,y,a,hot],t,low,d){
    if(d)return;
    c.rotate(a);c.scale(.72,.72);
    for(let i=0;i<5;i++){
      const u=-14+i*6.7,v=(i%2?2:-2)+sin(i+x);
      c.globalAlpha*=.89;
      for(let j=-1;j<=1;j++){
        const p=u+(j?1.55:2.1);
        arc(c,'#e0cba178',.45,u,v+.34,p-.86,v+.35+j*.9,p,v+.4+j*1.55);
        arc(c,'#362820ad',.57,u,v,p-.86,v+j*.9,p,v+j*1.55)
      }
    }
    c.translate(6,8);c.rotate(-.86+.38*cos(x));c.globalAlpha*=1.53;
    oval(c,'#251d234e',0,.8,8,1.7,-.05);
    c.fillStyle=hot?'#a44a2a':'#a69c89';c.beginPath();c.moveTo(-6,.3);
    c.bezierCurveTo(-3,-3,1,-3.3,8,-1.2);
    c.quadraticCurveTo(4,2,1,1.8);c.lineTo(.5,.9);c.lineTo(.4,2);
    c.quadraticCurveTo(-4,2.7,-6,.3);c.fill();
    if(!low)for(let i=-4;i<5;i++){
      arc(c,hot?'#e5833c':'#e9ddbe',.53,i,0,i+.8,-.7,i+2,-1.8+.025*i*i)
    }
    arc(c,'#493732',.6,-8,.77,0,-.05,7,-.87);
    arc(c,'#ebd4a6',.35,-8,.45,0,-.42,7,-1.1)
  }
  // 墙脚旧瓦，釉面只留一侧高光。苔边和裂痕顺着碎片延伸。
  function tiles(c,[x,y,a],t,low,d){
    if(d)return;
    c.rotate(a);c.scale(.82,.55);c.globalAlpha*=.86;
    for(let j=0;j<8;j++){
      const X=cos(4.6*j+x)*12,Y=3*sin(j*2+y);
      oval(c,'#292d226b',X,Y,3.7,1.9,.1);
      oval(c,j%2?'#627245b8':'#69744aa6',X-.24,Y-.5,2.8,1.3,.18);
      chip(c,X+1,Y+1,.5+j%3*.31,'#595e4c','#b1a376')
    }
    for(let i=0;i<3;i++){
      c.save();c.translate(6.8*i-6,(i===2?-3:1));c.rotate(2*i+x);
      const s=i===0?1:i===1?.74:.46;c.scale(s,s);
      c.beginPath();c.moveTo(-4,-2.5);c.lineTo(1,-3.4);c.lineTo(4,1.5);
      c.lineTo(1.6,1);c.lineTo(-1,3.4);c.closePath();
      c.strokeStyle='#292318a3';c.lineWidth=1.6;c.stroke();
      c.fillStyle=i===1?'#535458':'#39585a';c.fill();
      arc(c,'#91afa6',.64,-4,-2.5,-1,-3,1,-3.4);
      arc(c,'#ab8754',.7,-2,1,1,0,1.9,-1.6);
      c.restore()
    }
    if(!low)for(let j=0;j<5;j++){
      const u=cos(j+x)*13,v=sin(j+x)*3;
      frond(c,u,v,-3+1.4*j,-4-j%3,1.7,'#5c743e','#afab60')
    }
  }
  // 浅积水反照檐灯。波弧短而断续，防止误读成圆形战斗指示。
  function eaves(c,[x,y,a,warm],t,low,d){
    if(d)return;
    c.rotate(a);c.scale(.86+.16*sin(x),.52);
    const hue=warm?'#ffbd6d':'#78dfda';
    c.beginPath();c.moveTo(-22,-2);
    c.bezierCurveTo(-7,-5,-16,-11,8,-7);c.bezierCurveTo(31,-7,11,-2,25,0);
    c.bezierCurveTo(31,4,4,3,6,8);c.bezierCurveTo(-4,11,-23,7,-9,5);
    c.quadraticCurveTo(-3,1,-22,-2);
    c.fillStyle='#142e354b';c.fill();
    arc(c,'#bdcfbf68',.49,-18,-1.4,-1,1,-9,5);
    arc(c,'#bdcfbf49',.54,7,7,6,4,19,3);
    const f=low?0:t;
    for(let i=0;i<9;i++){
      const u=sin(x+4*i+f*1.3)*2,v=i*1.38-6.2;
      arc(c,hue+(i%3?'49':'7c'),.45,u-3,v,u,v+.31,u+2+sin(i*5),v)
    }
    if(low)return;
    const k=(t*.48+x*.37)%1,r=k*9;
    c.globalAlpha*=.42*sin(k*PI);
    arc(c,hue,.5,-r,0,-r*.6,r*1.8,r*.92,r*.25);
    arc(c,hue,.35,-r*.68,-r*.41,0,-r*1.2,r,-r*.1)
  }
  // 雷鼓台周围的黑岩裂隙与残铆，颜色取自鼓台外沿。薄雾只掠过水泽的远端。
  function basalt(c,[x,y,a],t,low,d){
    if(d)return;
    c.rotate(a);
    // 侵蚀层由大小、断面方向不同的玄武岩鳞片组成，中间露出少许铜绿。
    c.scale(.86,.65);
    const n=low?6:10;
    for(let j=0;j<n;j++){
      const u=sin(x+j*2.4)*14,v=sin(j*4.18+y)*4+u*.16,r=.73+1.6*cos(j+x)**2;
      chip(c,u,v,r,'#434144','#777374');
      if(!low&&j%2){
        arc(c,'#373030bb',.48,u,v,u+1,v-2,u+3,v-1.2);
        arc(c,'#ab99927b',.31,u,v+.4,u+1,v-1.6,u+3,v-.8)
      }
    }
    c.rotate(-a);
    oval(c,'#2a2321bb',1,1,3.3,2.7);
    oval(c,'#50605b',0,0,3.2,2.7);
    oval(c,'#49433a',0,-.37,2.36,2.12);
    chip(c,-.38,-.65,1.67,'#786143','#b59c6e')
  }
  function ginkgo(c,[x,y,a],t,low,d){
    if(d)return;
    // 风把扇形叶扫到墙角。两瓣之间留一条缺口，碎片大小和朝向随落点变化。
    for(let i=0;i<(low?4:8);i++){
      const u=cos(i*4.26+y)*19,v=sin(i*2.11+x)*6+u*a;
      const r=1+.38*cos(i*3.57+x);
      oval(c,'#171c1e58',u+.6,v+.4,2.74*r,1.37*r);
      c.save();c.translate(u,v);c.scale(r,r*.71);c.rotate(i*2.47+x);
      arc(c,'#98612e',.33,.1,2.52,.24,1,0,0);
      c.beginPath();c.moveTo(0,1);c.lineTo(-2.9,-1.5);c.quadraticCurveTo(-2.4,-3.15,-.6,-3);
      c.lineTo(-.32,-1.4);c.lineTo(.03,-3.1);c.quadraticCurveTo(1.92,-3.4,2.98,-1.64);
      c.closePath();c.fillStyle=i%3?'#c88b40c7':'#a34f30d1';c.fill();
      arc(c,'#f3cd72af',.29,-2.77,-1.51,-2.46,-2.7,-.83,-2.85);
      arc(c,'#79442496',.27,0,.72,.6,-1.3,1.47,-2.57);c.restore()
    }
  }
  function veil(c,[x,y,a],t,low){
    if(low)return;
    c.rotate(a);c.scale(1,.23);
    for(let i=0;i<3;i++){
      const u=19*sin(.24*t+x+i)+26*(i-1),v=19*cos(i*8+y+.34*t),w=42+i*7;
      const grad=c.createRadialGradient(u,v,0,u,v,w);
      grad.addColorStop(0,'#badcdb23');grad.addColorStop(.5,'#badcdb13');grad.addColorStop(1,'#9bcacf00');
      c.fillStyle=grad;c.fillRect(u-w,v-w,w*2,w*2)
    }
  }
  // 潮间带半埋的海星、螺壳和红褐色碎砂。进水后褪色。
  function wrack(c,[x,y,a],t,low,d){
    c.rotate(a+.32*cos(y));
    const s=.52+.105*sin(x);
    c.scale(s,s);c.globalAlpha*=d===2?.29:d?.46:.81;
    for(let j=0;j<10;j++)chip(c,8*cos(x+j*2),5*sin(x+j*1.4),.32+j%4*.15,'#856345','#eed19e');
    c.save();c.scale(1,.72);
    if(x%3!==1)for(let i=0;i<5;i++){
      c.rotate(turn/5);
      arc(c,'#74462c8c',2.4,.1,.6,2,1.2,4.3,.2);
      arc(c,d?'#c18b5a':'#b65c33',1.84,0,0,1.6,.6,4.1,-.13);
      arc(c,'#f3b266',.5,-.1,-.6,1,-.24,3.8,-.65);
      chip(c,2.25,-.1,.35,'#8a4a28','#ebad76')
    }
    c.restore();if(y%3===0&&x%3!==1)return;
    c.translate(6+2*cos(x),2.7);c.rotate(.4);
    oval(c,'#563d2b9e',0,.54,2.7,2);
    oval(c,'#dcbe8b',-.2,.05,2.44,1.8);
    arc(c,'#91633b',.53,-2,0,-.6,-2.2,.75,-.4);
    arc(c,'#89633d',.45,.75,-.4,1,1,-.7,.42);
    oval(c,'#fff1c6',-1,-.7,.58,.38)
  }
  function rope(c,[x,y,a],t,low,d){
    if(d)return;
    c.rotate(a);c.scale(.68,.42);c.globalAlpha*=.76;
    for(const [w,col,v] of [[2.6,'#26160989',1.3],[2.25,'#65462c',0],[1.35,'#b78d53',-.22],[.4,'#efd6a1',-.7]]){
      arc(c,col,w,-18,4+v,-3,6+v,4,-4+v);
      arc(c,col,w,4,-4+v,9,-11+v,11,-3+v);
      arc(c,col,w,11,-3+v,13,5+v,0,v);
      arc(c,col,w,0,v,-9,-4+v,-12,1+v)
    }
    if(!low)for(let i=0;i<13;i++){
      const k=i/13,u=-18+30*k-8*k*k,v=4+4*k-12*k*k;
      arc(c,'#49321daa',.51,u-.48,v-1,u+.6,v-.42,u+.55,v+.88)
    }
    for(let j=-1;j<3;j++)arc(c,'#99734b',.46,-12,1,-13+j*.2,2,-15+j,1+j)
  }
