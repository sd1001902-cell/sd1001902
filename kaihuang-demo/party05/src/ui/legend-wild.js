// 每次触发记录施法点和落点，不持有单位，也不消耗战斗随机数。所有地绘均先于首领预警。
const KH_WILD_DURATION={firebird:.74,sea:.88,icebreak:.35,thunder:.46,sun:.52,fang:.56,feathers:.57,shade:.55,viper:.7,eclipse:.63,wheel:.28};
function khWildWeapon(key){return key.startsWith('rogue')||key.startsWith('mage')||key.startsWith('hunter')}
function khWildEvent(g,e,p,t,def){
  const life=KH_WILD_DURATION[e.kind];
  if(!life||!p.alive)return;
  const trails=g.khWeaponTrails||(g.khWeaponTrails=[]);
  if(trails.length>=(FX.low?3:7))trails.shift();
  trails.push({key:e.key,k:e.kind,x:e.x,y:e.y,ax:p.x,ay:p.y,n:e.pts,at:g.t,life});
  // 短追击和碎浪只显示招式，避免伤害、层数、招式名三层飘字重叠。
  if(e.kind==='wheel'||e.kind==='icebreak')return;
  const words={firebird:'焚天',sea:'覆海',thunder:e.pts===2?'列缺 · 双雷':'列缺',
    sun:e.pts===1?'落日 · 独照':'落日',fang:'同狩',feathers:'流翎',shade:'无相',viper:'蚀骨',eclipse:'隙影'};
  ftext(e.x,e.y,utop(t)+14,words[e.kind],'rgb('+def[2]+')',13,{life:.65})
}
function khWildPaint(c,g,z,p,key,def){
  const trails=g.khWeaponTrails;
  if(!trails?.length&&!(key==='rogue2'&&p.khSoul?.until>g.t))return;
  const lit='rgb('+def[2]+')',pale='#fff3cf',white='#f0feff',low=FX.low;
  // 路径使用屏幕平面坐标，脚下的圆弧再单独按地面透视压扁。
  const form=(xy,color,w=0)=>{
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    if(!w){c.closePath();c.fillStyle=color;c.fill()}
    else{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  };
  const disc=(x,y,r,col,w=0)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
  };
  const edge=(r,a,span,w,col)=>{
    c.save();c.rotate(a);c.beginPath();c.arc(0,0,r,-span,span);
    c.quadraticCurveTo(r-w,-w,r*Math.cos(span),-r*Math.sin(span));c.fillStyle=col;c.fill();c.restore()
  };
  const wheels=(r,angle)=>{
    for(let i=0;i<2;i++){
      const a=angle+Math.PI*i;
      edge(r,a,1,6,i?lit:pale);
      if(!low)edge(r+5,a-.2,.66,2,lit)
    }
  };
  c.save();c.lineJoin='round';c.lineCap='round';
  if(key==='rogue2'&&p.khSoul?.until>g.t){
    c.save();c.translate(...W2S(p.x,p.y));c.scale(z,z*KY);
    c.globalAlpha=.82*Math.min(1,(p.khSoul.until-g.t)*3);wheels(43,g.t*5);c.restore()
  }
  if(trails)for(let j=trails.length-1;j>=0;j--){
    const v=trails[j],f=(g.t-v.at)/v.life;
    if(v.key!==key||f>=1||f<0){trails.splice(j,1);continue}
    const x=(v.x-v.ax),y=(v.y-v.ay)*KY,theta=Math.atan2(y,x),len=Math.hypot(x,y);
    const a=Math.min(1,(1-f)*3.3),b=1-(1-f)*(1-f);
    c.save();c.translate(...W2S(v.x,v.y));c.scale(z,z);c.globalAlpha=.88*a;
    switch(v.k){
      case 'firebird':{
        // 金乌拢翼下坠，再从落点掀起两排火羽。
        const dive=Math.max(0,1-f*2.6),spread=.44+.68*b;
        c.translate(0,-18-dive*dive*99);c.scale(spread,spread);
        for(const sign of [-1,1]){
          c.save();c.scale(sign,1);c.rotate(.65*dive-.15);
          for(let i=0;i<(low?2:4);i++){
            c.rotate(.28);const r=83-11*i;
            form([4,2,28,-27,r,-52,r-16,-29,24,-4],i%2?'#f9892c':'#ffb634');
            form([7,1,30,-22,r-7,-46,29,-15],pale);
          }c.restore()
        }
        disc(0,-5,14,'#ff7335');disc(0,-5,9,pale);
        form([-8,3,0,23,8,3,0,-6],white);break
      }
      case 'sea':case 'icebreak':{
        const small=v.k==='icebreak',n=small?3:low?5:9;
        c.scale(small?.57:1,small?.62:1);
        for(let i=0;i<n;i++){
          const angle=TAU*i/n+.35,r=small?28*b:34+b*90,h=(23+(i%3)*11)*Math.sin(Math.PI*(.16+.84*f));
          c.save();c.translate(Math.cos(angle)*r,Math.sin(angle)*r*KY);c.rotate(.55*Math.cos(angle));
          form([-9,1,-5,-h*.77,0,-h,10,-7,6,2],'#409fdc');
          form([0,-h,10,-7,0,4],lit);form([-9,1,0,-h,-3,-4],white);
          c.restore()
        }break
      }
      case 'thunder':{
        const n=v.n===2?2:1;
        for(let i=0;i<n;i++){
          if(i&&f<.24)continue;
          const s=i?-1:1,jump=Math.floor(f*5)%2?8:0;
          const pts=[s*39,-171,s*8,-115,s*(29+jump),-122,-s*12,-67,s*14,-74,0,-6];
          form(pts,lit,low?5:8);form(pts,white,2.4);
          if(!low)form([s*9,-103,-s*25,-85,-s*19,-88,-s*44,-48],lit,2.2)
        }
        c.scale(1,KY);disc(0,0,14+f*57,lit,2);break
      }
      case 'sun':{
        c.translate(0,-26);c.rotate(theta);
        const d=Math.max(0,len-12),tip=-d+Math.min(1,f*2.4)*(v.n===1?d:d+Math.max(44,560-d));
        form([-d,0,tip-33,-7,tip,0,tip-33,7],'#eb812c');form([-d,0,tip,0],pale,3);
        form([tip-26,-13,tip+9,0,tip-26,13,tip-16,0],white);
        if(f>.28){disc(0,0,18+f*22,lit,3);if(!low)for(let i=0;i<8;i++){c.rotate(TAU/8);form([27,-3,50+f*10,0,27,3],pale)}}
        break
      }
      case 'fang':{
        c.translate(0,-17);c.rotate(-.32);const h=48*Math.sin(Math.PI*f);
        for(let i=-1;i<=1;i++){
          c.save();c.translate(i*25,-48+i*i*12);c.rotate(i*.19);
          c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-13,h,2,h+36);c.quadraticCurveTo(-2,h,7,0);c.fillStyle=lit;c.fill();
          form([1,0,-3,h,2,h+29],pale);c.restore()
        }break
      }
      case 'feathers':{
        c.translate(0,-22);c.rotate(theta);
        for(let i=-1;i<=1;i++){
          const t=Math.min(1,Math.max(0,(f-.06*(i+1))*1.65)),x=len*(t-1),y=i*Math.sin(t*Math.PI)*45;
          c.save();c.translate(x,y);c.rotate(Math.atan2(i*140*Math.cos(t*Math.PI),Math.max(60,len)));
          form([-55,-12,-19,-8,12,0,-20,7,-47,9,-29,0],lit);
          form([-42,0,1,0],white,2.1);form([-14,-7,10,0,-14,7,-8,0],v.n?'#d4fc74':pale);
          c.restore()
        }break
      }
      case 'shade':{
        c.translate(0,-18);
        for(const i of [-1,1]){
          c.save();c.scale(i,1);c.translate(52*(1-b),0);
          form([0,-23,13,-22,28,-42,24,-6,33,-1,0,21],lit);
          form([3,3,19,-6,15,2],'#432441');form([1,12,20,3,0,18],white);
          c.restore()
        }
        if(!low){edge(58,b*3,.98,7,pale);edge(58,Math.PI+b*3,.98,7,pale)}break
      }
      case 'viper':{
        c.translate(0,-10);
        for(const i of [-1,1]){
          c.save();c.scale(i,1);const d=70-55*Math.sin(f*Math.PI);
          c.beginPath();c.moveTo(25,13);c.bezierCurveTo(99,10,76,-65,d,-45);
          c.strokeStyle='#6fa841';c.lineWidth=10;c.stroke();c.strokeStyle=lit;c.lineWidth=3;c.stroke();
          c.translate(d,-45);form([-14,6,2,-10,21,-6,13,7,-6,12],lit);
          form([-9,8,-5,25,0,9],pale);form([-3,-2,9,-4,4,2],'#334228');c.restore()
        }break
      }
      case 'eclipse':case 'wheel':{
        c.translate(0,-12);c.rotate(theta);c.scale(1,v.k==='wheel'?.86:KY);
        wheels(v.k==='wheel'?63-43*b:20+58*b,Math.PI*b);break
      }
    }
    c.restore()
  }
  c.restore()
}
