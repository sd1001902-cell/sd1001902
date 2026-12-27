// 晨钟在光圈的外侧显现，给左右移动的接光人留出一条通道。这里的 y 已经投影到屏幕。
const crownChimes=(()=>{
  const PI=Math.PI,sin=Math.sin,cos=Math.cos;
  const rise=(v,a,b)=>rqSoft((v-a)/(b-a));
  function path(c,p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  }
  function ink(c,col,w){
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function paint(c,col,edge,w=2){
    c.closePath();c.fillStyle=col;c.fill();
    if(edge)ink(c,edge,w)
  }
  function disc(c,x,y,w,h,col,edge,hair){
    c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);paint(c,col,edge,hair)
  }
  function metal(c,w,colors){
    const g=c.createLinearGradient(-w,0,w,0);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g
  }
  function star(c,x,y,h,glow){
    c.save();c.translate(x,y);c.scale(h,h);
    path(c,[0,-1,.16,-.19,.72,0,.16,.16,0,1,-.16,.16,-.72,0,-.16,-.18]);
    paint(c,glow?'#fff9bd':'#d79859','#6a3935',.082);c.restore()
  }
  // 石质尖拱、两侧扶壁与钟架不随钟身摇摆。
  function arch(c,hot){
    const rim=hot?'#ffd789':'#b18c6a';
    c.beginPath();c.moveTo(-54,32);c.lineTo(-54,-36);
    c.quadraticCurveTo(-54,-66,0,-91);c.quadraticCurveTo(54,-66,54,-36);c.lineTo(54,32);
    ink(c,'#211a2d',16);ink(c,rim,11);ink(c,'#3e3245',6);
    path(c,[-51,-52,0,-83,51,-52,43,-45,-43,-45]);paint(c,'#312337',rim);
    path(c,[-53,-45,53,-45]);ink(c,'#241926',12);ink(c,rim,6);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      path(c,[45,33,49,-37,48,-55,54,-77,61,-55,60,-35,64,11,72,35,66,48,46,48]);
      paint(c,'#373248','#181526',4);
      path(c,[47,34,55,-6,55,-50,59,-51,62,9,69,32,57,45]);paint(c,'#766574');
      path(c,[47,-42,54,-74,61,-42,54,-34]);paint(c,'#745041',rim,2.6);
      path(c,[50,26,54,-20,59,26,55,37]);paint(c,hot?'#ffe5a2':'#837a98',rim);
      path(c,[45,43,67,43,73,53,42,53]);paint(c,'#393040',rim);
      c.restore()
    }
    path(c,[0,-101,15,-76,0,-55,-15,-76]);paint(c,'#4b2c3c',rim,3);
    star(c,0,-76,18,hot)
  }
  // 双轴悬挂。外壳先行，内侧钟舌稍后撞向另一端。
  function bell(c,a,pendulum,hot){
    const shell=metal(c,37,hot?['#6d321b','#ffad3d','#ffed9a','#ce7423','#833616','#ffd570']:
      ['#372639','#926045','#e4b476','#8c5640','#4b2a2e','#b27b50']);
    const gold=hot?'#fff1a4':'#c99252';
    c.save();c.translate(0,-45);c.rotate(a);
    path(c,[0,1,0,13]);ink(c,'#34192a',14);ink(c,gold,7);
    disc(c,0,0,7,7,'#683a34',gold,2.5);
    c.beginPath();c.moveTo(-42,64);
    c.bezierCurveTo(-19,52,-36,11,-6,10);c.lineTo(6,10);
    c.bezierCurveTo(36,11,19,52,42,64);c.lineTo(42,70);c.lineTo(-42,70);
    paint(c,shell,'#1f1421',4);
    for(const y of [23,54,60]){
      const w=y===23?21:y===54?29:34;
      c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y-5,w,y);
      ink(c,'#622b25',4);ink(c,gold,2)
    }
    disc(c,0,36,11,14,'#813522',gold,2);
    star(c,0,36,12,hot);
    disc(c,0,69,43,8,'#381925','#271523',5);
    disc(c,0,69,41,7,hot?'#bd5217':'#4c2532',gold,3);
    c.save();c.translate(0,66);c.rotate(pendulum);
    path(c,[0,-2,0,17]);ink(c,gold,5);
    disc(c,0,18,8,8,shell,'#442223',2);
    c.restore();c.restore()
  }
  // 光束的起点是钟舌或实际接光点，终点始终跟随胸甲。完整收束后再在命中处迸出火星。
  function ray(c,x,y,tx,ty,age){
    if(age<0||age>1.09)return;
    const p=rise(age,0,.24),h=age-.24,k=1-rise(age,.34,1.09);
    const u=x+(tx-x)*p,v=y+(ty-y)*p;
    c.save();c.globalAlpha*=k;
    path(c,[x,y,u,v]);ink(c,'#ff892334',29);ink(c,'#ffbb3796',13);ink(c,'#fff9c6',4.3);
    crownFire(c,u,v,48,'#ffda66e2');star(c,u,v,24,true);
    if(h>0){
      for(let i=0;i<12;i++){
        const a=2.3999*i,r=(46+i%4*20)*Math.min(1,h*2.4);
        const x1=tx+r*cos(a),y1=ty+sin(a)*r;
        path(c,[x1,y1,x1-18*k*cos(a),y1-18*k*sin(a)]);ink(c,'#ffedac',3.5)
      }
    }
    c.restore()
  }
  function guide(c,x,y,m,t,alpha){
    const u=m.x-5850,v=(m.y+960)*KY;
    c.save();c.globalAlpha*=alpha;
    path(c,[x-4,y,x+4,y,u+23,v,u-23,v]);paint(c,'#ffd55242');
    path(c,[x,y,u,v]);ink(c,'#ffb03b69',11);ink(c,'#fff1a2da',3);
    for(let j=0;j<3;j++){
      const p=(t*1.48+j/3)%1;
      star(c,x+(u-x)*p,y+(v-y)*p,10,true)
    }
    if(m.hold>0){
      c.beginPath();c.ellipse(u,v,m.r,m.r*KY,0,-PI/2,-PI/2+2*PI*m.hold);
      ink(c,'#fffac7',5)
    }
    c.restore()
  }
  function chimes(c,g,n,heartY){
    const z=n?.breach||g.crownFallen?.breach;
    if(!z?.bells)return;
    const t=g.t,age=t-z.rageAt;
    const dawn=g.crownFallen?rise(t-g.crownFallen.t,0,2.5):0;
    c.save();c.lineCap=c.lineJoin='round';
    for(let i=0;i<4;i++){
      const [dx,dy]=CROWN_BELLS[i],front=i%2,sign=Math.sign(dx);
      const x=dx+sign*132,y=dy*KY+(front?54:13);
      // 圣钟是投影。人经过时让钟架渐隐，保留脚下的光和引导线。
      let solid=1;
      for(const u of g.party||[]){
        if(!u.alive)continue;
        const sep=Math.max(Math.abs(u.x-5850-x),Math.abs((u.y+960)*KY-y+40));
        solid=Math.min(solid,.28+.72*rise(sep,62,126))
      }
      const at=age-i*.24,appear=rise(at,0,1.1);
      if(!appear)continue;
      const cue=n?.cast?.bell===i&&n.cast.light,mark=z.bells[i];
      const caught=mark?t-mark.t:-1;
      const sun=n?.sunHits===i+1?t-n.sunAt:-1;
      const hot=!!(mark||cue),ring=sun>=0?sun:caught>=0?caught:cue?t-n.cast.t0:at-.5;
      const amplitude=ring<0?0:Math.exp(-ring*1.8)*(hot ? .39 : .14);
      const swing=amplitude*sin(ring*9),hammer=amplitude*1.7*sin(ring*9-1.5);
      c.save();c.globalAlpha*=appear;
      const foot=y+53*(1-appear);
      disc(c,x,y,80,20,hot?'#fdaf393b':'#17102287');
      c.save();c.translate(x,foot-55);c.globalAlpha*=solid;
      if(hot)crownFire(c,0,-3,108+9*sin(7*t+i),'#ffaf356c');
      c.globalAlpha*=hot?1:.8;
      arch(c,hot);bell(c,swing,hammer,hot);
      if(hot){
        crownFire(c,0,24,49,'#ffb8359c');
        star(c,0,-77,20+3*sin(t*6+i),true)
      }
      c.restore();
      if(appear<1||hot){
        for(let j=0;j<7;j++){
          const p=(t*.81+j*.43+i*.2)%1;
          c.fillStyle='#ffe48e';c.fillRect(x+75*sin(i*5+j*11+p),y-171*p,2.5,5)
        }
      }
      const sx=x-66*sin(swing)-18*sin(swing+hammer);
      const sy=foot-100+66*cos(swing)+18*cos(swing+hammer);
      if(cue)guide(c,sx,sy,cue,t,1);
      if(caught>=0&&caught<1.2){
        guide(c,sx,sy,mark,t,1-rise(caught,.08,.53));
        ray(c,mark.x-5850,(mark.y+960)*KY,0,heartY,caught)
      }
      // 四座钟逐一对准裂口。持续的细线标明引导，强光仍只随真实的晨光伤害发射。
      if(n.stage===4&&n.count===4&&mark){
        const d=t-z.heartAt-i*.19;
        if(d>0){
          const ex=1-rise(d,0,.48),mid=heartY-59;
          c.save();c.globalAlpha*=.7*rise(d,0,.6);
          c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx*.57,mid,sx*ex,heartY);
          ink(c,'#ff9d1342',8);ink(c,'#ffe4a6',2.2);
          if(ex===0){
            const f=(d*1.05)%1,q=1-f;
            star(c,q*q*sx+2*f*q*sx*.57,q*q*sy+2*f*q*mid+f*f*heartY,10,true)
          }
          c.restore()
        }
      }
      if(sun>=0)ray(c,sx,sy,0,heartY,sun);
      if(dawn){
        c.globalAlpha*=dawn;
        crownFire(c,x,y-74,161,'#ffcf7636');
        path(c,[x-74,y,x+341,-574,x+407,-574,x+54,y]);
        paint(c,'#ffe29b13')
      }
      c.restore()
    }
    c.restore()
  }
  return chimes
})();
