// 穹顶两侧的守火柱。柱心和断裂时刻读战斗数据，慢放、暂停均无需另推粒子时钟。
function crownPillars(c,g,b,n){
  if(!b?.alive||b.mob!=='nt_dragon'||n&&n.stage>1)return;
  const z=VIEW.z,t=g.t;
  const posts=n?.pillars||[-1,1].map(side=>({side,x:b.x+250*side,y:b.y+250,broken:0}));
  const poly=(color,pts,edge,w=1.6)=>{
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
    c.closePath();c.fillStyle=color;c.fill();
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  };
  const oval=(x,y,w,h,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
  };
  const shine=(x,y,r,color)=>{
    const k=c.createRadialGradient(x,y,0,x,y,r);
    k.addColorStop(0,color);k.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=k;c.fillRect(x-r,y-r,r+r,r+r);
  };
  const bevel=(w,colors)=>{
    const a=c.createLinearGradient(-w,0,w,0);
    colors.forEach((k,i)=>a.addColorStop(i/(colors.length-1),k));return a
  };
  // 两个八角柱以同一轴线分层，鎏金压边与石料走不同的明暗带。
  const tier=(y,w,h,face,lip,cap)=>{
    const d=w*.32,k=w*.56;
    poly(face,[-w,y,-k,y+d,k,y+d,w,y,w,y+h,k,y+d+h,-k,y+d+h,-w,y+h],'#1b1823',2);
    poly(cap,[-w,y,-k,y-d,k,y-d,w,y,k,y+d,-k,y+d],lip,1.45);
    poly('#100e244d',[-w,y,-k,y+d,-k,y+d+h,-w,y+h]);
    c.fillStyle=lip;c.fillRect(-k-1,y+d,1.7,h);
  };
  function lantern(s,warning){
    const brass=bevel(23,['#7c4422','#efbe65','#7b492c','#f9d982','#935435','#492e29']);
    const slate=bevel(25,['#333449','#918b86','#44465b','#625762','#343141','#272738']);
    tier(-33,28,11,brass,'#eec07b','#5c4338');
    tier(-88,23,55,slate,'#b89b76','#373346');
    for(const k of [-1,1]){
      // 横截面两翼是尖拱扶壁，留缝以区别后面的石柱。
      c.save();c.scale(k,1);
      poly(slate,[11,-26,24,-24,31,-29,26,-50,22,-84,18,-96,15,-54],'#211927',2.3);
      poly(brass,[19,-93,23,-77,22,-57,28,-34,22,-30,18,-53,16,-76],'#59331e',1);
      poly('#fae29a',[19,-89,21,-74,19,-66,18,-75]);
      poly('#bbb6ae',[23,-71,26,-44,23,-48]);
      c.restore();
    }
    // 高窗、琥珀色玻璃和窗内的三瓣火焰。
    poly('#191323',[-11,-34,-11,-68,0,-82,11,-68,11,-34,0,-29],brass,3);
    poly('#cd5929',[-7,-46,-6,-64,0,-76,6,-65,7,-46,0,-37],'#f9b954');
    poly('#ffefb3',[0,-68,5,-55,0,-43,-4,-54]);
    poly('#703927',[-1,-60,0,-72,1,-56,8,-60,1,-52,0,-35,-2,-50,-8,-59]);
    tier(-87,29,7,brass,'#edc37d','#775038');
    tier(-96,32,8,slate,'#d3b983','#696572');
    tier(-100,24,5,brass,'#ffda83','#341d25');
    oval(0,-101,19,5.5,'#ff8d1d');
    const blink=Math.sin(t*8+s*3)+.5*Math.cos(t*14);
    shine(0,-106,39+blink*3,'#ff8815ac');
    for(const k of [-1,0,1]){
      const x=9*k,h=17-6*Math.abs(k)+blink*2;
      poly(k?'#ffad26':'#ffeb96',[x-7,-101,x-4,-108,x+3*blink,-104-h,x+6,-106,x+5,-99]);
    }
    for(const k of [-1,1]){
      const x=k*23;poly(brass,[x-6,-94,x,-115,x+6,-94,x,-88],'#41222a');
    }
    shine(0,-55,23,'#ff963751');
    if(warning>0){
      c.globalAlpha=.45+.55*warning;
      shine(0,-67,73,'#ff4c0da3');
      poly('#ffdd9d',[-10,-76,1,-63,-4,-57,11,-29,-10,-56,-4,-63]);
      c.globalAlpha=1
    }
    for(let i=0;i<6;i++){
      const f=(t*(.72+.09*(i%4))+.381*i+.3*s+1)%1;
      c.globalAlpha=.9*Math.sin(f*Math.PI);
      c.fillStyle='#ffcb67';c.fillRect(Math.sin(i*21+f*3)*15,-106-35*f,2.5,4);
    }
    c.globalAlpha=1
  }
  // 碎砖分别绘制迎光面、背光面与断面；飞散的铜榫也留在同一落点。
  function brick(x,y,w,rot,gold){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(w,w);
    poly(gold?'#6d3926':'#3a3241',[-1,-.15,-.49,-.73,.75,-.54,1,.14,.43,.64,-.74,.42],'#211c2b',.115);
    poly(gold?'#f4c378':'#a39687',[-1,-.15,-.49,-.73,.75,-.54,.35,-.11]);
    poly(gold?'#b97938':'#686171',[-1,-.15,.35,-.11,.43,.64,-.74,.42]);
    poly(gold?'#ffe4a1':'#cbc0aa',[-1,-.15,-.49,-.73,-.29,-.7,-.77,-.16]);
    c.restore()
  }
  function collapse(age,s){
    // 大块断石留在掩体前缘，空出玩家身后可站立的区域。
    const fall=Math.max(0,1-age/.28);
    oval(0,-1,75,14,'#1a142390');
    for(let i=-3;i<=3;i++){
      const x=i*16,dy=-13+Math.abs(i)*3+Math.sin(i*7+s)*4;
      brick(x,dy-42*fall*fall,14+4*Math.cos(i*2),.49*Math.sin(i*4+s),i===s*2)
    }
    for(let i=-1;i<=1;i++)brick(i*14,-26-i*4*s-24*fall,14-i*2,i*.54,i===0);
    // 塔顶火盆受击翻倒，向龙爪的外侧滚落，余烬逐渐熄灭。
    const d=Math.min(1,age/.48),v=1-(1-d)**2;
    c.save();c.translate(s*(36*v+12*d),-86+67*d*d);
    c.rotate(s*(.78*v+.43*d));
    tier(-4,21,8,'#6a4730','#edc37d','#3c2423');
    poly('#c6823d',[-17,0,-21,-15,-10,-5,6,-2,18,-11,16,2,-6,7],'#32222c');
    if(age<3){
      c.globalAlpha=(1-age/3)*(.81+.19*Math.sin(t*11));
      shine(0,0,35,'#fa5b19cf');oval(-4,-3,8,2.3,'#ffc66a');c.globalAlpha=1
    }
    c.restore();
    for(let i=0;i<25;i++){
      // 各碎块在落地后再弹跳一次，深度与离地高度分开投影。
      const a=i*2.39996+s*.6,u=(i*37%29)/29,flight=.33+.49*u;
      const q=age/flight,j=Math.min(q,1),k=Math.min(1,Math.max(0,(q-1)/.36));
      const r=15+(17+62*((i*7)%23)/23)*(j+.15*k);
      const x=r*Math.cos(a),y=Math.min(31,r*Math.sin(a)*KY);
      const h=4*(27+102*u)*(j*(1-j)+.125*k*(1-k))+54*(1-j);
      const w=3+6*(1-u);
      oval(x,y,w,.37*w,'#160f2099');
      brick(x,y-h,w,a+s*5*(j+k*.3),i%5===0);
    }
    if(age>1.25)return;
    const q=age/1.25,alpha=(1-q)**2;
    if(age<.22){
      c.globalAlpha=1-age/.22;shine(0,-38,128,'#ffc151ee');
      shine(0,-48,76,'#fff9d8ff')
    }
    for(let i=0;i<12;i++){
      const a=i*2.39996+s*.34,k=1-(1-q)**3;
      c.globalAlpha=alpha*.67;
      shine(Math.cos(a)*(21+98*k),-10+Math.sin(a)*k*43-53*q,28+42*k,i%2?'#c5ac96bc':'#b2a5adc7');
    }
    c.globalAlpha=alpha;
    for(let i=0;i<17;i++){
      const h=15+80*(i*11%17)/17;
      c.fillStyle=i%2?'#ffca68':'#ff882e';
      c.fillRect((19+q*126)*Math.sin(i*8),-h*(.43+q*1.7),2.8,5.8);
    }
    c.globalAlpha=1
  }
  for(const p of posts){
    const [x,y]=W2S(p.x,p.y),s=p.side;
    if(x<-170*z||x>LW+170*z||y<-105*z||y>LH+270*z)continue;
    c.save();c.translate(x,y);c.scale(z,z);c.lineJoin='round';
    const age=p.broken?t-p.broken:-1,atk=n?.strike;
    const warn=atk?.kind==='smash'&&atk.side===s&&atk.clips&&t>=atk.t0&&t<atk.hit;
    oval(0,2,48,18,'#10112493');oval(0,2,37,13,'#100d20bf');
    if(age<0)oval(7,4,39,17,'#100d204a');
    tier(-16,36,10,'#373341','#bba587','#756b66');
    tier(-23,31,7,'#746057','#cf9e5f','#3c3440');
    if(age<0)lantern(s,warn?Math.min(1,(t-atk.t0)/Math.max(.01,atk.hit-atk.t0)):0);
    else collapse(age,s);
    c.restore()
  }
}
