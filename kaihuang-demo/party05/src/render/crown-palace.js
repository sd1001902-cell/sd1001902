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
        c.save();c.translate(s*(345+102*a),d*(185+26*a));
        if(typeof ntStreetAlpha==='function')c.globalAlpha*=ntStreetAlpha(g,{x:z.x+s*(345+102*a),y:z.y+d*(185+26*a)+163},67+a*77,218);
        c.rotate(-s*d*(.064+.58*a));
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
  // 镜中会再画一次人物，穿过无碰撞的幻镜时整层让开，避免两个头像叠加。
  let mirrorLayer;
  function mirror(c,g,z,b,n,r,t){
    const waiting=!!b&&hidden(g,b),age=n?t-n.t0:waiting?0:9;
    if(waiting||!r.glass)r.glass={x:waiting?b.x-z.x:0,y:waiting?b.y-z.y:0};
    const X=r.glass.x,Y=r.glass.y;
    glassWay(c,g,z,t);
    // 认真身的时候，真身在地上没有倒影。
    if(b?.alive&&n?.cast?.kind!=='veil'){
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
      const opacity=open||typeof ntStreetAlpha!=='function'?1:ntStreetAlpha(g,{x:z.x+x,y:z.y+y+32},k?103:147,k?201:292);
      const scene=c;
      if(opacity<1){
        if(!mirrorLayer)mirrorLayer=mkCv(480,456);
        c=mirrorLayer.getContext('2d');c.clearRect(0,0,480,456);
        c.save();c.scale(1.5,1.5);c.translate(160,280)
      }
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
      c.drawImage(tile('镜饰',480,456,q=>{q.scale(1.5,1.5);q.translate(0,128);mirrorTrim(q)}),-160,-280,320,304);
      if(opacity<1){
        c.restore();c=scene;c.globalAlpha*=opacity;c.drawImage(mirrorLayer,-160,-280,320,304)
      }
      c.restore()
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
        c.save();c.translate(s*(459-i*i*5),[-314,-212,243,345,447][i]);c.scale(-s,1/KY);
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
  return {draw,front,hidden,release(){if(bed)khPilotFree(bed.cv);bed=null;crownHallCache.clear()}}
})();
function crownWitchHidden(g,u){return CROWN_PALACE.hidden(g,u)}
function crownPalace(c,g,z,x0,y0,x1,y1){CROWN_PALACE.draw(c,g,z)}
function crownPalaceFront(c,g){CROWN_PALACE.front(c,g)}

// 侧廊设在两幅底图实际叠合处。砌石接缝随邻区地面错落，只有门槛向路面伸出。
// 短柱的脚座与门前石共用承托，保留原有道路、碰撞与角色脚点。缓存只留近处两座。
const crownHallCache=new Map();
const CROWN_HALL_JOINS=[
  // 区号、轴心、路面半宽、门槛纵向半长、地面纹理取样（原画 640×317）、基石、金属、高光
  [6,-1304,82,205,[193,154,119,58],'#552f34','#bf8752','#ffb65a'],
  [9,-5509,85,185,[235,151,34,18],'#585575','#bdbbea','#9acfff'],
  [14,5518,86,192,[370,224,28,15],'#343b53','#a69373','#8ccaff']
];
// 在王座原画坐标里收起西侧柱基。与殿内采用同一张地表、同一套采样和纵向投影。
// 同一组殿内端点和向西延伸到画幅左侧的交点，门外的石台继续沿这几条线放样。
const CROWN_ROYAL_INLAY=[[195,202,175],[165,212.5,243],[165,214.6,253],[136,333.2,450],[137,336,456]];
function crownRoyalFloor(c,img,w,h){
  const u=w/1774,v=h/887;
  const part=(x,y,a,b,l,t,r,d)=>c.drawImage(img,x*u,y*v,a*u,b*v,l,t,r,d);
  c.save();c.scale(u,v);c.translate(0,360);
  // 先接续同一排大理石，保留右侧原画烛火和嵌线。
  part(542,442,160,41,0,70,185,53);
  part(381,483,138,184,0,123,138,184);
  part(298,667,83,78,0,307,104,78);
  part(298,745,104,142,0,385,138,142);
  part(208,483,80,67,99,123,80,67);
  part(182,456,38,28,159,95,61,29);
  part(123,553,54,15,123,101,54,22);
  part(123,550,20,117,123,190,20,117);
  for(let i=0;i<36;i++){
    c.globalAlpha=1-i/36;
    part(288+i,483,1,67,179+i,123,1,67);
    part(207-i,483,1,67,98-i,123,1,67);
    part(123+i*.32,550,.5,117,123-i,190,1,117);
    part(381+i*.8,667,.8,78,104+i,307,1,78);
    part(402+i*.75,745,.8,142,138+i,385,1,142)
  }
  for(let i=0;i<36;i++){
    c.globalAlpha=(1-i/36)*.56;
    part(125+i*.24,667,.5,30,125-i,307,1,30)
  }
  for(let i=0;i<15;i++){
    c.globalAlpha=1-i/15;
    part(113,549+i*.21,110,1,113,189-i,110,1)
  }
  c.globalAlpha=1;
  // 接续殿内铜嵌线，转角下保留烛光。
  const streak=c.createRadialGradient(122,272,1,122,272,64);
  streak.addColorStop(0,'#fa9f4a68');streak.addColorStop(1,'#d08c3800');
  c.fillStyle=streak;c.fillRect(57,206,130,130);
  for(const [a,b,n] of CROWN_ROYAL_INLAY){
    c.beginPath();c.moveTo(a,b);c.lineTo(0,n);
    c.strokeStyle='#120e1c9f';c.lineWidth=3.3;c.stroke();
    const ink=c.createLinearGradient(a,b,0,n);
    ink.addColorStop(0,'#e9b36174');ink.addColorStop(.23,'#ecb966');ink.addColorStop(1,'#856342');
    c.strokeStyle=ink;c.lineWidth=1.6;c.stroke()
  }
  // 仅收短立柱，保持翼兽、烛架和柱基的轮廓，北侧与楼梯首级齐平。
  c.save();c.translate(0,-85);
  const shade=c.createRadialGradient(82,163,10,82,163,110);
  shade.addColorStop(0,'#060517ec');shade.addColorStop(1,'#070b1c00');
  c.fillStyle=shade;c.fillRect(-32,48,224,224);
  part(0,0,158,309,0,-275,158,218);
  part(0,448,104,62,0,-57,104,63);
  c.save();c.beginPath();
  for(const [x,y] of [[104,-57],[159,-57],[167,-43],[177,-5],[186,25],[195,46],[191,98],[184,134],[177,151],[174,174],[174,188],[110,188],[110,161],[104,150]])c.lineTo(x,y);
  c.closePath();c.clip();part(102,303,94,245,102,-57,94,245);c.restore();
  c.save();c.beginPath();
  for(const [x,y] of [[0,146],[105,146],[106,161],[111,170],[108,182],[114,200],[121,206],[122,228],[116,230],[116,282],[123,286],[123,298],[103,310],[54,310],[54,316],[0,316]])c.lineTo(x,y-144);
  c.closePath();c.clip();part(0,504,124,173,0,0,124,173);c.restore();c.restore();
  const foot=c.createRadialGradient(158,94,4,158,94,49);
  foot.addColorStop(0,'#130e1da8');foot.addColorStop(1,'#130e1d00');
  c.fillStyle=foot;c.fillRect(106,42,103,105);
  const glow=c.createRadialGradient(144,171,1,144,171,53);
  glow.addColorStop(0,'#ffc65569');glow.addColorStop(1,'#ff8b3100');
  c.fillStyle=glow;c.fillRect(90,118,110,110);
  c.restore()
}
// 王座西门前的半圆踏台。坐标原点为王座原画左缘，纵向沿地面缓存投影。
function crownRoyalLanding(c,img,offset){
  const u=img.naturalWidth/1774,v=img.naturalHeight/887;
  const tex=(x,y,w,h,X,Y,W,H)=>c.drawImage(img,u*x,v*y,u*w,v*h,X,Y,W,H);
  c.save();c.translate(offset,0);c.scale(1,1.6);
  const shape=(a)=>{c.beginPath();for(const p of a)c.lineTo(...p);c.closePath()};
  const line=(a,col,w)=>{c.beginPath();for(const p of a)c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
  const fill=(col)=>{c.fillStyle=col;c.fill()};
  const lamp=(x,y,w,h,col)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  };
  const xy=(a,r=0)=>a<-1.16?[55-r*1.46,-119+r*.04]:[154-(290+r)*Math.cos(a),220+(367+r*.62)*Math.sin(a)];
  const angles=[-1.17,-.96,-.73,-.52,-.32,-.10,.13,.35,.55,.77,1.01,1.22,1.39];
  const rim=(r,d=0)=>angles.map(a=>{let [x,y]=xy(a,r);return [x,y+d]});
  // 石台北端承在立柱下。上方铁板吃到沿柱暗部和近处的烛光。
  const foot=c.createLinearGradient(-72,0,12,0);
  foot.addColorStop(0,'#07081200');foot.addColorStop(.85,'#09061897');foot.addColorStop(1,'#09061800');
  c.fillStyle=foot;c.fillRect(-72,-600,84,480);
  lamp(-138,-40,130,265,'#e890312a');lamp(-135,271,126,298,'#bc7d4037');
  for(const [r,y,col] of [[49,12,'#04030e33'],[41,12,'#08041450'],[34,9,'#04020dab']]){
    shape([[0,-110],...rim(r,y),[0,618]]);fill(col)
  }
  c.save();shape([[21,-115],...rim(6),[21,618]]);c.clip();
  c.fillStyle='#181c30';c.fillRect(-252,-180,280,820);
  const X=2080/1774;
  // 纵向与 crownGround 的 514 / 373 像素上下两段共用同一个分界。
  const at=y=>-50+(y-154)*(y<154?550/514:650/373);
  const row=(y,t,x,dx)=>{
    tex(x-192*dx,y+360,216*dx,t-y,-192*X,at(y),216*X,at(t)-at(y)+.65)
  };
  row(68,123,542,160/185);row(123,154,381,.78);row(154,307,381,.78);
  row(307,385,298,.74);row(385,527,298,.74);
  const cast=c.createLinearGradient(-165,0,0,0);
  cast.addColorStop(0,'#17132487');cast.addColorStop(1,'#15112624');
  c.fillStyle=cast;c.fillRect(-236,-185,263,817);
  for(const [a,b,t] of CROWN_ROYAL_INLAY){
    const k=(b-t)/a;
    const path=[[25,at(t+25*k/X)],[-204,at(t-204*k/X)]];
    line(path,'#0e0a17ae',4.8);line(path,'#8d6942',2.5)
  }
  // 向原砖内部重采样一小段，亚像素滚动时两幅地坪不能在同一像素同时半透明。
  c.globalCompositeOperation='destination-in';
  const lap=c.createLinearGradient(3,0,20,0);
  lap.addColorStop(0,'#fff');lap.addColorStop(1,'#fff0');
  c.fillStyle=lap;c.fillRect(-220,-166,255,812);
  c.restore();
  // 单块沿弧面取石，顶面受殿内暖光，南边露出台沿的低侧面。
  const rng=mkRng(16317);
  for(let j=1;j<angles.length;j++){
    const a=angles[j-1],b=angles[j],p=xy(a,-6),q=xy(b,-6),r=xy(b,31),s=xy(a,31);
    const A=[s[0],s[1]+8],B=[r[0],r[1]+8];
    const l=Math.min(p[0],q[0],r[0],s[0]),t=Math.min(p[1],s[1]);
    const w=Math.max(p[0],q[0])-l+1,h=Math.max(q[1],r[1])-t+1;
    shape([s,r,B,A]);fill('#131321');line([A,B],'#07070f',2.4);
    c.save();shape([p,q,r,s]);c.clip();
    const [U,V]=[[355,751],[330,685],[677,802],[550,789],[244,681]][Math.floor(rng()*5)];
    tex(U,V,33,19,l,t,w,h);
    const tones=['#97794f60','#7569685c','#99846d60','#76696167'];
    c.fillStyle=tones[j%4];c.fillRect(l,t,w,h);
    const g=c.createLinearGradient(...xy((a+b)/2,31),...xy((a+b)/2,-6));
    for(const [d,k] of [[0,'#090811aa'],[.12,'#17111f60'],[.28,'#eeb77212'],[.72,'#fdd9a415'],[.9,'#9273521c'],[1,'#120d127e']])g.addColorStop(d,k);
    c.fillStyle=g;c.fillRect(l,t,w,h);
    for(let k=0;k<64;k++){
      c.fillStyle=k%2?'#ffcc9230':'#0e0b1831';
      c.fillRect(l+w*rng(),t+h*rng(),.4+rng()*3.5,.4+rng()*.8)
    }
    c.restore();
    line([p,q,r,s,p],'#0e0a13ed',2.8);
    line([xy(a+.004,29),xy(b-.004,29)],a<0?'#ead4b362':'#d9bd8386',2);
    line([xy(a+.002,25),xy(b-.002,25)],'#19101eab',2);
    line([xy(a+.001,-3),xy(b-.002,-3)],'#dfb378b3',2);
    line([xy(a+.002,3),xy(b-.002,3)],'#18162396',1.8);
    line([xy(a+.003,5),xy(b-.003,5)],'#ffc98b4f',1);
    line([xy(a+.005,-3),xy(a+.005,26)],'#f7d6a95e',1.5)
  }
  for(const angle of [-.74,-.18,.92]){
    const [x,y]=xy(angle,12);
    lamp(x+12,y,85,96,'#ffae4826');
    c.save();c.translate(x,y);c.rotate(-.79*angle);
    for(const j of [-1,1]){
      const t=j*9;
      c.fillStyle='#271918';c.beginPath();c.ellipse(t,0,3.1,2.9,0,0,Math.PI*2);c.fill();
      c.fillStyle='#bb8956';c.beginPath();c.ellipse(t,-.6,2.1,1.9,0,0,Math.PI*2);c.fill();
      c.fillStyle='#fcd78c';c.fillRect(t-1,-1.6,1.8,1.1)
    }
    c.restore()
  }
  lamp(-70,-97,169,75,'#080815ad');lamp(-178,100,88,192,'#ef973717');
  lamp(8,132,116,190,'#ec8c322a');
  c.restore()
}
// 西宴会厅门厅。酒庄原画的葡萄纹为门前嵌石，扇面向红石厅里展开。
function crownWineSill(c,img,cellar){
  if(!cellar)return;
  const rng=mkRng(5608);
  // 原画的大理石与酒庄碎石同层对缝。在酒庄圆章西侧开一个浅弧，南北两端回到原有厅角。
  const xAt=y=>{
    const t=Math.abs(y);
    if(t<=80)return 56-Math.sqrt(104*104-t*t);
    return -10.45+49*(1-Math.exp((80-t)/42))+8*Math.sin((t-80)*.008)
  };
  c.save();c.beginPath();c.moveTo(132,-960);
  for(let y=-960;y<=960;y+=4)c.lineTo(xAt(y),y);
  c.lineTo(132,960);c.closePath();c.clip();
  c.translate(-170,-960);
  ntSpireFloor(c,cellar,5,1548,1920);
  c.restore();
  // 窄铜镶口与两侧酒红石料齐平，延续原有门厅花线。
  c.save();c.lineJoin='round';
  for(let j=-12;j<12;j++){
    const y0=j*80,d=j<0?-1:1;
    const pts=[];
    for(const y of [0,80]){
      const m=y?0:13+rng()*8;
      for(let i=0;i<=20;i++){
        const t=y?y0+80-4*i:y0+4*i;
        pts.push([xAt(t)-m,t])
      }
    }
    c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();
    c.fillStyle=j%3?'#573031':'#623838';c.fill();
    c.strokeStyle='#220f1a';c.lineWidth=2.6;c.stroke();
    for(const [dx,ink] of [[-3,'#ad7847'],[-12,'#784234']]){
      c.beginPath();for(let i=0;i<=20;i++){
        const t=y0+4*i;c.lineTo(xAt(t)+dx,t+d*.5)
      }
      c.strokeStyle=ink;c.lineWidth=1.7;c.stroke()
    }
  }
  c.restore()
}
function crownHallPave(c,img,spec){
  const [id,,r,b,[sx,sy,sw,sh],rock,metal,light]=spec;
  const u=img.naturalWidth/640,v=img.naturalHeight/317,rng=mkRng(497+id);
  const path=pts=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath()};
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const edge=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
  const line=(x,y,x1,y1,col,w=1.5)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);edge(col,w)};
  const wash=(x,y,w,h,col)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(-1,-1,2,2,g);c.restore()
  };
  const texture=(x,y,w,h)=>{
    c.save();const a=rng()<.5,d=rng()<.5;
    c.translate(x+(a?w:0),y+(d?h:0));c.scale(a?-1:1,d?-1:1);
    const p=id===9?Math.floor(3*rng()):0;
    c.drawImage(img,(sx+[0,93,124][p])*u,(sy+[0,0,2][p])*v,sw*u,sh*v,0,0,w,h);c.restore()
  };
  c.save();c.lineJoin='round';
  // 地砖与安息堂按 96 世界单位一排咬合，教堂西门只延续原礼毯。
  if(id===14){
    const start=-162;
    c.save();c.rotate(-Math.PI/2);
    for(let t=start;t<112;t+=72){
      c.drawImage(img,(98+rng()*91)*u,175*v,51*u,13*v,-98,t,196,73);
      crownVelvet(c,t,rng)
    }
    for(const s of [-1,1]){
      c.save();c.scale(s,1);fill(74,start,25,288,'#391c2b');
      for(const [x,t] of [[73,3],[80,1],[94,3]])fill(x,start,t,288,'#b68a50');
      for(let y=-160;y<120;y+=32){
        path([[87,y],[93,y+16],[87,y+32],[81,y+16]]);edge('#c38947',1.4)
      }
      c.restore()
    }
    c.restore();
    for(let y=-94;y<96;y+=4)line(start-5-rng()*12,y+2,start+1,y,metal+'ad',2);
    line(start+5,-99,start+5,99,'#b18454',4);line(start+11,-99,start+11,99,'#d7b47b',1.5);
    for(const s of [-1,1]){
      wash(-14,s*212,172,235,'#407dc828');
      wash(-6,s*199,58,152,'#9acfff25')
    }
    c.restore();return
  }
  if(id===9){
    // 门槛是一整座星盘，东边木嵌丝接盘缘，西边接落在镜池上的晶石路。
    const arc=(r,t)=>{c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=t;c.fill()};
    c.save();arc(191,'#100f269e');
    for(let i=0;i<24;i++){
      c.save();c.rotate(i*Math.PI/12);
      c.beginPath();c.arc(0,0,188,0,Math.PI/12);c.arc(0,0,144,Math.PI/12,0,true);c.closePath();
      edge('#171028',4);c.clip();texture(134,-3,57,58);
      fill(137,-2,54,56,i%2?'#4a4576a8':'#36345d98');fill(140,2,49,2,'#dad4ff69');
      c.restore()
    }
    arc(149,'#28203e');arc(145,'#9487aa');arc(141,'#272445');
    c.clip();
    for(let j=0;j<5;j++)for(let k=-1;k<4;k++){
      const X=-144+81*k+(j%2)*42,Y=-148+61*j;
      texture(X,Y,83,63);fill(X,Y,82,62,'#262962bb');
      fill(X,Y,2,62,'#1a183668');fill(X,Y,81,2,'#1a183665')
    }
    wash(0,0,142,142,'#7ed6fc66');
    for(const r of [93,98,129]){
      c.beginPath();c.arc(0,0,r,0,TAU);edge('#181634b8',4);edge('#dcc6a0b2',1.6)
    }
    for(let k=0;k<8;k++){
      c.save();c.rotate(k*Math.PI/4);
      const tip=k%2?83:126;
      path([[0,0],[34,-18],[tip,0],[34,18]]);c.fillStyle='#514677';c.fill();edge('#161535',4);edge('#cdc6ed',1.3);
      path([[0,0],[34,-18],[tip,0]]);c.fillStyle='#c2d9ef64';c.fill();
      c.restore()
    }
    arc(26,'#242144');arc(23,'#d5c6ad');arc(20,'#55567a');
    wash(-5,-6,23,26,'#c2ecff9c');
    c.save();c.globalAlpha=.21;texture(-146,-146,292,292);c.restore();
    c.restore()
  }
  function pier(x,y){
    c.save();c.translate(x,y);
    wash(9,18,146,112,'#040513e8');wash(3,8,91,75,'#030618e8');
    // 底座与墩身用同一块石料，受光边朝左上，前面留出壁灯暖光或水晶冷光。
    function cap(Y,w,h,d,tone){
      const a=w*.65;
      const outline=z=>path([[-a,z-h],[a,z-h],[w,z-h*.37],[w,z+h*.4],[a,z+h],[-a,z+h],[-w,z+h*.4],[-w,z-h*.37]]);
      outline(Y+d);c.fillStyle='#090b19';c.fill();edge('#090b16',3);
      texture(-a,Y+h,2*a,d-2);fill(-a,Y+h,2*a,d-2,rock+'73');
      fill(-a,Y+h,2*a,Math.min(9,d-2),'#0c0f2197');
      for(const s of [-1,1]){
        path([[s*a,Y+h],[s*w,Y+h*.4],[s*w,Y+h*.4+d-1],[s*a,Y+h+d-1]]);
        c.fillStyle=s===1?'#171526':metal+'7e';c.fill()
      }
      c.save();outline(Y);edge('#141321',4);c.clip();
      texture(-w,Y-h,2*w,2*h);fill(-w,Y-h,2*w,2*h,tone);c.restore();
      outline(Y);edge('#dec69a87',1.6);
      line(-a,Y-h,a,Y-h,'#fae6c584',2.7);line(-a,Y+h,a,Y+h,metal+'bd',2.5)
    }
    cap(-8,81,64,11,rock+'57');cap(-25,66,51,13,rock+'35');
    cap(-78,47,37,52,rock+'60');
    for(let i=-2;i<=2;i++){
      line(11*i-2,-40,11*i-2,5,'#141320ca',4);line(11*i,-39,11*i,5,metal+'a0',2)
    }
    cap(-87,57,42,9,rock+'2f');
    wash(0,-86,113,124,light+'45');
    wash(0,-82,40,21,'#0d0e20f5');
    c.beginPath();c.ellipse(0,-87,32,14,0,0,Math.PI*2);
    c.fillStyle='#241d2ae8';c.fill();edge(metal,2.8);
    // 各厅的短柱灯盏，水晶冠、烛簇和铜灯座均不伸入中间的行走带。
    for(const m of (id===9?[0]:[-1,1,0])){
      const x=m*20,h=m?26:45;
      fill(x-5,-89-h,10,h,'#181728');fill(x-4,-89-h,4,h,metal);
      fill(x-9,-89-h,18,5,'#110c18');fill(x-8,-89-h,16,2,metal);
      const y=-89-h;
      wash(x,y-11,46,73,light+'a4');
      path([[x-6,y-7],[x+(id===9?0:3),y-(id===9?45:24)],[x+6,y-8],[x,y+1]]);
      c.fillStyle=light;c.fill();line(x,y-4,x+1,y-15,'#fff5d6',4)
    }
    c.restore()
  }
  for(const s of [-1,1]){
    const y=s<0?-b-46:b+172;
    wash(0,y-12,198,320,'#090619a1');
    for(const x of [-127,117]){
      wash(x,y-46,71,206,light+'45');
      for(let j=0;j<(id===9?8:54);j++)fill(x+(rng()+rng()-1)*52,y+rng()*217-166,1+rng()*16,1+rng()*3,j%2?light+'5b':'#fff1c549')
    }
    pier(0,y);wash(0,y-175,169,188,light+'21')
  }
  c.restore()
}
const CROWN_COURT_EDGES=[...CROWN_HALL_JOINS,[16,1510]];
function crownPalaceJoins(c,g,x0,y0,x1,y1){
  for(const spec of CROWN_COURT_EDGES){
    const [id,x]=spec,y=id===14?960:-960;
    if(y0>=y+960||y1<=y-960||x0>=x+204||x1<=x-204)continue;
    const img=khVistaPic(g,CROWN_PLATE[id]);if(!img)continue;
    const cellar=id===6?khVistaPic(g,'cellar'):null;
    let hit=crownHallCache.get(id);
    if(hit?.img!==img||hit.cellar!==cellar||hit.ctx.isContextLost?.()){
      const layer=khTryLayer(408,1200);
      if(!layer)continue;
      layer.ctx.scale(1,.625);layer.ctx.translate(204,960);
      if(id===16)crownRoyalLanding(layer.ctx,img,1585-x);
      else if(id===6)crownWineSill(layer.ctx,img,cellar);
      else crownHallPave(layer.ctx,img,spec);
      hit={...layer,img,cellar};crownHallCache.set(id,hit);
      if(crownHallCache.size>2){
        const key=crownHallCache.keys().next().value;
        khPilotFree(crownHallCache.get(key).cv);crownHallCache.delete(key)
      }
    }
    c.drawImage(hit.cv,x-204,y-960,408,1920)
  }
}
