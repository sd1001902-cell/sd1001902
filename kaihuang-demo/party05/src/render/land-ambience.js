// 进场预览也沿用首领的脚底与冠饰锚点。离开时仍由 khBossView 的距离权重淡出。
function khLandApproach(g,x,y){
  let best,range=730;
  for(const b of g.bossU||[]){
    if(!b.alive||b.reset||b.def.sunk)continue;
    const d=Math.hypot(b.x-x,b.y-y);
    if(d<range){range=d;best=b}
  }
  return best
}

// 取房间边缘和栈桥的真实落点。静态物件退至两翼，中间留给技能、队员和场地交互。
// 每列为两边的标志、环境运动、漫反射色和高光。演出只读时间和地形，不消费战斗随机数。
// 标记只在一次地面绘制到同帧环境绘制之间有效。单独的光照键不覆盖普通地砖。
const khFloorWash={pack:false,gong:false,dim:false};
// 地面、反光和火团共享一次退避。画布不足时直接画原图或渐变，避免每帧重复申请。
let khLayerRetry=0;
function khTryLayer(w,h){
  if(NOW<khLayerRetry)return null;
  let cv;
  try{
    cv=mkCv(w,h);
    const ctx=cv.getContext('2d');
    if(ctx&&!ctx.isContextLost?.())return {cv,ctx}
  }catch{}
  if(cv)cv.width=cv.height=1;
  khLayerRetry=NOW+2;
  return null
}
const khLandAmbience=(()=>{
  const youdu=[
    ['chain','chain','ash','#92482e','#ffcc80'], // 押解狱门
    ['burner','chain','miasma','#588a46','#bbf16c'],
    ['chain','chain','gust','#804134','#ffc690'],
    ['chain','chain','fire','#ba542c','#ffab47'],
    ['chain','spears','gust','#385c6b','#78bcc3'],
    ['burner','burner','tide','#247669','#89ffd1'],
    ['chain','flag','gust','#467082','#b7ede7'],
    ['flag','flag','flock','#37667d','#99d5e0'],
    ['flag','spears','flock','#3f557c','#9baff4'],
    ['mask','mask','flock','#524675','#c8a6ff'],
    ['mask','chain','ash','#553963','#ecc6ff'],
    ['mask','mask','gust','#673868','#ffaaec'],
    ['logs','burner','ash','#9c5431','#ffb05a'],
    ['spears','burner','fire','#bc5d23','#ffd15c'],
    ['burner','chain','ash','#97463a','#ffaf68'],
    ['feast','feast','fire','#ae3727','#ff863a']
  ];
  const tianqing=[
    ['logs','logs','sun','#597f44','#ffdf84'], // 伐木营
    ['logs','spears','gust','#527339','#d6eb86'],
    ['flag','logs','flock','#45695f','#bfeacd'],
    ['flag','flag','flock','#466e90','#bbeef8'],
    ['logs','flag','tide','#1c777d','#8efbfb'],
    ['snake','snake','miasma','#387632','#aff167'],
    ['burner','flag','tide','#19605b','#6bffd1'],
    ['burner','burner','tide','#245486','#7ad6ff'],
    ['logs','burner','fire','#992711','#ff8931'],
    ['burner','burner','fire','#a32309','#ff6f1d'],
    ['spears','burner','fire','#8b3924','#ffaf60'],
    ['flag','spears','gust','#862a21','#e79b53'],
    ['spears','flag','gust','#494864','#a9c4e7'],
    ['spears','spears','gust','#635579','#e2b4f3'],
    ['chain','chain','tide','#255581','#7ee7ff'],
    ['chain','burner','tide','#344c92','#9bdcff']
  ];
  function oval(c,x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function form(c,color,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fillStyle=color;c.fill()
  }
  // 仅缓存小型柔光纹理。移动端避免每帧创建大量渐变。
  const lights=new Map();
  function glow(c,x,y,w,h,color,alpha){
    let tex=lights.get(color);
    if(!tex){
      const layer=khTryLayer(96,96),ctx=layer?.ctx||c;
      if(!layer){
        c.save();c.globalAlpha*=alpha;c.translate(x-w,y-h);c.scale(w/48,h/48)
      }
      const r=ctx.createRadialGradient(48,48,0,48,48,48);
      r.addColorStop(0,color);r.addColorStop(.45,color+'7d');r.addColorStop(1,color+'00');
      ctx.fillStyle=r;ctx.fillRect(0,0,96,96);
      if(!layer){c.restore();return}
      tex=layer.cv;lights.set(color,tex)
    }
    const a=c.globalAlpha;c.globalAlpha=a*alpha;c.drawImage(tex,x-w,y-h,2*w,2*h);c.globalAlpha=a
  }
  function plinth(c,w){
    form(c,'#100f16',-w,0,-w,-11,0,-17,w,-11,w,0,0,6);
    form(c,'#433532',-w+2,-8,0,-3,0,4,-w+2,-1);
    form(c,'#916c40',-w,-11,0,-17,w,-11,0,-5);
    form(c,'#352b28',-w+6,-11,0,-15,w-6,-11,0,-7)
  }
  function burner(c,t,light){
    const d=6*Math.sin(t*6),f=Math.sin(t*11)*2+Math.sin(t*4)*4;
    glow(c,0,0,105,42,light,.25);plinth(c,29);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      form(c,'#221e21',9,-38,20,-39,29,-45,34,-41,30,-30,19,-25,14,-14,19,-8,9,-10);
      form(c,'#a87b42',18,-34,31,-41,28,-33,22,-32,25,-36);
      form(c,'#9c6938',9,-23,13,-21,14,-12,18,-9,12,-11);
      c.restore()
    }
    form(c,'#1c1820',-24,-39,-18,-20,-8,-14,8,-14,18,-20,24,-39);
    form(c,'#65472e',-22,-35,-16,-21,-8,-17,0,-17,-3,-35);
    form(c,'#b48442',-22,-30,-18,-25,0,-22,18,-25,22,-30,0,-25);
    oval(c,0,-39,25,7,'#d2a35a');oval(c,0,-39,21,5,'#261d24');
    glow(c,0,-53,70,76+f,light,.54);
    form(c,light+'c8',-16,-38,-18,-56,-11,-50,-12+d,-65,-3+d,-79-f,-2,-63,7,-54,14-d,-70+f,15,-50,18,-44,11,-36,0,-34);
    form(c,'#fffadc',-10,-38,-9,-49,-3,-43,1+d,-63-f,6,-50,12,-49,6,-38,0,-36);
    oval(c,0,-25,3,3,light)
  }
  function guardian(c,t,light,serpent){
    burner(c,t,light);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(serpent){
        // 九首毒泽，灯座盘蛇昂首，火焰从双颈之间升起。
        form(c,'#101e1f',10,-16,27,-24,35,-44,27,-64,32,-72,20,-70,14,-62,24,-56,26,-41);
        form(c,'#476955',16,-22,26,-26,33,-42,24,-62,29,-69,20,-68,17,-63,25,-58,29,-41);
        form(c,'#a8a458',23,-28,31,-43,24,-55,26,-42);
        oval(c,22,-65,2,2,light)
      }else{
        // 饕餮大宴的青铜鼎与首领共用云雷纹、兽面和象牙配色。
        form(c,'#12242a',0,-32,15,-33,37,-44,32,-21,17,-16,6,-11,0,-17);
        form(c,'#519382',2,-29,18,-29,34,-40,30,-24,22,-21,27,-27,3,-22);
        form(c,'#e5b965',3,-26,18,-26,24,-29,19,-23,7,-20);
        form(c,'#ffdfaf',12,-18,21,-22,15,-5);
        oval(c,12,-23,3,2,light)
      }
      c.restore()
    }
  }
  function timber(c){
    c.rotate(-.16);
    for(const [x,y]of [[-22,-7],[-5,-8],[-13,-22]]){
      form(c,'#261b19',x,y+11,x+64,y,x+64,y-20,x,y-11);
      form(c,'#71503a',x,y,x+64,y-12,x+64,y-19,x,y-10);
      form(c,'#b6814f',x,y-6,x+64,y-18,x+20,y-7);
      for(const n of [20,48])form(c,'#362322',x+n,y+6,x+n+4,y+5,x+n+3,y-13,x+n-1,y-13);
      oval(c,x,y,10,11,'#32231e');oval(c,x,y,8,9,'#b07741');
      oval(c,x,y,6,7,'#624124');oval(c,x,y,4,5,'#ce9659');oval(c,x,y,2,2,'#77461f')
    }
  }
  function spear(c,h){
    c.fillStyle='#14111a';c.fillRect(-4,-h,8,h);
    c.fillStyle='#996337';c.fillRect(-2,-h,2.4,h-6);
    form(c,'#171725',0,-h-32,-8,-h-9,-3,-h+5,3,-h+5,8,-h-9);
    form(c,'#7f8a88',0,-h-26,-6,-h-8,0,-h+2,5,-h-9);
    form(c,'#efe5b6',0,-h-26,-5,-h-9,0,-h-5);
    c.fillStyle='#d49249';c.fillRect(-5,-h+2,10,4)
  }
  function standard(c,t,body,light){
    const w=4*Math.sin(t*2.5),v=6*Math.sin(t*2.5-1);
    spear(c,104);
    form(c,'#20161f',1,-98,28,-94+w,55,-98+v,47,-78+w,53,-59+v,27,-54+w,1,-57);
    form(c,body,2,-95,28,-91+w,51,-95+v,45,-78+w,49,-62+v,27,-57+w,2,-60);
    form(c,'#160b1599',27,-91+w,41,-93+v,36,-73+v,41,-60+v,27,-57+w);
    form(c,light+'aa',4,-94,28,-91+w,49,-95+v,28,-88+w,4,-91);
    form(c,'#e2bd7a',18,-87+w,27,-76+w,18,-65+w,9,-76+w);
    form(c,body,18,-82+w,23,-76+w,18,-70+w,13,-76+w);
    form(c,'#9d3021',-1,-102,28,-105+w,56,-102+v,28,-102+w,5,-97);
    plinth(c,18)
  }
  function iron(c,t,mask,light){
    spear(c,81);plinth(c,20);
    form(c,'#17151c',-11,-91,43,-94,43,-84,-11,-81);
    form(c,'#ac7b46',-11,-90,43,-93,43,-90,-11,-87);
    form(c,'#443336',3,-57,3,-67,24,-86,30,-86);
    c.translate(32,-90);c.rotate(.09*Math.sin(t*1.65));
    for(let i=0;i<(mask?4:7);i++){
      const w=i%2?3:5,y=i*8;
      oval(c,0,y,w+1,8,'#151520');oval(c,0,y,w,6,'#7c7b78');oval(c,0,y,w-2,4,'#211e24')
    }
    c.translate(0,mask?42:62);
    if(!mask){
      oval(c,0,0,14,13,'#141321');oval(c,0,0,11,10,'#847260');oval(c,0,0,7,6,'#201a20');
      form(c,'#120e14',-12,5,-4,3,-3,17,-13,12);return
    }
    glow(c,0,0,45,45,light,.28);
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      form(c,'#171323',0,-16,12,-11,21,-20,16,1,7,16,0,19);
      form(c,'#d6b980',0,-12,11,-7,17,-13,14,-2,6,12,0,15);
      form(c,'#241c2b',1,1,13,-5,10,3,5,6);
      oval(c,7,1,2,2,light);c.restore()
    }
  }
  function landmark(c,kind,t,body,light){
    oval(c,0,2,42,10,'#080c1669');
    switch(kind){
      case 'burner':burner(c,t,light);break;
      case 'snake':
      case 'feast':guardian(c,t,light,kind==='snake');break;
      case 'logs':timber(c);break;
      case 'flag':standard(c,t,body,light);break;
      case 'spears':
        for(let i=-1;i<=1;i++){
          c.save();c.rotate(i*.24);spear(c,83-i*i*21);c.restore()
        }
        form(c,'#a43017',-5,-80,-14,-54,-7,-61,-2,-52,4,-81);plinth(c,21);break;
      default:iron(c,t,kind==='mask',light)
    }
  }
  // 斜光、风带、飞鸟和水纹全部锚在地面。中央不做高亮闭合轮廓，以免与分摊、躲避提示混淆。
  // 只缓存样板的两侧景物，火苗、锁链、旗帜错帧重画。镜头跟随、人物遮挡与机制每帧计算。
  const nearDecor=new Map();
  function decor(c,z,side,kind,t,body,light,id){
    let pair=nearDecor.get(z);
    if(!pair)nearDecor.set(z,pair={});
    let item=pair[side];
    const still=kind==='logs'||kind==='spears';
    const slot=still?0:Math.floor(t*10+id*.43+side*.24);
    if(!item){
      item=khTryLayer(336,288);
      if(!item)return landmark(c,kind,t,body,light);
      pair[side]=item
    }
    if(item.slot!==slot||item.light!==light||item.kind!==kind||item.body!==body){
      const q=item.ctx;
      q.clearRect(0,0,336,288);q.save();q.scale(1.5,1.5);q.translate(112,144);
      landmark(q,kind,t,body,light);q.restore();
      Object.assign(item,{slot,light,kind,body})
    }
    c.drawImage(item.cv,-112,-144,224,192)
  }
  function weather(c,mode,t,w,h,body,light,seed,lite){
    const r=mkRng(4261+seed),a=c.globalAlpha;
    if(mode==='flock'){
      const p=(t*.055+seed*.317)%1;
      c.globalAlpha=a*.44*Math.sin(Math.PI*p);
      for(let i=0;i<6;i++){
        const u=7*Math.sin(t*6-i),s=i%2?-1:1;
        c.save();c.translate((p-.5)*w*2.1-i*29+75,-h*.38+s*13*i+Math.sin(i+t*.8)*8);
        form(c,'#090e1c',-5,0,-15,-6-u,-21,-7-u,-10,-7-u,0,-2,10,-8-u,20,-7-u,8,-4-u,1,4,-3,7);
        c.restore()
      }
    }
    if(mode==='sun'){
      for(let i=0;i<5;i++){
        const x=(r()-.5)*w*1.6+9*Math.sin(t*.65+i),len=50+r()*110;
        const grad=c.createLinearGradient(0,-h,0,h*.6);
        grad.addColorStop(0,light+'3b');grad.addColorStop(1,light+'00');
        form(c,grad,x,-h,x+len,-h,x+len-h*.9,h*.6,x-h,h*.6)
      }
    }
    for(const side of [-1,1]){
      c.globalAlpha=a;
      c.save();c.scale(side,1);
      if(mode==='miasma'||mode==='gust'||mode==='flock'){
        for(let i=0;i<4;i++){
          const u=(r()+t*(mode==='gust'?.21:.081))%1,x=w*(1.02-u*.87),y=h*(r()*1.22-.74)+Math.sin(i+t*.8)*13;
          const s=Math.sin(u*Math.PI),l=w*(.25+.19*r());
          glow(c,x,y,l,20+r()*50,light,.16*s);
          if(mode==='gust'){
            c.globalAlpha=a*.24*s;c.beginPath();c.moveTo(x+l,y);
            c.bezierCurveTo(x+l*.2,y+33,x-l*.3,y-45,x-l,y+3);
            c.quadraticCurveTo(x-l*.7,y-18,x-l*.32,y-5);
            c.bezierCurveTo(x+l*.2,y,x+l*.4,y+25,x+l,y);
            c.fillStyle=light;c.fill();c.globalAlpha=a
          }
        }
      }
      if(mode==='tide'){
        for(let i=0;i<(lite?5:9);i++){
          const x=w*(.46+.5*r()),u=(r()+t*.12)%1,y=(.82-u*1.64)*h;
          const s=Math.sin(Math.PI*u),l=22+r()*65;
          glow(c,x,y,l*1.7,30,light,.22*s);
          c.globalAlpha=a*.54*s;
          form(c,light,x-l,y,x-l*.4,y+2,x,y-3,x+l,y+1,x,y+1,x-l*.4,y+4);
          form(c,light,x-10,y-5,x+6,y-8,x+l*.55,y-4,x+6,y-6);
          c.globalAlpha=a
        }
      }
      const fire=mode==='fire',poison=mode==='miasma';
      if(fire)glow(c,w*.8,h*.45,180,130,light,.22+.045*Math.sin(t*4));
      for(let i=0;i<(lite?(fire?14:7):(fire?30:13));i++){
        const u=(r()+t*(fire ? .29:poison ? .17:.085))%1;
        const x=w*(.41+.54*r())+Math.sin(.7*t+i)*12,y=(r()-.15-u)*h;
        c.globalAlpha=a*(fire ? .97:.69)*Math.sin(Math.PI*u);
        if(poison){
          const radius=2+5*r();
          oval(c,x,y,radius,radius,body+'9d');oval(c,x-1,y-radius*.4,radius*.52,radius*.35,light+'b9')
        }else{
          const len=1+r()*(fire?6:2);
          form(c,light,x-1.8,y,x+1,y+1,x+3,y-len,x,y-len-1)
        }
      }
      c.restore()
    }
    c.globalAlpha=a
  }
  // 两侧静态反光随房间一起投影。两束光共享一次合成与采样，火焰、潮水和灯台仍逐帧运动。
  const washes=new Map();
  // 幽都的房间对象常驻，不能依靠房间键消失来回收两侧的图层。
  khFloorWash.release=()=>{
    for(const cache of [washes,nearDecor]){
      for(const pair of cache.values())for(const item of Object.values(pair)){
        item.cv.width=item.cv.height=1
      }
      cache.clear()
    }
    for(const tiles of [lights,khSampleFireTiles]){
      for(const cv of tiles.values())cv.width=cv.height=1;
      tiles.clear()
    }
    khFloorWash.pack=khFloorWash.gong=false;
    khLayerRetry=0
  };
  function roomLight(c,z,side,q,v,w,h,body,tint,combat){
    let pair=washes.get(z);
    if(!pair){pair={};washes.set(z,pair)}
    const rw=w*.53,rh=h*1.17,cy=-h*.32;
    let item=pair[side];
    if(!item||item.body!==body||item.tint!==tint||item.combat!==combat||item.w!==w||item.h!==h){
      const layer=item||khTryLayer(232,192);
      if(!layer){
        glow(c,q,cy,rw,rh,body,combat?.22:.39);
        glow(c,q,v,h*.64,h*.43,tint,combat?.053:.12);
        return
      }
      const {cv,ctx:buf}=layer;
      buf.setTransform(1,0,0,1,0,0);buf.clearRect(0,0,cv.width,cv.height);
      buf.translate(cv.width/2,cv.height/2);buf.scale(cv.width/(2*rw),cv.height/(2*rh));
      glow(buf,0,0,rw,rh,body,combat?.22:.39);
      glow(buf,0,v-cy,h*.64,h*.43,tint,combat?.053:.12);
      pair[side]=item={cv,ctx:buf,body,tint,combat,w,h}
    }
    c.drawImage(item.cv,q-rw,cy-rh,2*rw,2*rh)
  }
  // 仅合成固定的两束漫反射。坐标为世界横坐标和经过一次 KY 的纵坐标。
  function wash(c,z,i,sky){
    const [l,t,r,b]=z.box,w=(r-l)/2,h=(b-t)*KY/2;
    const data=(sky?tianqing:youdu)[i];
    c.save();
    c.translate((sky?0:z.x)+(l+r)/2,((sky?0:z.y)+(t+b)/2)*KY);
    for(const side of [-1,1]){
      roomLight(c,z,side,side*Math.min(w*.79,399),h*(side>0?.075:.045),w,h,data[3],data[4],sky||khFloorWash.dim)
    }
    c.restore()
  }
  khFloorWash.visible=(hw,hh)=>{
    const list=[];
    for(let i=0;i<ydRooms.length;i++){
      const z=ydRooms[i],[l,t,r,b]=z.box;
      if(!youdu[i]||Math.abs(z.x-CAM.x)>hw+Math.max(-l,r)+110||Math.abs(z.y-CAM.y)>hh+Math.max(-t,b)+260)continue;
      const x=z.x+(l+r)/2,y=(z.y+(t+b)/2)*KY,w=(r-l)/2,h=(b-t)*KY/2;
      const dx=Math.min(w*.79,399)+w*.53;
      list.push({x:x-dx-2,X:x+dx+2,y:y-h*1.49-2,Y:y+h*.85+2,bit:1<<i})
    }
    return list
  };
  khFloorWash.tile=(c,bits)=>{
    for(let i=0;bits;i++,bits>>>=1)if(bits&1)wash(c,ydRooms[i],i,false)
  };
  khFloorWash.plate=(c,z)=>{
    c.save();c.scale(1,1/KY);wash(c,z,15,true);c.restore()
  };
  function room(c,g,z,data,id){
    const [l,n,r,b]=z.box,[left,right,mode,body,light]=data;
    const [x,y]=W2S(z.x+(l+r)/2,z.y+(n+b)/2),w=(r-l)/2,h=(b-n)*KY/2;
    const t=NOW+id*.83,combat=g.boss?.combat,lite=!!(g.ydRaid||g.khLand);
    const flags=g.khLand?.flags;
    // 天倾四条支线会在目的地留下结果。引开鱼群、灭营火、压制岗哨、截流分别改变岸边水色、火光、旗帜和浪潮。
    const recede=z.id===5&&flags?.ferry||z.id===16&&flags?.flood;
    const soaked=z.id===11&&flags?.sluice;
    const scattered=z.id===13&&flags?.volley;
    c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z);
    // 以画幅边缘反光代替满屏滤色，首领读条时主动压低亮度。
    for(const side of [-1,1]){
      const q=side*Math.min(w*.79,399),v=h*(side>0 ? .075 : .045);
      const tint=soaked?'#76d8d5':light;
      const cached=lite&&(g.ydRaid?khFloorWash.pack:z.id===16&&khFloorWash.gong);
      if(cached){
        // 固定光已在同一组地砖上，动态灯台和天气继续按战斗时钟更新。
      }else if(lite&&w*.53>=h*.64&&c.globalAlpha===1){
        const sx=x+q*VIEW.z,dx=w*.53*VIEW.z,sy=y-h*.32*VIEW.z,dy=h*1.17*VIEW.z;
        if(bpAngle(g)||sx+dx>=-1&&sx-dx<=LW+1&&sy+dy>=-1&&sy-dy<=LH+1)
          roomLight(c,z,side,q,v,w,h,soaked?'#18646d':body,tint,!!combat)
      }else{
        glow(c,q,-h*.32,w*.53,h*1.17,soaked?'#18646d':body,combat ? .22:.39);
        glow(c,q,v,h*.64,h*.43,tint,combat ? .053:.12)
      }
      if(lite){
        const sx=x+q*VIEW.z,sy=y+v*VIEW.z,pad=190*VIEW.z;
        if(sx+pad<0||sx-pad>LW||sy+pad<0||sy-pad>LH)continue
      }
      // 这两座团本已有各区自己的陈设。保留环境光和天气，不在可行走的地坪上再摆一排立体物。
      if(g.ydRaid||g.map.cragWays)continue;
      c.save();c.translate(q,v);c.scale(-side,1);
      const dx=Math.abs((g.player.x-z.x)-(q+(l+r)/2)),dy=(g.player.y-z.y-(n+b)/2)*KY-v;
      c.globalAlpha=dx<92&&dy>-151&&dy<72 ? .26:combat ? .62:.92;
      if(scattered)c.rotate(1.14);
      if(soaked&&side===1)plinth(c,29);
      else if(lite&&c.globalAlpha>=.5)decor(c,z,side,side<0?left:right,t+side,body,tint,id);
      else landmark(c,side<0?left:right,t+side,body,tint);
      c.restore()
    }
    if(!FX.low&&!khRaidPressure(g)){
      c.globalAlpha=(combat ? .52:.94)*(recede ? .27:1);
      weather(c,soaked?'tide':mode,t,w,h,body,soaked?'#76d8d5':light,id,lite)
    }
    c.restore()
  }
  // 路灯在桥的肩部。幽都另有地道与无实体暗桥，只在有栏杆的开阔中段放置。
  function beacons(c,g,hw,hh){
    for(const w of g.ydRaid?ydWays:g.map.cragWays){
      if(w.hide||w.l<(g.ydRaid?870:260))continue;
      const cx=(w.x+w.X)/2,cy=(w.y+w.Y)/2;
      if(Math.abs(cx-CAM.x)>hw+w.r+60||Math.abs(cy-CAM.y)>hh+w.r+160)continue;
      if(g.ydRaid&&ydRooms.some(z=>cx>=z.x+z.box[0]-60&&cx<=z.x+z.box[2]+60&&cy>=z.y+z.box[1]-60&&cy<=z.y+z.box[3]+60))continue;
      const reg=g.ydRaid?ydRegion(cx,cy):g.map.zones[w.a-1].reg;
      const light=(g.ydRaid?youdu:tianqing)[(reg-1)*4+1][4];
      // 天倾桥灯固定在外挑的灯座上，门桥要让开门闩的中线。
      const k=w.gate ? .27 : .5,span=(w.r+(g.map.cragWays&&!g.ydRaid?26:-7))/w.l;
      for(const side of [-1,1]){
        const [x,y]=W2S(w.x+w.dx*k+side*w.dy*span,w.y+w.dy*k-side*w.dx*span);
        c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z);c.globalAlpha=.86;
        if(g.map.cragWays&&!g.ydRaid&&side*w.dx<0){
          const bx=w.x+w.dx*k+side*w.dy*span,by=w.y+w.dy*k-side*w.dx*span;
          // 近岸灯罩投影朝上时，让出经过的队员和猎宠。
          for(const u of g.party){
            if(u.alive&&Math.abs(u.x-bx)<44&&u.y<=by&&u.y>by-138||
              u.pet&&Math.abs(u.pet.x-bx)<36&&u.pet.y<=by&&u.pet.y>by-113){c.globalAlpha=.26;break}
          }
        }
        plinth(c,14);c.fillStyle='#211c24';c.fillRect(-5,-37,10,26);
        c.fillStyle='#745638';c.fillRect(-4,-35,3,24);
        form(c,'#191820',-10,-30,-13,-50,0,-66,13,-50,10,-30);
        form(c,light,-7,-34,-9,-49,9,-49,7,-34);
        c.fillStyle='#482b1f';c.fillRect(-1,-50,2,17);
        form(c,'#976e39',-16,-49,0,-59,16,-49,0,-52);
        glow(c,0,-43,53,55,light,.46+.08*Math.sin(3*NOW+w.x));
        c.restore()
      }
    }
  }
  return (c,g,hw,hh)=>{
    const rooms=g.ydRaid?ydRooms:g.map.zones,book=g.ydRaid?youdu:tianqing;
    for(let i=0;i<rooms.length;i++){
      const z=rooms[i],box=z.box;
      if(!book[i]||Math.abs(z.x-CAM.x)>hw+Math.max(-box[0],box[2])+110||
         Math.abs(z.y-CAM.y)>hh+Math.max(-box[1],box[3])+260)continue;
      room(c,g,z,book[i],i)
    }
    if(!g.ydRaid)beacons(c,g,hw,hh); // 幽都桥边已有独立火盆。
    khFloorWash.pack=khFloorWash.gong=false
  }
})();
