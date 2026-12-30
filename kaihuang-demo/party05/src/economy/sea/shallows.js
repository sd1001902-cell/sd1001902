  // 水生动物每次移动都查询正式图集的当前水位。鱼头、鱼尾、两侧与中心需同时在水里。
  function immersed(bed,x,y,u,v){
    return bed(x,y)>0&&bed(x+u,y+v)>0&&bed(x-u,y-v)>0&&
      bed(x-v*.36,y+u*.36)>0&&bed(x+v*.36,y-u*.36)>0
  }
  // 青背、丹顶、银蓝三种小鱼。头部朝右，尾扇沿身体弧度摆动。
  const shoalColors=[
    ['#173934','#447650','#bee69b','#569d7b'],
    ['#593c2f','#e1c994','#fff2ce','#bf592f'],
    ['#0a3b54','#2e86a2','#b0eaf0','#36889a']
  ];
  function fish(c,kind,beat,low){
    const [edge,back,shine,fin]=shoalColors[kind],tail=sin(beat)*1.18;
    oval(c,'#092b3873',.55,1.7,4.2,1.5);
    c.lineWidth=.33;c.strokeStyle=edge;c.fillStyle=fin;
    c.beginPath();c.moveTo(-3.1,.53*tail);
    c.lineTo(-6.4,tail+1.66);c.lineTo(-5.8,tail);
    c.lineTo(-6.55,tail-1.82);c.closePath();c.fill();c.stroke();
    c.fillStyle=back;c.beginPath();c.moveTo(-4.6,tail*.75);
    c.bezierCurveTo(-1,-2.72,3.5,-2.29,4.53,-.07);
    c.bezierCurveTo(4,1.75,.25,2.84,-4.6,tail*.75);c.fill();c.stroke();
    if(kind===1){
      oval(c,'#d44821',1.85,-.1,1.45,1.24);
      oval(c,'#b04b2f',-1.14,.56,.93,.77)
    }
    if(!low){
      for(const side of [-1,1])oval(c,fin,-.18,side*1.57,1.38,.5,-side*.62);
      oval(c,edge,3.12,-.72,.37,.32);
      oval(c,edge,3.16,.66,.32,.31)
    }
    arc(c,shine,.55,-3,tail*.38-.38,.5,-1.84,2.8,-.93);
    if(!low){
      arc(c,edge,.3,2.45,-1,1.45,.25,2.47,1.17);
      for(let i=0;i<4;i++)oval(c,shine,i*.83-2,-.18+.15*sin(i+beat),.26,.17)
    }
  }
  function shoal(c,[x,y,a,kind,span=18],t,low,d,bed){
    const n=low?2:kind===1?3:5,U=cos(a),V=sin(a);
    for(let j=n-1;j>=0;j--){
      // 小群前后错开入弯，方向取实际游动路径的切线。
      const phase=t*.54+x*.37+y*.11-j*.36,depth=sin(phase*2);
      const r=span*(1-j*.071),u=r*sin(phase),v=4.6*depth+(j%2?1:-1)*j*2.64;
      const X=U*u-V*v,Y=V*u+U*v;
      const angle=a+Math.atan2(9.2*cos(2*phase),r*cos(phase));
      const k=(kind===1?.84:kind===2?.59:.68)*(1-.08*j);
      if(!immersed(bed,x+X,y+Y,6.9*k*cos(angle),6.9*k*sin(angle)))continue;
      c.save();c.translate(X,Y);c.rotate(angle);c.scale(k,k);
      c.globalAlpha*=kind===1?.69:d===2?.47:.59;
      fish(c,kind,phase*13+j*2.4,low);c.restore()
    }
  }
  // 蜻蜓在苇根点水，灯蛾在宫灯侧面翻翅。影子与翅脉分层。
  function flight(c,[x,y,a,moth],t,low,d,bed){
    if(low)return;
    const p=t*.91+a,u=11*sin(p)+4*cos(2*p),v=4.8*cos(2*p)+2*sin(p);
    const k=.5+.5*cos(t*2.73+a),h=moth?6+7*k:1+8*k;
    if(bed(x+u,y+v)<0)return;
    oval(c,'#25302255',u+1,v,moth?1.8:3,.8,p);
    if(!moth&&k<.24&&immersed(bed,x+u,y+v,5,0)){
      const r=5-k*14;
      arc(c,'#cdf9e69c',.35,u-r,v,u,v+r*.74,u+r,v)
    }
    c.translate(u,v-h);c.rotate(.35+sin(p+.7));c.scale(.68,.68);c.globalAlpha*=.9;
    const w=.57+.42*cos(t*(moth?19:27)+x);
    for(const side of [-1,1]){
      const col=moth?'#ffeabece':'#cfedf3b5';
      oval(c,col,side*3.1*w,-1.35,2.86*w,moth?1.57:.72,-side*.4);
      oval(c,col,side*2.36*w,.18,2.2*w,moth?1.17:.6,side*.29);
      arc(c,moth?'#b8875deb':'#4b887bde',.27,0,0,side*2*w,-1.33,side*5.5*w,-2.35)
    }
    arc(c,'#233438',.99,0,-1.8,0,.2,.56,moth?1.6:4.43);
    arc(c,moth?'#ffc577':'#5ad8da',.5,-.16,-1.65,-.2,.2,.35,moth?1.45:4.2);
    oval(c,'#2c453b',0,-2,1,.64)
  }
  // 海草随潮侧倒。水泡只在脚点和上浮轨迹都浸没时出现。
  function vent(c,[x,y,a],t,low,d,bed){
    if(!d||!immersed(bed,x,y,0,12)||!immersed(bed,x,y,8,0))return;
    c.globalAlpha*=d===2?.44:.64;
    c.save();c.scale(.76,.88);
    oval(c,'#11384080',0,.5,6,1.3);
    for(let i=-2;i<=2;i++){
      const v=-(7+2.6*cos(x+i*7)),u=i*2.86+1.4*sin(t*1.52+i*.4);
      frond(c,i*.73,0,u,v,1.44,i%2?'#18615b':'#287b6a','#91c596')
    }
    chip(c,-2,0,2.23,'#345862','#73a19b');chip(c,1.24,.44,1.48,'#2e5b67','#6c9e98');
    c.restore();
    if(low)return;
    for(let i=0;i<5;i++){
      const f=(i*.364+a+t*.26)%1,U=sin(t*1.82+i)*2+f*4,V=-3-f*24,r=.47+.62*f;
      if(!immersed(bed,x+U,y+V,r,0))continue;
      c.save();c.globalAlpha*=sin(PI*f);
      oval(c,'#297c97b0',U,V,r,r);
      arc(c,'#deffff',.39,U-r,V,U-r*.55,V-r*1.8,U+.74*r,V-.55*r);
      arc(c,'#78d9e1',.33,U-.6*r,V+.81*r,U+.4*r,V+r,U+r,V);c.restore()
    }
  }
  // 沙蟹从洞口侧身进退。涨潮漫过时收回，低画质只画沙穴。
  function fiddler(c,[x,y,a],t,low,d,bed){
    if(d)return;
    c.rotate(a);
    c.save();c.scale(.64,.61);
    oval(c,'#ecd095a3',0,1.1,3.3,1.34);oval(c,'#603a25b0',0,0,3.17,1.57);
    for(let j=0;j<7;j++)chip(c,cos(j*3.5)*4.53,2.4*sin(j*3.5),.33+j%3*.17,'#927548','#edd298');
    c.restore();
    if(low)return;
    const p=t*.77+x,U=3+13*Math.pow(.5+.5*sin(p),3),V=1.5*cos(2*p);
    const dx=x+U*cos(a)-V*sin(a),dy=y+V*cos(a)+U*sin(a);
    if(bed(dx,dy)||bed(dx-5,dy)||bed(dx+5,dy)||bed(dx,dy+4)||bed(dx,dy-4))return;
    c.translate(U,V);c.scale(.64,.53);c.globalAlpha*=.91;
    oval(c,'#44241769',.68,1.29,4,2.78);
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const v=i*1.5-.62+.36*cos(t*13+i*4+side);
        arc(c,'#683823',.82,side,v,side*5,v-2,side*(5.1-i*.3),v+1.26);
        arc(c,'#d58747',.41,side,v-.2,side*5,v-2,side*(5.1-i*.3),v+1)
      }
      oval(c,'#633324',side*3.33,-2,1.6,1.28,side*.52);
      oval(c,'#df7540',side*3.18,-2.32,1.42,1.07,side*.52);
      oval(c,'#ffce78',side*3.45,-2.62,.7,.32)
    }
    oval(c,'#552e20',0,.19,3.42,2.32);oval(c,'#b85a34',0,-.22,3.26,2.12);
    oval(c,'#e59b54',-.44,.29,2.6,1.22);
    for(const side of [-1,1]){
      oval(c,'#382821',side*1.5,-2.09,.51,.55);
      oval(c,'#ffd59e',side*1.5-.12,-2.32,.19,.17);
      for(let i=0;i<3;i++)oval(c,'#8c4e2d',side*(i*.66+.64),-.4+i*.08,.21,.22)
    }
  }
