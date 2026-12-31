/* 永夜王庭内廷。只读战斗状态，装饰使用本地时间，不消耗战斗随机数。
 * 世界坐标画地面和投影，竖直的陈设局部抵消 KY。前景只放短时碎片和星光。 */
const CROWN_PALACE=(()=>{
  const {sin,cos,PI}=Math,turn=PI*2,unit=x=>Math.max(0,Math.min(1,x));
  const runs=new WeakMap(),tiles=new Map();
  function stroke(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function line(c,x,y,a,b,col,w=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);stroke(c,col,w)
  }
  function disk(c,x,y,r,h,col,rim,w=1){
    c.beginPath();c.ellipse(x,y,r,h,0,0,turn);
    if(col){c.fillStyle=col;c.fill()}if(rim)stroke(c,rim,w)
  }
  function poly(c,pts,col,rim,w=1){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fillStyle=col;c.fill();if(rim)stroke(c,rim,w)
  }
  function wash(c,x,y,r,col){
    const ink=c.createRadialGradient(x,y,0,x,y,r);
    ink.addColorStop(0,col);ink.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=ink;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function shade(c,x,y,a,b,...cols){
    const s=c.createLinearGradient(x,y,a,b);cols.forEach((v,i)=>s.addColorStop(i/(cols.length-1),v));return s
  }
  function spark(c,x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    poly(c,[0,-1,.14,-.17,.66,0,.14,.16,0,1,-.14,.16,-.66,0,-.14,-.17],col);
    c.restore()
  }
  function tile(key,w,h,paint){
    if(!tiles.has(key)){
      const im=mkCv(w,h),c=im.getContext('2d');c.translate(w/2,h/2);paint(c);tiles.set(key,im)
    }
    return tiles.get(key)
  }

  // 镜厅一屏几十颗四角星，贴图比逐颗描路径省得多（用户 2027-01-01：团本发烫）。
  function glint(c,x,y,r,col){
    c.drawImage(tile('星'+col,46,66,q=>spark(q,0,0,32,col)),x-r*.71875,y-r*1.03125,r*1.4375,r*2.0625)
  }

  // 宴会厅。桌布、剪绒、浮雕铜餐具在离屏画布只画一次。
  function feast(c){
    const wood=shade(c,-53,0,53,0,'#21151a','#8b623f','#3f2123','#ba875a','#402223');
    c.fillStyle=wood;c.fillRect(-52,-134,104,296);
    c.fillStyle='#28121c';c.fillRect(-48,-137,96,276);
    const velvet=shade(c,-49,0,49,0,'#330e22','#90313b','#4c182a','#932e3e','#3d1120');
    c.fillStyle=velvet;c.fillRect(-49,-136,98,263);
    for(const x of [-48,-41,-12,12,41,48])line(c,x,-136,x,128,'#c69352',2);
    for(let i=-2;i<=2;i++){
      const y=i*52;
      for(const s of [-1,1]){
        const x=s*27;
        disk(c,x,y+4,16,20,'#230f18');
        disk(c,x,y,15,20,shade(c,x-9,y-11,x+8,y+13,'#fff1cb','#b3a29b','#59414d','#d5be93'),'#705040',2);
        disk(c,x,y,11,14,'#53313a','#d7be99',1.5);
        for(let k=0;k<4;k++)disk(c,x+6*cos(k*4),y+7*sin(k*4),4,6,['#c05b35','#d49956','#7d3038','#919248'][k]);
        line(c,x+17*s,y-13,x+17*s,y+10,'#ffdfa5',2);
        disk(c,x-s*10,y-22,5,6,'#550c18','#c19255',2)
      }
      disk(c,0,y+3,9,11,'#311a22','#cc9049',2);
      disk(c,0,y+1,5,6,i%2?'#88402c':'#efc480')
    }
    poly(c,[-48,124,48,124,46,151,26,144,10,160,-20,146,-49,155],velvet,'#a56845',2);
    for(let i=-1;i<=1;i++)poly(c,[i*29-11,124,i*29+11,124,i*29,144],'#59142a','#d5a653',2)
  }
  function fallen(c){
    // 翻倒后只见桌底和折腿，半边桌布挂在断口上。
    for(let i=0;i<6;i++){
      const x=-51+i*17;
      const h=141+19*sin(i*2.8),d=143-20*cos(i*3.7);
      poly(c,[x,-h,x+13,-h-9,x+17,-h,x+17,d-8,x+11,d+7,x,d],
        shade(c,x,0,x+17,0,'#45272a','#6d402c','#392027'),'#22131a',2)
    }
    for(const v of [-108,105]){
      line(c,-48,v,48,v,'#281b1c',17);line(c,-48,v-1,48,v-1,'#986146',10);
      for(const d of [-1,1]){
        disk(c,d*32,v,8,8,'#a77859','#392624',3);
        line(c,d*32,v,d*49,v+24,'#4b3025',11)
      }
    }
    poly(c,[20,-141,43,-156,48,-104,43,-34,58,18,36,23,31,-43,17,-59,32,-92],'#69182c','#b58356',2)
  }
  function count(c,g,z,b,n,r,t){
    const phase=n?n.stage:b?.alive?1:3,energy=unit((n?.manor?.energy||0)/100);
    if(phase>=2&&r.flip==null)r.flip=n?t:t-5;
    if(phase===3&&r.fall==null)r.fall=n?t:t-5;
    const drop=unit((t-(r.fall??Infinity))/.84);
    if(n&&t-n.t0<1.4){
      // 旧宴客离席的位置。飞散的是无碰撞的剪影，避免和实际血蝠混淆。
      const k=unit((t-n.t0)/1.4);
      c.save();c.globalAlpha*=1-k*k;
      for(let i=0;i<15;i++){
        const dx=206*(i%3-1),dy=-280+i%5*13;
        const flap=23*sin(i+t*31);
        c.save();c.translate(dx+(i%2?1:-1)*k*(210+24*i),dy-k*(347+37*(i%7)));
        poly(c,[-25,flap,-12,flap*.4,0,2,10,flap*.6,23,flap,16,9,6,11,0,20,-9,8,-16,10],'#190f25');
        c.restore()
      }
      c.restore()
    }
    if(drop){
      const moon=shade(c,0,-550,0,335,'#98bbfb00','#9fc8ff49','#b4cfff00');
      for(const x of [-390,140])poly(c,[x,-550,x+103,-550,x+337,420,x+90,420],moon)
    }
    for(const s of [-1,1]){
      // 铜槽中的血量只跟随真实血能。英雄金线和血池仍由机制层绘制。
      const x=s*279;
      line(c,x,-345,x,345,'#351c26ba',13);
      line(c,x+s*6,-345,x+s*6,345,'#b888568a',2);
      if(energy)line(c,x,-345,x,-345+690*energy,'#dd3a51',6);
      for(let y=-338;y<=344;y+=22)line(c,x-5,y,x+5,y+3,'#ab8056aa',3);
      for(const d of [-1,1]){
        const f=unit((t-(r.flip??Infinity)-(s+d+2)*.065)/.86),a=1-(1-f)**3;
        c.save();c.translate(s*(345+102*a),d*(185+26*a));c.rotate(-s*d*(.064+.58*a));
        disk(c,4,19,75,166,'#0c031978');
        c.translate(0,-sin(f*PI)*93);
        c.scale(Math.max(.07,Math.abs(cos(PI*f)))*(1-.25*a),1);
        c.drawImage(f<.5?tile('feast',116,334,feast):tile('fallen',116,334,fallen),-58,-167);
        if(!f){
          for(const v of [-104,0,104]){
            line(c,0,v-6,0,v-33,'#4a1e1e',9);line(c,-2,v-6,-2,v-33,'#ffe1a6',5);
            const h=v-42+sin(t*9+d+v)*2;
            wash(c,0,h,55,'#ff912787');disk(c,0,h,3.2,8,'#fff2ac')
          }
        }
        c.restore();
        if(f){
          for(let i=0;i<12;i++){
            const px=345+f*(94+148*sin(i*7)),py=d*(185+136*cos(i*2.7));
            disk(c,s*px,py-195*Math.abs(sin(PI*f))*((i%4+2)/6),i%3+4,4,i%2?'#eac69f':'#7e2940','#311526',1)
          }
        }
      }
      c.save();c.translate(s*314,-355+drop*288);c.scale(1,1/KY);c.rotate(s*(.04*sin(t*1.57)+drop*.87));
      if(drop<1)line(c,0,-400,0,-82,'#493336',4);
      else c.globalAlpha*=.58;
      rqShaftSprite(c,g,11,-87,-102,174,168);
      if(drop<1)wash(c,0,19,111,'#ffa25443');
      c.restore()
    }
  }

  // 桥隙上是可透视的镜砖，边缘跟随各段弯桥，星空和桥下的倒影仍可见。
  let bed=null;
  function trace(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()}
  // 镜砖、棱线、菱纹都不动，按当前镜头的清晰度烘成一张。只剩星光、流光和倒影逐帧画。
  function glassBed(c,hull){
    const m=c.getTransform?.();
    if(!m||m.b||m.c||!(m.a>0)||!(m.d>0)||typeof document==='undefined')return null;
    const xs=hull.filter((v,i)=>!(i%2)),ys=hull.filter((v,i)=>i%2),x=Math.min(...xs)-4,y=Math.min(...ys)-4,w=Math.max(...xs)+4-x,h=Math.max(...ys)+4-y;
    let a=Math.ceil(m.a*4)/4,b=Math.ceil(m.d*4)/4;const over=Math.sqrt(w*a*h*b/2200000);if(over>1){a/=over;b/=over}
    if(!bed||bed.a!==a||bed.b!==b||bed.x!==x||bed.w!==w||bed.h!==h||bed.q.isContextLost?.()){
      if(bed)khPilotFree(bed.cv);bed=null;
      const layer=khTryLayer(Math.round(w*a),Math.round(h*b));if(!layer)return null;
      const cv=layer.cv,q=layer.ctx;
      q.scale(cv.width/w,cv.height/h);q.translate(-x,-y);q.lineJoin=c.lineJoin;q.lineCap=c.lineCap;glassTile(q,hull);
      bed={cv,q,a,b,x,y,w,h}
    }
    return bed
  }
  function glassTile(c,hull){
    const tint=shade(c,-444,-419,489,407,'#668ce739','#aad8f465','#687abe3d','#d8d2ff6f','#d3aeff27');
    poly(c,hull,tint,'#a6deff59',4);c.clip();
    const rib=(x,y,a,h)=>{
      line(c,x,y,a,h,'#22284c5a',6);line(c,x,y+3,a,h+3,'#bcfbff88',2)
    };
    for(let i=-4;i<=4;i++){
      rib(-791,i*270-574,791,i*270+574);
      rib(-791,i*270+574,791,i*270-574)
    }
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const x=(i+j)*186,y=(j-i)*135;
      poly(c,[x-16,y,x,y-12,x+16,y,x,y+12],'#5d5975bc','#cadbf3b2',2)
    }
  }
  function glassWay(c,g,z,t){
    c.save();
    const hull=g.map?.arenas?.find(a=>a.boss===z.boss)?.rim?.flat()||[-606,-225,-376,-294,-297,-447,-13,-568,155,-418,447,-421,572,-255,455,-112,639,2,496,162,374,188,328,355,227,511,12,563,-151,385,-369,320,-487,118,-597,-9];
    const base=glassBed(c,hull);
    if(base){c.drawImage(base.cv,base.x,base.y,base.w,base.h);trace(c,hull);c.clip()}
    else glassTile(c,hull);
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)glint(c,(i+j)*186,(j-i)*135,9+3*sin(t*3+i-j),'#d3ffff');
    const drift=t*102%2400-1190;
    for(const a of [0,60,865]){
      const x=drift+a;
      poly(c,[x,-590,x+35,-590,x-585,590,x-625,590],'#d9ebff17')
    }
    const u=g.player;
    if(u.alive){
      c.save();c.translate(u.x-z.x,u.y-z.y+3);c.scale(1,-.82/KY);c.globalAlpha*=.27;
      khHeroStamp(c,0,0,1.29,false,{s:1.29,a:u.face,walk:u.walk,mv:u.moving,t,noShadow:true});c.restore()
    }
    c.restore()
  }
  // 女巫的身影在主镜内。开战时破镜，交给正常战斗画笔，镜底仅留断口。
  function frame(c,w,h){
    c.beginPath();c.moveTo(-w,0);c.lineTo(-w,-h*.56);
    c.bezierCurveTo(-w,-h*.86,-w*.33,-h*.85,0,-h);
    c.bezierCurveTo(w*.33,-h*.85,w,-h*.86,w,-h*.56);
    c.lineTo(w,0);c.closePath()
  }
  // 镜框分前后两层，都不动，各烘一张。中间的镜面照旧实时画
  const silverOf=c=>shade(c,-110,-215,102,0,'#3b355c','#bce4fb','#515079','#b9acc9','#605076');
  function mirrorBack(c,open){
    disk(c,0,4,149,14,'#0d12246f');
    frame(c,112,247);
    if(!open){c.fillStyle='#15182d';c.fill()}
    stroke(c,'#151428',22);stroke(c,silverOf(c),14);stroke(c,'#26324f',6);stroke(c,'#c3dff7',2)
  }
  function mirrorTrim(c){
    const silver=silverOf(c);
    for(const d of [-1,1]){
      poly(c,[107*d,4,121*d,-181,134*d,-219,138*d,-132,147*d,6],silver,'#222338',4);
      spark(c,d*130,-169,14,'#affaff');
      line(c,0,5,154*d,5,'#c2ad97',4)
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      for(let i=0;i<7;i++){
        const q=-7-i*28,x=124+4*cos(i);
        poly(c,[x,q-12,x+4,q-6,x,q,x-5,q-6],'#bdefff','#534568',1.5)
      }
      poly(c,[0,-246,49,-226,29,-259,75,-211,44,-215,21,-228,0,-223],silver,'#29253b',3);
      c.restore()
    }
    spark(c,0,-245,31,'#94f9ff')
  }
  function mirror(c,g,z,b,n,r,t){
    const waiting=!!b&&hidden(g,b),age=n?t-n.t0:waiting?0:9;
    if(waiting||!r.glass)r.glass={x:waiting?b.x-z.x:0,y:waiting?b.y-z.y:0};
    const X=r.glass.x,Y=r.glass.y;
    glassWay(c,g,z,t);
    if(b?.alive){
      c.save();c.translate(b.x-z.x,b.y-z.y+6);c.scale(1,-.83/KY);c.globalAlpha*=.15;
      drawDyBoss(c,0,0,'nt_witch',{actor:b,royal:true,s:.84,t,dir:cos(b.face||0)<0?-1:1});
      c.restore()
    }
    const pt=g.player;
    for(const k of [-1,1,0]){
      const open=!k&&!waiting,shut=k&&n?.weak>t;
      if(open&&age>1.1)continue;
      const x=k?405*k:X,y=k?-137:Y;
      c.save();c.translate(x,y);c.scale(1,1/KY);
      if(open){c.globalAlpha*=unit(1-age/1.1);c.scale(1+age*.36,1+age*.13)}
      if(k){c.scale(.67,.67);c.rotate(.12*k)}
      if(open)mirrorBack(c,true);
      else c.drawImage(tile('镜底',480,456,q=>{q.scale(1.5,1.5);q.translate(0,128);mirrorBack(q)}),-160,-280,320,304);
      if(!open){
        c.save();frame(c,104,236);c.clip();
        c.fillStyle=shade(c,-72,-216,58,-9,'#8c8bbf','#31517a','#212747','#5993aa');
        c.fillRect(-110,-242,220,246);
        for(let i=0;i<21;i++)glint(c,84*cos(i*3.7),-30-170*((i*.82+t*.08)%1),i%5+2,'#b9f4ffbe');
        if(!k){
          wash(c,0,-100,130,'#8dd8ff87');
          drawDyBoss(c,0,-6,'nt_witch',{actor:b,royal:true,s:.84,t,dir:Math.cos(b.face||0)<0?-1:1})
        }else if(pt.alive&&Math.abs(pt.x-z.x)<690&&!shut){
          c.globalAlpha*=.62;khHeroStamp(c,-(pt.x-z.x)*.19,Math.min(0,-32+(pt.y-z.y)*.055),2.36,true,
            {s:2.36,a:PI-pt.face,walk:pt.walk,mv:pt.moving,t,noShadow:true})
        }
        let sh=(t*69+k*73+300)%520-280;
        for(const dx of [0,37])poly(c,[sh+dx,-253,sh+dx+(dx?11:29),-253,sh+dx-87,0,sh+dx-105,0],'#d2f6ff43');
        if(shut)for(let i=0;i<9;i++)line(c,0,-92,182*cos(i*2.8),-92+175*sin(i*2.8),'#b5eaff',2.6);
        c.restore()
      }else{
        for(let i=0;i<13;i++){
          const a=i/13*turn,dx=108*Math.sign(cos(a))*Math.min(1,Math.abs(cos(a))*1.8),dy=-113+112*sin(a);
          poly(c,[dx,dy,dx*.7,dy*.84-14,dx+7,dy-15],'#a5d7fa82','#b4dbec')
        }
        c.globalAlpha*=.52
      }
      c.drawImage(tile('镜饰',480,456,q=>{q.scale(1.5,1.5);q.translate(0,128);mirrorTrim(q)}),-160,-280,320,304);c.restore()
    }
    if(!waiting&&age<1.2)burst(c,X,Y-142,age/1.2,1);
    if(n?.cast?.kind==='mirror'){
      // 每收齐一片，真实碎片的方向就亮起一缕反光，未拾取的继续由原机制提示。
      const j=n.cast;
      for(const p of j.shards)if(p.done){
        const x=p.x-z.x,y=p.y-z.y;
        wash(c,x,y,52,'#84def344');spark(c,x,y,8+3*sin(5*t),'#d9feff')
      }
    }
  }
  function burst(c,x,y,f,mul){
    if(f<0||f>=1)return;
    c.save();c.translate(x,y);c.globalAlpha*=1-f*f;
    for(let i=0;i<32;i++){
      const a=i*2.4,v=100+(i%7)*48;
      c.save();c.translate(cos(a)*v*f*mul,((sin(a)*v-270)*f+510*f*f)*mul);c.rotate(a+f*(i%6+3));c.scale(mul,mul);
      poly(c,[-5,-12,11,6,-6,17],i%3?'#9eeafda5':'#f9faff','#d9effe',1.6);c.restore()
    }
    c.restore()
  }
  // 直接用大教堂底图的真管风琴。合唱前后管口发光，安魂时前排的烛焰熄灭。
  function choirStall(c){
    const folds=shade(c,-25,-33,20,-44,'#0d1723','#457286','#303553','#1e2247','#606989');
    poly(c,[-29,-3,-14,-44,-17,-64,-4,-84,9,-77,17,-60,12,-48,26,-8,16,-3,8,-9,-3,-4,-9,-7],folds,'#131427',3);
    poly(c,[-7,-47,-8,-67,0,-77,13,-63,10,-52],'#101024','#bcb6ab',2);
    line(c,-6,-45,4,-21,'#ac9058',3);
    line(c,-18,-38,-13,-10,'#2e2543',4);
    poly(c,[-16,-47,3,-40,12,-55,13,-43,2,-24,-20,-35],'#2a3156','#d9b066',2);
    poly(c,[-10,-28,6,-39,13,-29,-9,-17],'#514368','#1c1727',2);
    poly(c,[4,-47,18,-50,31,-47,29,-28,18,-31,6,-28],'#bda580','#513650',2);
    for(const x of [8,21])for(let i=0;i<3;i++)line(c,x,-43+i*4,x+7,-43+i*4,'#654851',1.5);
    line(c,42,0,42,-51,'#795131',8);line(c,43,-1,43,-51,'#ead3a4',4)
  }
  function siren(c,g,z,b,n,r,t){
    const j=n?.cast,song=j?.kind==='note',mute=j?.kind==='hush'&&t>=j.go;
    const silenced=mute||n?.weak>t||!b?.alive;
    const beat=song?unit(1-(j.beat-t)/1.55):0;
    for(const s of [-1,1]){
      const x=s*199;
      if(song){
        c.save();c.globalCompositeOperation='lighter';
        for(let i=0;i<9;i++){
          const dx=(i-4)*23,light=.5+.5*cos(7*beat-i*.68);
          c.globalAlpha=.13+.40*light;
          const h=-572+88*cos(i*.72);
          const beam=shade(c,0,h,0,-290,'#539fe900','#96e8feca','#67d1e52d');
          line(c,x+dx,h,x+dx,-291,beam,9);
          wash(c,x+dx,-359,36,'#ccefff85')
        }
        c.restore()
      }
      // 唱诗席是装饰，真修女的移动、静音区和祷词施法条由战斗层绘制。
      for(let i=0;i<5;i++){
        c.save();c.translate(s*(459-i*i*5),-148+i*100);c.scale(-s,1/KY);
        disk(c,0,0,33,8,'#110d27aa');
        const glow=.4+.45*sin(i+4*t);
        c.translate(0,song?4*glow:0);
        if(silenced)c.globalAlpha*=.48;
        c.drawImage(tile('chorister',116,188,choirStall),-58,-94);
        if(!silenced){
          line(c,3,-64,9,-63,'#b3f0ff',2);
          wash(c,42,-57,38,'#ffab476a');disk(c,42,-56,3,6+3*glow,'#ffeab4');
          if(song){
            const w=(i*.41+t*.75)%1;
            c.globalAlpha*=1-w;
            spark(c,22+29*w,-61-65*w,8,'#c0f8ff');wash(c,9,-58,22,'#85ceff66')
          }
        }
        c.restore()
      }
    }
    if(!song)return;
    const x=b.x-z.x,y=b.y-z.y;
    // 镜头里水纹和真实的合唱圈同速。每个静音区分别裁剪，重叠处也不漏光。
    c.save();
    for(const q of n.hush){
      c.beginPath();c.rect(-775,-875,1550,1750);c.moveTo(q.x-z.x+q.r,q.y-z.y);
      c.arc(q.x-z.x,q.y-z.y,q.r,0,turn);c.clip('evenodd')
    }
    const k=beat||((t-j.t0)%1.55)/1.55;
    c.globalAlpha*=beat?.74:.24;
    for(let i=0;i<3;i++){
      const radius=20+420*k-i*24;if(radius<=0)continue;
      c.beginPath();
      for(let j=0;j<=144;j++){
        const a=turn*j/144,amp=radius+(4+i*2)*sin(t*9+a*18);
        c.lineTo(x+cos(a)*amp,y+sin(a)*amp)
      }
      stroke(c,['#fbbce7','#d798ff','#ab82ed'][i],3-i*.6)
    }
    c.restore()
  }

  function orrery(c){
    const gold=shade(c,-134,-90,139,103,'#53365b','#e69c54','#fde4a1','#825953','#ffc462','#653450');
    for(const r of [158,142,121,77]){
      disk(c,0,0,r,r,null,'#22162e',8);disk(c,0,0,r,r,null,gold,r===158?5:2.6)
    }
    for(let i=0;i<96;i++){
      c.rotate(turn/96);line(c,0,143,0,i%4?149:156,gold,i%4?1.5:3);
      if(i%8===0){
        poly(c,[0,105,-5,122,0,134,5,122],'#fff1b5','#9d6353',2);
        line(c,0,81,0,102,'#cc984e',2)
      }
    }
  }
  // 王座上层的收口与下层红毯在同一条中线上。前缘、踏面和踢面分开绘制。
  function stair(c){
    c.translate(0,350);
    const top=-565,base=-115,steps=15;
    const w=p=>125+75*p,y=p=>top+450*p,tread=i=>crownTread(i/steps);
    const ink='#181422',gold='#dbac69',gleam='#ffe2a4';
    const front=(x,h,r,d,fill,edge=ink,n=1.6)=>poly(c,[x-r,h,x+r,h,x+r,h+d,x-r,h+d],fill,edge,n);
    const metal=(x,r)=>shade(c,x-r,0,x+r,0,'#482c26','#da9851','#ffe5a1','#8d562c','#472b25','#ba8145');
    // 透明接触阴影落在下层地砖上，阶后两边是暗色石砌斜墙。
    c.save();c.translate(0,base+8);c.scale(1,.22);
    wash(c,0,0,294,'#09051ac9');c.restore();
    poly(c,[-145,top+3,145,top+3,244,base-32,207,base+15,-204,base+15,-232,base-24],
      shade(c,0,top,0,base,'#120b1540','#090615ca','#080513bb'));
    for(const k of [-1,1]){
      c.save();c.scale(k,1);
      poly(c,[106,top,132,top,180,top+82,214,base-28,197,base+7,116,base-1],
        shade(c,127,0,213,0,'#120e18','#44323a','#191725','#5c4947','#241d26'),ink,3);
      for(let i=1;i<9;i++){
        const h=top+46*i;
        line(c,131+i*5,h,172+i*4.8,h+5,'#100d18',3);
        line(c,134+i*5,h+3,172+i*4.8,h+8,'#9e725f73',1.6)
      }
      c.restore()
    }
    // 承托顶端两根望柱，红毯边线与王座前的横向金边齐平。
    front(0,top-22,131,28,shade(c,0,top-22,0,top+6,'#a27f65','#634f4a','#312a32'));
    front(0,top-23,79,30,'#661732','#c49056');
    line(c,-122,top-2,122,top-2,'#d6a66c',3);
    for(let i=0;i<steps;i++){
      const a=tread(i),p=tread(i+1),h=y(a),end=y(p),edge=h+(end-h)*.51;
      const l=w(a),r=w(p),u=l*.586,v=r*.586;
      const stone=shade(c,0,h,0,edge,'#655055','#94817c','#ccb39a','#eed1a1');
      const rise=shade(c,0,edge,0,end,'#18131d','#43333b','#664d45','#2b2027');
      poly(c,[-l,h,l,h,r,edge,-r,edge],stone,ink,1.5);
      front(0,edge,r,end-edge,rise);
      const carpet=shade(c,-v,0,v,0,'#300e20','#651735','#821d3d','#711939','#842243','#521029','#300f1c');
      poly(c,[-u,h,u,h,v,edge,-v,edge],carpet);
      front(0,edge,v,end-edge,shade(c,0,edge,0,end,'#1c0a14','#411022','#571229','#310e1c'),null);
      for(const k of [-1,1]){
        // 石材接缝、两道窄金边及织纹，随每一阶前折，不沿斜面连续滑过。
        const x=k*v;
        line(c,k*l*.83,h,k*r*.83,edge,'#614450',1.7);
        line(c,k*r*.83,edge,k*r*.83,end,'#221622',2.3);
        for(const [q,d] of [[1,4.6],[.965,1.5],[.84,1.8]]){
          line(c,k*u*q,h,x*q,edge,'#edb45f',d);
          line(c,x*q,edge,x*q,end,'#88502d',d)
        }
        const cx=x*.90,cy=(h+edge)/2;
        poly(c,[cx-4,cy,cx,cy-4,cx+4,cy,cx,cy+4],'#ebac5d');
        line(c,x,edge+.5,k*r,edge+.5,'#ffdaa2',2.2);
        line(c,x,edge+4,k*r,edge+4,'#120f1b',2.2);
        line(c,k*(l-15),h,k*(r-15),edge,'#17112450',20)
      }
      line(c,-v,edge,v,edge,'#eb788344',2.4);
      line(c,-v,edge+3,v,edge+3,'#0d071587',3.2);
      if(i%3===1)poly(c,[-11,(h+edge)/2,0,h+2,11,(h+edge)/2,0,edge-2],'#d6a16259')
    }
    // 两侧扶手由实心裙墙、石柱、铜压顶构成，末端柱脚压住最下一级。
    for(const k of [-1,1]){
      c.save();c.scale(k,1);
      poly(c,[111,top-15,135,top-15,212,base-15,212,base+5,186,base+5,111,top+2],
        shade(c,111,0,212,0,'#786057','#281d28','#947769','#3a3036','#26212d'),ink,3);
      const rail=(off,dx,color,d)=>line(c,125+dx,top+off,200+dx,base+off,color,d);
      rail(-12,0,'#a88764',15);rail(-14,-5,'#ecd7a3',3);
      for(let i=1;i<12;i++){
        const p=i/12,x=w(p),h=y(p);
        front(x,h-60,5,45,metal(x,5));
        for(const hh of [h-56,h-29,h-21])front(x,hh,8,5,metal(x,8))
      }
      rail(-60,0,'#1c1622',23);rail(-61,0,'#625047',17);
      rail(-66,-1,'#cfa367',10);rail(-68,-3,'#fae5ab',3);
      for(const p of [0,.5,1]){
        const x=w(p),h=y(p),d=p===1?20:15;
        front(x,h-12,d+4,19,shade(c,0,h-12,0,h+7,'#efd3a0','#574340','#29212a'),ink,3);
        front(x,h-66,d,54,shade(c,x-d,0,x+d,0,'#352734','#9d8268','#4d3a3e','#191727'),ink,3);
        front(x,h-58,d*.64,39,'#2c1f2a','#ba854a',2);
        spark(c,x,h-39,15,'#ffe19a');
        for(const [v,r] of [[-76,d+4],[-66,d+1],[-19,d],[-13,d+3]])front(x,h+v,r,7,metal(x,r),ink,1.5);
        disk(c,x,h-86,9,14,metal(x,9),ink,2);
        disk(c,x-3,h-91,2.5,4,gleam);line(c,x-9,h-76,x+9,h-76,gold,2.5)
      }
      c.restore()
    }
  }
  function king(c,g,z,b,n,r,t){
    c.drawImage(tile('stair',608,864,stair),-304,-782);
    const j=n?.cast,guard=j?.kind==='king'&&g.byId[j.guard];
    if(guard)r.source={x:guard.x,y:guard.y};
    const lock=n?.lock?.until>t,win=n?.flash?.until>t,terminal=!b?.alive||b.hp<=b.hpMax*.3;
    const hue=lock?'#ee9aff':win?'#78ffef':'#ffdd8c';
    c.save();c.translate(0,-755);c.scale(.56,.56/KY);
    const angle=t*.113;
    // 星盘只留金线，透出座椅的红丝绒。真正窃星时才点亮星核。
    const lit=lock||win||n?.ready;
    c.globalAlpha*=lit?1:.61;
    c.save();c.rotate(angle);
    if(terminal){
      // 王冠坠落后散成四瓣，仍让出正中的真实单位、危险区和技能标记。
      const plate=tile('orrery',332,332,orrery);
      for(let i=0;i<4;i++){
        c.rotate(PI/2);c.save();c.translate(17+7*cos(t+i),19+7*sin(t+i));c.rotate(.1);
        c.drawImage(plate,166,166,166,166,0,0,166,166);c.restore()
      }
    }else c.drawImage(tile('orrery',332,332,orrery),-166,-166);
    c.restore();
    if(!lit)c.globalAlpha*=.55;
    for(let i=0;i<3;i++){
      c.save();c.rotate(angle*(i%2?-2:1)+i*PI/3);
      disk(c,0,0,94,34,null,hue,2);
      const a=(i+1)*2.1+t*.84;
      disk(c,94*cos(a),34*sin(a),5,5,hue);
      c.restore()
    }
    if(lit)wash(c,0,0,n?.ready?142:94,hue+'93');
    spark(c,0,0,44+6*sin(t*2),hue);spark(c,0,0,26,'#fff9df');
    c.restore();
    if(!n)return;
    // 献星从技能持有者出发，夺回的终点也必须是玩家，而非固定在王座上。
    if(guard){
      const v=unit((t-j.t0)/.78);
      if(v<1)trail(c,g.player,guard,z,v,hue,132);
      else trail(c,guard,b,z,(j.age%1.33)/1.33,hue,54)
    }else if(win&&r.source)trail(c,r.source,g.player,z,unit(1-(n.flash.until-t)/1.5),hue,128);
    else if(lock&&r.source)trail(c,r.source,b,z,unit((8-n.lock.until+t)/.76),hue,100)
  }
  function trail(c,p,q,z,f,col,h){
    if(f>=1)return;
    for(let i=8;i>=0;i--){
      const k=Math.max(0,f-i*.024),x=p.x-z.x+(q.x-p.x)*k,y=p.y-z.y+(q.y-p.y)*k-h*sin(k*PI);
      if(!i){wash(c,x,y,40,col+'7a');spark(c,x,y,25,col)}
      else disk(c,x,y,5-i*.48,6-i*.54,col+'a1')
    }
  }

  const scenes={nt_count:count,nt_witch:mirror,nt_siren:siren,nt_king:king};
  function hidden(g,u){
    return !!(g.crown&&u.mob==='nt_witch'&&u.alive&&!u.combat&&g.night?.type!=='nt_witch')
  }
  function draw(c,g,z){
    if(!g.crown||!scenes[z.boss])return;
    const b=g.bossU.find(u=>u.mob===z.boss),n=g.night?.type===z.boss?g.night:null;
    if(!runs.has(g))runs.set(g,{});
    const book=runs.get(g);let r=book[z.boss];
    if(!r||r.b!==b||r.n!==n)r=book[z.boss]={b,n,z,glass:r&&r.b===b?r.glass:null};
    c.save();c.translate(z.x,z.y);c.lineJoin='round';scenes[z.boss](c,g,z,b,n,r,g.t);c.restore()
  }
  function front(c,g){
    if(!g.crown||!g.night)return;
    const n=g.night,r=runs.get(g)?.[n.type];
    if(!r||r.n!==n)return;
    // 前景不叠机制提示。破镜时仅少量近片从画面两侧越过。
    if(n.type==='nt_witch'&&g.t-n.t0<.79&&r.glass){
      const [x,y]=W2S(r.z.x+r.glass.x,r.z.y+r.glass.y);
      c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z*KY);c.globalAlpha*=.68;
      burst(c,0,-152,(g.t-n.t0)/.79,1.8);c.restore()
    }
  }
  return {draw,front,hidden,release(){if(bed)khPilotFree(bed.cv);bed=null}}
})();
function crownWitchHidden(g,u){return CROWN_PALACE.hidden(g,u)}
function crownPalace(c,g,z,x0,y0,x1,y1){CROWN_PALACE.draw(c,g,z)}
function crownPalaceFront(c,g){CROWN_PALACE.front(c,g)}
